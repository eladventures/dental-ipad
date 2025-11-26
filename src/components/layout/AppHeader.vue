<template>
  <header class="app-header fixed top-0 left-0 right-0 h-15 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-50">
    <div class="header-left">
      <h1 class="text-lg font-semibold text-gray-900">{{ pageTitle }}</h1>
    </div>

    <div class="header-right relative">
      <button
        @click="toggleDropdown"
        class="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors"
      >
        <div class="text-right">
          <p class="text-sm font-semibold text-gray-900">{{ user.name }}</p>
          <p class="text-xs text-gray-600">{{ user.role }}</p>
        </div>
        <div class="avatar w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-semibold">
          {{ userInitials }}
        </div>
      </button>

      <ProfileDropdown
        v-if="showDropdown"
        @close="showDropdown = false"
        @profile="navigateToProfile"
        @settings="navigateToSettings"
        @logout="handleLogout"
      />
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import ProfileDropdown from '#/components/auth/ProfileDropdown.vue';
import { useAuth } from '#/composables/useAuth';

const router = useRouter();
const route = useRoute();
const { currentUser, fetchUser } = useAuth();

const showDropdown = ref(false);

onMounted(async () => {
  await fetchUser();
});

const user = computed(() => currentUser.value || {
  name: 'Loading...',
  role: '',
  email: '',
});

const pageTitle = computed(() => {
  return route.meta.title as string || 'DentaLemon';
});

const userInitials = computed(() => {
  const names = user.value.name.split(' ');
  if (names.length >= 2) {
    return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
  }
  return user.value.name.slice(0, 2).toUpperCase();
});

const toggleDropdown = () => {
  showDropdown.value = !showDropdown.value;
};

const navigateToProfile = () => {
  router.push('/profile');
  showDropdown.value = false;
};

const navigateToSettings = () => {
  router.push('/settings');
  showDropdown.value = false;
};

const handleLogout = () => {
  showDropdown.value = false;
  // Emit logout event or trigger logout modal from parent
  router.push('/settings'); // Settings has logout functionality
};
</script>

<style scoped>
.app-header {
  height: 3.75rem; /* 60px */
}

.h-15 {
  height: 3.75rem;
}

.avatar {
  background-color: #FFCC5E;
}
</style>
