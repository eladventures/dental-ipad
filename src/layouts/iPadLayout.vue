<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useCurrentUser } from '@lfh/sdk/auth';
import { useSupportChat } from '@lfh/sdk/support';
import SidebarNew from '#/components/layout/SidebarNew.vue';
import { User, Menu, Smile, PanelLeft, ArrowLeft } from 'lucide-vue-next';
import { computed, ref } from 'vue';
import { useSidebarKeyboardShortcut, useSidebarState } from '#/composables/useSidebar';

const router = useRouter();
const currentUser = useCurrentUser();
const { toggleVisibility: toggleSupportChat } = useSupportChat();

// Enable keyboard shortcut for sidebar toggle (Ctrl/Cmd + B)
useSidebarKeyboardShortcut();

// Get sidebar state
const { isCollapsed, toggleCollapse } = useSidebarState();

// Mobile sidebar visibility
const isSidebarOpen = ref(true);

// Get page title from route meta or use default
const pageTitle = computed(() => {
  const meta = router.currentRoute.value.meta as { title?: string };
  return meta?.title || 'Home';
});

const goToProfile = () => {
  router.push('/settings/profile');
};

const openSupportChat = () => {
  toggleSupportChat(true);
};

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value;
};

// Back navigation logic
const route = router.currentRoute;

// Determine if we should show back button (on nested routes)
const showBackButton = computed(() => {
  const path = route.value.path;
  // Show back button on nested routes (anything with more than 1 segment)
  // /billing = no back (1 segment)
  // /billing/pos = show back → /billing (2 segments)
  // /billing/pos/transactions/123 = show back → /billing/pos (4 segments)
  const segments = path.split('/').filter(Boolean);
  return segments.length > 1;
});

// Get parent route for back navigation
const parentRoute = computed(() => {
  const path = route.value.path;
  const segments = path.split('/').filter(Boolean);

  if (segments.length <= 1) return null;

  // Remove last segment to get parent
  segments.pop();
  return '/' + segments.join('/');
});

const handleBack = () => {
  if (parentRoute.value) {
    router.push(parentRoute.value);
  } else {
    router.push('/');
  }
};
</script>

<template>
  <div class="ipad-layout h-screen flex flex-col bg-gray-50">
    <!-- Top Header Bar -->
    <header class="layout-header flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 shadow-sm">
      <div class="flex items-center gap-3">
        <!-- Back Button (conditional - shows on nested routes) -->
        <button
          v-if="showBackButton"
          class="back-btn p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Go back"
          @click="handleBack"
        >
          <ArrowLeft class="w-5 h-5 text-gray-600" />
        </button>
        <!-- Mobile Menu Toggle -->
        <button
          class="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          @click="toggleSidebar"
        >
          <Menu class="w-5 h-5 text-gray-600" />
        </button>
        <!-- Desktop Sidebar Toggle -->
        <button
          class="hidden md:flex p-2 rounded-lg hover:bg-gray-100 transition-colors"
          :title="isCollapsed ? 'Expand Sidebar (⌘B)' : 'Collapse Sidebar (⌘B)'"
          @click="toggleCollapse"
        >
          <PanelLeft class="w-5 h-5 text-gray-600" />
        </button>
        <!-- Page Title -->
        <h1 class="text-xl font-semibold text-gray-700">
          {{ pageTitle }}
        </h1>
      </div>
      <!-- Profile Button -->
      <button
        class="profile-btn p-2 rounded-full border-2 border-primary hover:bg-primary/10 transition-colors"
        @click="goToProfile"
      >
        <User class="w-5 h-5 text-primary" />
      </button>
    </header>

    <!-- Main Content Area -->
    <div class="layout-body flex flex-1 overflow-hidden">
      <!-- Sidebar -->
      <SidebarNew
        :class="[
          'transition-transform duration-300 md:translate-x-0',
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        ]"
      />

      <!-- Content Area -->
      <main class="content-area flex-1 overflow-y-auto">
        <router-view />
      </main>
    </div>

    <!-- Support Chat Button -->
    <button
      class="support-btn fixed bottom-6 right-6 p-3 rounded-full bg-primary hover:bg-primary/90 shadow-lg hover:shadow-xl transition-all duration-200 z-50"
      @click="openSupportChat"
    >
      <Smile class="w-6 h-6 text-white" />
    </button>
  </div>
</template>

<style scoped>
.ipad-layout {
  min-height: 100vh;
}

.layout-header {
  z-index: 20;
}

.layout-body {
  position: relative;
}

/* Sidebar positioning for mobile */
@media (max-width: 767px) {
  .layout-body > aside {
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    z-index: 30;
    box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
  }
}

.content-area {
  /* Scrollable content with padding */
  padding: 1rem;
}

/* Primary color styling */
.text-primary {
  color: #FFCC5E;
}

.border-primary {
  border-color: #FFCC5E;
}

.bg-primary {
  background-color: #FFCC5E;
}

.bg-primary\/10 {
  background-color: rgba(255, 204, 94, 0.1);
}

.bg-primary\/90 {
  background-color: rgba(255, 204, 94, 0.9);
}

.hover\:bg-primary\/10:hover {
  background-color: rgba(255, 204, 94, 0.1);
}

.hover\:bg-primary\/90:hover {
  background-color: rgba(255, 204, 94, 0.9);
}

/* Touch feedback */
.support-btn:active {
  transform: scale(0.95);
}

.profile-btn:active {
  transform: scale(0.95);
}

/* Back button - iPad-friendly touch target */
.back-btn {
  min-width: 44px;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-btn:active {
  transform: scale(0.95);
}
</style>
