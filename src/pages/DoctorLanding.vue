<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useCurrentUser } from '@lfh/sdk/auth';
import { useSupportChat } from '@lfh/sdk/support';
import {
  Calendar,
  Users,
  ClipboardList,
  CreditCard,
  FileText,
  Package,
  Home,
  User,
  Smile,
} from 'lucide-vue-next';

const router = useRouter();
const currentUser = useCurrentUser();
const { toggleVisibility: toggleSupportChat } = useSupportChat();

// Get time-based greeting
const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
});

// Get user display name
const userName = computed(() => {
  const user = currentUser.value;
  if (!user) return 'Doctor';
  const name = user.name;
  if (name?.lastName) return `Dr. ${name.lastName}`;
  if (name?.firstName) return name.firstName;
  return user.email?.split('@')[0] || 'Doctor';
});

// Shortcut tiles configuration
const shortcuts = [
  {
    id: 'schedules',
    label: 'Schedules',
    icon: Calendar,
    route: '/schedules',
  },
  {
    id: 'patients',
    label: 'Patients',
    icon: Users,
    route: '/patients',
  },
  {
    id: 'patient-history',
    label: 'Patient History',
    icon: ClipboardList,
    route: '/emr/encounters',
  },
  {
    id: 'billing-history',
    label: 'Billing History',
    icon: CreditCard,
    route: '/billing',
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: FileText,
    route: '/reports',
  },
  {
    id: 'inventory',
    label: 'Inventory',
    icon: Package,
    route: '/inventory',
  },
];

const navigateTo = (route: string) => {
  router.push(route);
};

const openSupportChat = () => {
  toggleSupportChat(true);
};

const goToProfile = () => {
  router.push('/settings/profile');
};
</script>

<template>
  <div class="doctor-landing min-h-screen bg-gray-50 flex flex-col">
    <!-- Header -->
    <header class="landing-header flex items-center justify-between px-8 py-6">
      <div class="flex items-center gap-4">
        <div class="home-icon p-3 rounded-lg bg-primary/10">
          <Home class="w-6 h-6 text-primary" />
        </div>
        <h1 class="greeting text-2xl md:text-3xl font-semibold text-primary italic">
          {{ greeting }}, {{ userName }}!
        </h1>
      </div>
      <button
        class="profile-btn p-2 rounded-full border-2 border-primary hover:bg-primary/10 transition-colors"
        @click="goToProfile"
      >
        <User class="w-6 h-6 text-primary" />
      </button>
    </header>

    <!-- Main Content - Shortcut Grid -->
    <main class="flex-1 flex items-center justify-center px-8 py-4">
      <div class="shortcuts-grid grid grid-cols-3 gap-6 max-w-4xl w-full">
        <button
          v-for="shortcut in shortcuts"
          :key="shortcut.id"
          class="shortcut-tile flex flex-col items-center justify-center gap-4 p-8 rounded-xl border-2 border-primary/40 bg-white hover:bg-primary/5 hover:border-primary transition-all duration-200 shadow-sm hover:shadow-md min-h-[180px]"
          @click="navigateTo(shortcut.route)"
        >
          <div class="icon-container p-4 rounded-lg bg-primary/10">
            <component :is="shortcut.icon" class="w-10 h-10 text-primary" />
          </div>
          <span class="shortcut-label text-lg font-medium text-gray-700">
            {{ shortcut.label }}
          </span>
        </button>
      </div>
    </main>

    <!-- Support Chat Button -->
    <button
      class="support-btn fixed bottom-8 right-8 p-4 rounded-full bg-primary hover:bg-primary/90 shadow-lg hover:shadow-xl transition-all duration-200"
      @click="openSupportChat"
    >
      <Smile class="w-8 h-8 text-white" />
    </button>
  </div>
</template>

<style scoped>
.doctor-landing {
  /* Full viewport layout without sidebar */
}

.greeting {
  /* Golden text with italic style like mockup */
  font-style: italic;
}

.shortcuts-grid {
  /* Responsive grid for iPad landscape */
}

@media (max-width: 768px) {
  .shortcuts-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
  }

  .shortcut-tile {
    min-height: 140px;
    padding: 1.5rem;
  }

  .icon-container {
    padding: 0.75rem;
  }

  .icon-container svg {
    width: 2rem;
    height: 2rem;
  }
}

.shortcut-tile:active {
  transform: scale(0.98);
}

.support-btn:active {
  transform: scale(0.95);
}
</style>
