<script setup lang="ts">
// import { ref } from 'vue';  // Not needed anymore
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps } from '@lfh/sdk/core';
import { useOrganizationMemberListProps as useListProps, ORGANIZATION_MEMBER_ROLES } from '@lfh/sdk/organizations';
import {
  MemberCardItem,
  MemberCardListItem,
  CreateMemberForm,
  EditMemberForm,
} from '@lfh/ui/components/organization/member';
import { Badge } from '@lfh/ui/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@lfh/ui/components/ui/dialog';
import { toFieldConfigOptions } from '#/composables/utils';
// import { useActiveFacilityBranches } from '#/composables/facility';
import { useSpecialties } from '#/composables/fixtures';
import { startCase } from 'lodash-es';
import { ref } from 'vue';

// Function to clean data by removing empty strings, null, and undefined values
const cleanData = (obj) => {
  if (obj === null || obj === undefined) {
    return undefined;
  }
  
  // Don't filter empty strings that are not at the top level
  if (obj === '') {
    return undefined;
  }
  
  if (Array.isArray(obj)) {
    // Keep empty arrays as they might be intentional (e.g., specializations)
    const filtered = obj.filter(item => item !== null && item !== undefined && item !== '');
    return filtered;
  }
  
  if (typeof obj === 'object') {
    const cleaned = {};
    for (const [key, value] of Object.entries(obj)) {
      const cleanedValue = cleanData(value);
      // Keep the value if it's not undefined (this includes false, 0, etc.)
      if (cleanedValue !== undefined) {
        cleaned[key] = cleanedValue;
      }
    }
    return Object.keys(cleaned).length > 0 ? cleaned : undefined;
  }
  
  // Return the value as-is (including false, 0, etc.)
  return obj;
};

const props = useDataTableFromListProps(
  useListProps({
    // limitRolesForFacilityTypes: ['pharmacy'], // Commenting out to allow all roles
    enableDirectCreate: true,
    includeExternalId: true,
    includeSpecializations: true,
  }),
);

// Intercept onCreate to clean data before sending to API
const originalOnCreate = props.onCreate;
props.onCreate = async (data) => {
  const cleanedData = cleanData(data);
  return originalOnCreate(cleanedData);
};

// Intercept onUpdate to clean data before sending to API
const originalOnUpdate = props.onUpdate;
props.onUpdate = async (item, data) => {
  const cleanedData = cleanData(data);
  return originalOnUpdate(item, cleanedData);
};
// Make sure roles column is visible with our custom template
// props.visibleColumns = props.visibleColumns.filter(column => column !== 'roles');
props.fieldConfig.items.properties.name.itemSearch = true;

const toMemberCardItem = item => {
  return {
    ...item,
    roles: item.roles?.map(role => role.label) || [],
  };
};

// const branches = toFieldConfigOptions(useActiveFacilityBranches());
const specialties = toFieldConfigOptions(useSpecialties());

// Get the original dataset fields to access the roles
const rolesField = props.ds?.fields?.find(f => f.name === 'roles');

// Get roles from the dataset field config
// The inputOptions already have the correct structure from the SDK
// If inputOptions is empty (due to facility type filtering), use the full list
const roles = (rolesField?.inputOptions && rolesField.inputOptions.length > 0) 
  ? rolesField.inputOptions 
  : ORGANIZATION_MEMBER_ROLES;

props.fieldConfig.items.properties.createdAt.itemSort = true;

// Dialog state for showing all roles
const rolesDialogOpen = ref(false);
const selectedMemberRoles = ref([]);
</script>

<template>
  <Page title="Members" subtitle="Manage facility staff and their roles">
    <DataTable
      v-bind="props"
      create-action
      edit-action
      delete-action
      scrollable-table
      :views="['table', 'grid', 'list']"
      :headers-classes="{
        createdAt: 'min-w-[200px]',
        name: 'min-w-[250px]',
      }"
      :create-dialog-class="['min-w-[70vw] min-h-[50vh] items-start']"
      :edit-dialog-class="['min-w-[70vw] min-h-[70vh] items-start']"
    >
      <template #item="{ onClick, item, view }">
        <MemberCardItem v-if="view === 'grid'" :member="toMemberCardItem(item)" @click="onClick" />
        <MemberCardListItem
          v-else-if="view === 'list'"
          :member="toMemberCardItem(item)"
          @click="onClick"
        />
      </template>

      <template #create-form="{ containerClass, submit }">
        <CreateMemberForm
          :specialties="specialties"
          :roles="roles"
          :container-class="containerClass"
          @submit="submit"
        />
      </template>
      <template #edit-form="{ containerClass, item, submit }">
        <EditMemberForm
          :initial-value="item"
          :specialties="specialties"
          :roles="roles"
          :container-class="containerClass"
          @submit="submit"
        />
      </template>
      <template #cell-roles="{ item }">
        <div class="flex flex-wrap gap-1 items-center">
          <Badge
            v-for="(role, index) in (item.roles || []).slice(0, 3)"
            :key="`${role.value || role}-${index}`"
            variant="secondary"
            class="text-xs"
          >
            {{ role.label || role }}
          </Badge>
          <Badge
            v-if="item.roles && item.roles.length > 3"
            variant="secondary"
            class="text-xs"
            @click.stop="() => {
              selectedMemberRoles = item.roles;
              rolesDialogOpen = true;
            }"
          >
            +{{ item.roles.length - 3 }} more...
          </Badge>
          <span v-if="!item.roles || item.roles.length === 0" class="text-muted-foreground text-sm">
            No roles
          </span>
        </div>
      </template>
      <template #cell-specializations="{ item }">
        <div class="flex flex-wrap gap-1">
          <Badge
            v-for="(spec, index) in (item.specializations || [])"
            :key="`${spec.name || spec}-${index}`"
            variant="secondary"
            class="text-xs"
          >
            {{ startCase(spec.name || spec) }}
          </Badge>
          <span v-if="!item.specializations || item.specializations.length === 0" class="text-muted-foreground text-sm">
            No specializations
          </span>
        </div>
      </template>
    </DataTable>

    <!-- Roles Dialog -->
    <Dialog v-model:open="rolesDialogOpen">
      <DialogContent class="max-w-md">
        <DialogHeader>
          <DialogTitle>Member Roles</DialogTitle>
          <DialogDescription>
            All roles assigned to this member
          </DialogDescription>
        </DialogHeader>
        <div class="flex flex-wrap gap-2 mt-4">
          <Badge
            v-for="(role, index) in selectedMemberRoles"
            :key="`dialog-${role.value || role}-${index}`"
            variant="secondary"
            class="text-sm"
          >
            {{ role.label || role }}
          </Badge>
        </div>
      </DialogContent>
    </Dialog>
  </Page>
</template>
