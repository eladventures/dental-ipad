<template>
  <aside class="sidebar border-r border-gray-200 flex flex-col">
    <!-- Global Search -->
    <div class="search-bar p-4">
      <input
        type="search"
        placeholder="Search anything..."
        class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
      />
    </div>

    <!-- Navigation Items -->
    <nav class="nav-items flex-1 overflow-y-auto">
      <button
        v-for="item in navItems"
        :key="item.route"
        :class="[
          'nav-item w-full h-touch-md flex items-center px-4 gap-3 transition-colors',
          {
            'active border-l-4 border-primary bg-primary/10 text-primary-dark font-semibold': isActive(item.route),
            'hover:bg-gray-100': !isActive(item.route)
          }
        ]"
        @click="navigateTo(item.route)"
      >
        <component :is="item.icon" :size="20" />
        <span class="text-base">{{ item.label }}</span>
      </button>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router';
import {
  Home,
  Calendar,
  MessageSquare,
  Users,
  ClipboardList,
  DollarSign,
  Package,
  BarChart,
  Settings
} from 'lucide-vue-next';

const router = useRouter();
const route = useRoute();

const navItems = [
  { route: '/', label: 'Home', icon: Home },
  { route: '/schedules', label: 'Schedules', icon: Calendar },
  { route: '/messages', label: 'Messages', icon: MessageSquare },
  { route: '/patients', label: 'Patients', icon: Users },
  { route: '/queue', label: 'Queue', icon: ClipboardList },
  { route: '/billing', label: 'Billing', icon: DollarSign },
  { route: '/inventory', label: 'Inventory', icon: Package },
  { route: '/reports', label: 'Reports', icon: BarChart },
  { route: '/settings', label: 'Settings', icon: Settings }
];

const isActive = (itemRoute: string) => {
  if (itemRoute === '/') {
    return route.path === '/';
  }
  return route.path.startsWith(itemRoute);
};

const navigateTo = (path: string) => {
  router.push(path);
};
</script>

<style scoped>
.sidebar {
  /* Light golden background */
  background-color: #FFFCF5;
  width: 280px;
  flex-shrink: 0;
}

.nav-item {
  /* Base styling for navigation items */
  text-align: left;
  color: #4B5563; /* gray-700 */
  border-left: 4px solid transparent;
}

.nav-item.active {
  /* Active state golden yellow accent */
  --primary: #FFCC5E;
  --primary-dark: #E6B84D;
}

.nav-item:hover:not(.active) {
  /* Hover state for inactive items */
  background-color: rgba(0, 0, 0, 0.05);
}

/* Focus state for accessibility */
.nav-item:focus {
  outline: 2px solid #FFCC5E;
  outline-offset: -2px;
}

.border-primary {
  border-color: #FFCC5E;
}

.bg-primary\/10 {
  background-color: rgba(255, 204, 94, 0.1);
}

.text-primary-dark {
  color: #E6B84D;
}

.focus\:border-primary:focus {
  border-color: #FFCC5E;
}

.focus\:ring-primary\/20:focus {
  --tw-ring-color: rgba(255, 204, 94, 0.2);
}
</style>
