<script setup lang="ts">
import { computed } from 'vue';
import {
  User,
  Calendar,
  Pill,
  FileHeart,
  ClipboardList,
  Receipt,
  FolderOpen,
  Folder,
} from 'lucide-vue-next';

interface FolderItem {
  id: string;
  label: string;
  icon: any;
  count?: number;
}

const props = defineProps<{
  activeFolder: string;
  patient?: any;
  encountersCount?: number;
  prescriptionsCount?: number;
  invoicesCount?: number;
}>();

const emit = defineEmits<{
  (e: 'select', folderId: string): void;
}>();

const folders = computed<FolderItem[]>(() => [
  {
    id: 'info',
    label: 'Patient Info',
    icon: User,
  },
  {
    id: 'encounters',
    label: 'Encounters',
    icon: Calendar,
    count: props.encountersCount ?? props.patient?.encountersCount ?? 0,
  },
  {
    id: 'prescriptions',
    label: 'Prescriptions',
    icon: Pill,
    count: props.prescriptionsCount ?? 0,
  },
  {
    id: 'dental-chart',
    label: 'Dental Chart',
    icon: FileHeart,
  },
  {
    id: 'treatment-plans',
    label: 'Treatment Plans',
    icon: ClipboardList,
    count: 0,
  },
  {
    id: 'billing',
    label: 'Billing',
    icon: Receipt,
    count: props.invoicesCount ?? 0,
  },
]);

const handleSelect = (folderId: string) => {
  emit('select', folderId);
};
</script>

<template>
  <div class="patient-folder-sidebar w-56 bg-white border-r border-gray-200 flex flex-col">
    <!-- Folder List -->
    <nav class="flex-1 py-2">
      <button
        v-for="folder in folders"
        :key="folder.id"
        :class="[
          'folder-item w-full flex items-center gap-3 px-4 py-3 text-left transition-colors',
          activeFolder === folder.id
            ? 'bg-primary/10 text-primary border-r-2 border-primary'
            : 'text-gray-700 hover:bg-gray-50'
        ]"
        @click="handleSelect(folder.id)"
      >
        <!-- Folder Icon -->
        <component
          :is="activeFolder === folder.id ? FolderOpen : Folder"
          v-if="folder.id !== 'info'"
          :class="[
            'w-5 h-5 flex-shrink-0',
            activeFolder === folder.id ? 'text-primary' : 'text-gray-400'
          ]"
        />
        <component
          :is="folder.icon"
          v-else
          :class="[
            'w-5 h-5 flex-shrink-0',
            activeFolder === folder.id ? 'text-primary' : 'text-gray-400'
          ]"
        />

        <!-- Label -->
        <span class="flex-1 text-sm font-medium truncate">{{ folder.label }}</span>

        <!-- Count Badge -->
        <span
          v-if="folder.count !== undefined && folder.count > 0"
          :class="[
            'text-xs px-2 py-0.5 rounded-full',
            activeFolder === folder.id
              ? 'bg-primary text-white'
              : 'bg-gray-100 text-gray-600'
          ]"
        >
          {{ folder.count }}
        </span>
      </button>
    </nav>
  </div>
</template>

<style scoped>
.text-primary {
  color: #FFCC5E;
}

.bg-primary {
  background-color: #FFCC5E;
}

.bg-primary\/10 {
  background-color: rgba(255, 204, 94, 0.1);
}

.border-primary {
  border-color: #FFCC5E;
}

.folder-item {
  position: relative;
}

.folder-item:focus {
  outline: none;
}

.folder-item:focus-visible {
  outline: 2px solid #FFCC5E;
  outline-offset: -2px;
}
</style>
