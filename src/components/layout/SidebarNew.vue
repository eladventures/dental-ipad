<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useNotificationsTailed } from '@lfh/sdk/notifications';
import {
  Home,
  Calendar,
  Mail,
  Users,
  ClipboardList,
  CreditCard,
  Package,
  FileText,
  Search,
  LayoutGrid,
  List,
  PanelLeft,
  PanelLeftClose,
} from 'lucide-vue-next';
import { useSidebarState, SIDEBAR_WIDTH_EXPANDED, SIDEBAR_WIDTH_COLLAPSED } from '#/composables/useSidebar';

const router = useRouter();
const route = useRoute();

// Sidebar state from composable
const { isCollapsed, toggleCollapse, sidebarWidth } = useSidebarState();

// View mode: 'list' or 'grid'
const viewMode = ref<'list' | 'grid'>('list');

// Get unread notifications count (for messages badge)
const { totalUnread } = useNotificationsTailed({});
const unreadCount = computed(() => totalUnread.value || 0);

// Navigation items matching mockup
const navItems = [
  { route: '/home', label: 'Home', icon: Home },
  { route: '/schedules', label: 'Schedules', icon: Calendar },
  { route: '/messages', label: 'Messages', icon: Mail, badge: unreadCount },
  { route: '/patients', label: 'Patients', icon: Users },
  { route: '/treatment-plans', label: 'Treatment Plans', icon: ClipboardList },
  { route: '/billing', label: 'Billing', icon: CreditCard },
  { route: '/inventory', label: 'Inventory', icon: Package },
  { route: '/reports', label: 'Reports', icon: FileText },
];

const isActive = (itemRoute: string) => {
  if (itemRoute === '/home') {
    return route.path === '/home' || route.path === '/';
  }
  return route.path.startsWith(itemRoute);
};

const navigateTo = (path: string) => {
  router.push(path);
};

const toggleViewMode = () => {
  viewMode.value = viewMode.value === 'list' ? 'grid' : 'list';
};

// Search functionality
const searchQuery = ref('');
</script>

<template>
  <aside
    class="sidebar-new flex flex-col bg-sidebar border-r border-primary/20"
    :class="{ 'collapsed': isCollapsed }"
    :style="{ width: sidebarWidth }"
  >
    <!-- Header with Logo and Toggle -->
    <div class="sidebar-header flex items-center border-b border-primary/20" :class="isCollapsed ? 'justify-center px-2 py-3' : 'justify-between px-4 py-3'">
      <div v-if="!isCollapsed" class="flex items-center gap-2">
        <div class="logo-icon p-1.5 rounded-full border-2 border-primary">
          <div class="w-5 h-5 rounded-full bg-primary/20" />
        </div>
        <span class="text-lg font-semibold text-primary">Dentalemon</span>
      </div>
      <!-- Collapse Toggle Button -->
      <button
        class="collapse-toggle p-2 rounded-lg border border-primary/40 hover:bg-primary/10 transition-colors"
        :title="isCollapsed ? 'Expand Sidebar (⌘B)' : 'Collapse Sidebar (⌘B)'"
        @click="toggleCollapse"
      >
        <PanelLeftClose v-if="!isCollapsed" class="w-5 h-5 text-primary" />
        <PanelLeft v-else class="w-5 h-5 text-primary" />
      </button>
    </div>

    <!-- Search Bar (hidden when collapsed) -->
    <div v-if="!isCollapsed" class="search-bar px-4 py-3">
      <div class="relative">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/60" />
        <input
          v-model="searchQuery"
          type="search"
          placeholder="Search anything..."
          class="w-full h-10 pl-10 pr-4 rounded-lg border border-primary/40 bg-transparent text-gray-700 placeholder-primary/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>
    </div>

    <!-- Collapsed: Search Button -->
    <div v-if="isCollapsed" class="search-collapsed flex justify-center py-3">
      <button
        class="p-2 rounded-lg border border-primary/40 hover:bg-primary/10 transition-colors"
        title="Search"
      >
        <Search class="w-5 h-5 text-primary" />
      </button>
    </div>

    <!-- Navigation Items - List View (Expanded) -->
    <nav v-if="!isCollapsed && viewMode === 'list'" class="nav-list flex-1 overflow-y-auto px-2 py-2">
      <button
        v-for="item in navItems"
        :key="item.route"
        :class="[
          'nav-item-list w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
          {
            'active bg-primary/10 border-2 border-primary': isActive(item.route),
            'hover:bg-primary/5 border-2 border-transparent': !isActive(item.route)
          }
        ]"
        @click="navigateTo(item.route)"
      >
        <component :is="item.icon" class="w-5 h-5 text-primary flex-shrink-0" />
        <span class="flex-1 text-left font-medium" :class="isActive(item.route) ? 'text-primary' : 'text-gray-700'">
          {{ item.label }}
        </span>
        <!-- Notification Badge -->
        <span
          v-if="item.badge && item.badge.value > 0"
          class="badge flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-bold text-white bg-red-500 rounded-full"
        >
          {{ item.badge.value > 99 ? '99+' : item.badge.value }}
        </span>
      </button>
    </nav>

    <!-- Navigation Items - Grid View (Expanded) -->
    <nav v-else-if="!isCollapsed && viewMode === 'grid'" class="nav-grid flex-1 overflow-y-auto px-3 py-3">
      <div class="grid grid-cols-2 gap-3">
        <button
          v-for="item in navItems"
          :key="item.route"
          :class="[
            'nav-item-grid relative flex flex-col items-center justify-center gap-2 p-4 rounded-lg transition-all duration-200',
            {
              'active bg-primary/10 border-2 border-primary': isActive(item.route),
              'hover:bg-primary/5 border-2 border-primary/30': !isActive(item.route)
            }
          ]"
          @click="navigateTo(item.route)"
        >
          <!-- Notification Badge (positioned top-right) -->
          <span
            v-if="item.badge && item.badge.value > 0"
            class="badge absolute top-2 right-2 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-red-500 rounded-full"
          >
            {{ item.badge.value > 9 ? '9+' : item.badge.value }}
          </span>
          <component :is="item.icon" class="w-6 h-6 text-primary" />
          <span class="text-sm font-medium text-center" :class="isActive(item.route) ? 'text-primary' : 'text-gray-700'">
            {{ item.label }}
          </span>
        </button>
      </div>
    </nav>

    <!-- Navigation Items - Collapsed (Icon Only) -->
    <nav v-else class="nav-collapsed flex-1 overflow-y-auto px-2 py-2">
      <button
        v-for="item in navItems"
        :key="item.route"
        :class="[
          'nav-item-collapsed relative w-full flex items-center justify-center p-3 rounded-lg transition-all duration-200',
          {
            'active bg-primary/10 border-2 border-primary': isActive(item.route),
            'hover:bg-primary/5 border-2 border-transparent': !isActive(item.route)
          }
        ]"
        :title="item.label"
        @click="navigateTo(item.route)"
      >
        <component :is="item.icon" class="w-5 h-5 text-primary" />
        <!-- Notification Badge (collapsed) -->
        <span
          v-if="item.badge && item.badge.value > 0"
          class="badge absolute top-1 right-1 flex items-center justify-center min-w-[16px] h-4 px-1 text-[10px] font-bold text-white bg-red-500 rounded-full"
        >
          {{ item.badge.value > 9 ? '9+' : item.badge.value }}
        </span>
      </button>
    </nav>

    <!-- View Toggle (only when expanded) -->
    <div v-if="!isCollapsed" class="sidebar-footer px-4 py-3 border-t border-primary/20">
      <button
        class="view-toggle w-full flex items-center justify-center gap-2 p-2 rounded-lg border border-primary/40 hover:bg-primary/10 transition-colors"
        :title="viewMode === 'list' ? 'Switch to Grid View' : 'Switch to List View'"
        @click="toggleViewMode"
      >
        <LayoutGrid v-if="viewMode === 'list'" class="w-5 h-5 text-primary" />
        <List v-else class="w-5 h-5 text-primary" />
        <span class="text-sm text-primary font-medium">{{ viewMode === 'list' ? 'Grid View' : 'List View' }}</span>
      </button>
    </div>
  </aside>
</template>

<style scoped>
.sidebar-new {
  flex-shrink: 0;
  transition: width 200ms ease-in-out;
}

.bg-sidebar {
  /* Light golden/cream background matching existing theme */
  background-color: #FFFCF5;
}

.text-primary {
  color: #FFCC5E;
}

.border-primary {
  border-color: #FFCC5E;
}

.bg-primary\/10 {
  background-color: rgba(255, 204, 94, 0.1);
}

.bg-primary\/5 {
  background-color: rgba(255, 204, 94, 0.05);
}

.bg-primary\/20 {
  background-color: rgba(255, 204, 94, 0.2);
}

.border-primary\/20 {
  border-color: rgba(255, 204, 94, 0.2);
}

.border-primary\/30 {
  border-color: rgba(255, 204, 94, 0.3);
}

.border-primary\/40 {
  border-color: rgba(255, 204, 94, 0.4);
}

.text-primary\/50 {
  color: rgba(255, 204, 94, 0.5);
}

.text-primary\/60 {
  color: rgba(255, 204, 94, 0.6);
}

.hover\:bg-primary\/5:hover {
  background-color: rgba(255, 204, 94, 0.05);
}

.hover\:bg-primary\/10:hover {
  background-color: rgba(255, 204, 94, 0.1);
}

.focus\:border-primary:focus {
  border-color: #FFCC5E;
}

.focus\:ring-primary\/20:focus {
  --tw-ring-color: rgba(255, 204, 94, 0.2);
}

/* Grid view specific styling */
.nav-item-grid {
  min-height: 100px;
}

/* Touch-friendly sizing */
.nav-item-list,
.nav-item-grid,
.nav-item-collapsed {
  min-height: 48px;
  cursor: pointer;
}

.nav-item-list:active,
.nav-item-grid:active,
.nav-item-collapsed:active {
  transform: scale(0.98);
}

/* Focus states for accessibility */
.nav-item-list:focus,
.nav-item-grid:focus,
.nav-item-collapsed:focus {
  outline: 2px solid #FFCC5E;
  outline-offset: 2px;
}

/* Collapsed sidebar specific styles */
.nav-collapsed {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item-collapsed {
  aspect-ratio: 1;
}
</style>
