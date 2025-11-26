<template>
  <Transition name="dropdown">
    <div v-if="true" class="dropdown-overlay" @click="emit('close')">
      <div class="dropdown-menu" @click.stop>
        <button
          @click="emit('profile')"
          class="menu-item h-touch-md flex items-center gap-3 px-4 w-full hover:bg-gray-50 transition-colors"
        >
          <User :size="20" class="text-gray-600" />
          <span class="text-base font-medium text-gray-900">My Profile</span>
        </button>

        <button
          @click="emit('settings')"
          class="menu-item h-touch-md flex items-center gap-3 px-4 w-full hover:bg-gray-50 transition-colors"
        >
          <Settings :size="20" class="text-gray-600" />
          <span class="text-base font-medium text-gray-900">Settings</span>
        </button>

        <div class="border-t border-gray-200"></div>

        <button
          @click="emit('logout')"
          class="menu-item h-touch-md flex items-center gap-3 px-4 w-full hover:bg-red-50 transition-colors"
        >
          <LogOut :size="20" class="text-red-600" />
          <span class="text-base font-medium text-red-600">Logout</span>
        </button>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { User, Settings, LogOut } from 'lucide-vue-next';

interface Emits {
  (e: 'close'): void;
  (e: 'profile'): void;
  (e: 'settings'): void;
  (e: 'logout'): void;
}

const emit = defineEmits<Emits>();
</script>

<style scoped>
.dropdown-overlay {
  position: fixed;
  top: 3.75rem; /* Below header */
  right: 0;
  z-index: 9998;
}

.dropdown-menu {
  position: absolute;
  top: 0.5rem;
  right: 1.5rem;
  width: 300px;
  background: white;
  border: 1px solid #E5E7EB;
  border-radius: 0.75rem;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
  overflow: hidden;
}

.menu-item {
  text-align: left;
  border: none;
  background: transparent;
  cursor: pointer;
}

.menu-item:first-child {
  border-radius: 0.75rem 0.75rem 0 0;
}

.menu-item:last-child {
  border-radius: 0 0 0.75rem 0.75rem;
}

/* Dropdown animation */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 150ms ease;
}

.dropdown-enter-active .dropdown-menu,
.dropdown-leave-active .dropdown-menu {
  transition: transform 150ms ease, opacity 150ms ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
}

.dropdown-enter-from .dropdown-menu,
.dropdown-leave-to .dropdown-menu {
  transform: translateY(-10px);
  opacity: 0;
}
</style>
