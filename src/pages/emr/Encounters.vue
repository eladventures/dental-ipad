<script setup lang="ts">
import { ref, computed } from 'vue';
import { Page } from '@lfh/ui/layouts/page';
import { Badge } from '@lfh/ui/components/ui/badge';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListService as useService, formatPersonName  } from '@lfh/sdk/core';
import { useEmrEncounters as useList } from '@lfh/sdk/emr';
import { useRouter } from 'vue-router';
import { EncounterCardItem } from '@lfh/ui/components/emr/encounter/encounter-item';
import { EncounterQuickCreate } from '@lfh/ui/components/emr/encounter/quick-create';
import { usePatients } from '#/composables/emr';
import { toFieldConfigOptions } from '#/composables/utils';

// Check if we're in mock mode
const USE_MOCK_DATA = import.meta.env.DEV && !import.meta.env.VITE_USE_BACKEND;

const router = useRouter();
const onView = item => {
  router.push({
    name: 'emr-encounter-workspace',
    query: { encounter: item.id },
  });
};

// Mock data for development
const mockEncounters = [
  {
    id: 'mock-encounter-1',
    patient: { id: 'mock-patient-1', name: { firstName: 'Maria', lastName: 'Santos', full: 'Maria Santos' } },
    status: 'active',
    chiefComplaint: 'Routine dental checkup',
    providers: [{ name: { firstName: 'Demo', lastName: 'User' } }],
    createdAt: new Date().toISOString(),
    recordsTotal: 3,
  },
  {
    id: 'mock-encounter-2',
    patient: { id: 'mock-patient-2', name: { firstName: 'Juan', lastName: 'Dela Cruz', full: 'Juan Dela Cruz' } },
    status: 'active',
    chiefComplaint: 'Tooth extraction consultation',
    providers: [{ name: { firstName: 'Demo', lastName: 'User' } }],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    recordsTotal: 1,
  },
  {
    id: 'mock-encounter-3',
    patient: { id: 'mock-patient-3', name: { firstName: 'Ana', lastName: 'Garcia', full: 'Ana Garcia' } },
    status: 'finished',
    chiefComplaint: 'Crown fitting follow-up',
    providers: [{ name: { firstName: 'Demo', lastName: 'User' } }],
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    recordsTotal: 5,
  },
];

// Use mock props in dev mode, real props otherwise
let props: any;
if (USE_MOCK_DATA) {
  // Simple mock props that work without SDK
  props = {
    items: ref(mockEncounters),
    loading: ref(false),
    total: ref(mockEncounters.length),
    visibleColumns: ['patient', 'status', 'chiefComplaint', 'createdAt'],
    fieldConfig: {
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          patient: { type: 'object', properties: { name: { type: 'object' } } },
          status: { type: 'string' },
          chiefComplaint: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
          providers: { type: 'array', renderConfig: { stringify: (val: any) => formatPersonName(val?.name) } },
          recordsTotal: { type: 'number' },
        },
      },
    },
  };
} else {
  props = useService(
    useList({
      includeRecords: true,
    }),
    {
      onCreated: item =>
        router.push({
          name: 'emr-encounter-create-wizard',
          params: { id: item.id },
        }),
    },
  );
  props.visibleColumns = props.visibleColumns.filter(col => !['recordsTotal'].includes(col));
  props.fieldConfig.items.properties.providers.renderConfig = {
    stringify: val => formatPersonName(val?.name),
  };
}

const pxoptions = USE_MOCK_DATA
  ? ref([
      { value: 'mock-patient-1', label: 'Maria Santos' },
      { value: 'mock-patient-2', label: 'Juan Dela Cruz' },
      { value: 'mock-patient-3', label: 'Ana Garcia' },
    ])
  : toFieldConfigOptions(usePatients());

const statusColorMap: Record<string, { label: string; color: string }> = {
  active: {
    label: 'Active',
    color: 'bg-yellow-500 hover:bg-yellow-500/80',
  },
  finished: {
    label: 'Closed',
    color: 'bg-[#7fad33] hover:bg-[#7fad33]/80',
  },
};
</script>

<template>
  <Page
    title="Encounter List"
    subtitle="View and manage a list of this patient's encounters and related details"
  >
    <DataTable
      view-action
      v-bind="props"
      create-action
      :view-action-handler="onView"
      :views="['grid', 'table', 'list']"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #create-form="{ submit }">
        <EncounterQuickCreate :patients="pxoptions" @submit="submit" />
      </template>
      <template #item="{ item, onClick }">
        <EncounterCardItem :encounter="item" :record-count="item.recordsTotal" @click="onClick()" />
      </template>
      <template #cell-status="{ item }">
        <Badge :class="statusColorMap[item.status].color">
          {{ statusColorMap[item.status].label }}
        </Badge>
      </template>
    </DataTable>
  </Page>
</template>
