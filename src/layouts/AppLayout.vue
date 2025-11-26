<template>
  <div class="app-layout h-screen flex flex-col">
    <!-- App Header -->
    <AppHeader />

    <div class="app-body flex flex-1">
      <!-- Sidebar (persistent for ≥768px) -->
      <Sidebar />

      <!-- Main content area -->
      <main class="content-area flex-1 overflow-y-auto bg-gray-50 pt-15">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import AppHeader from '#/components/layout/AppHeader.vue';
import Sidebar from '#/components/layout/Sidebar.vue';
</script>

<style scoped>
.app-layout {
  /* Full viewport height layout */
  min-height: 100vh;
}

.app-body {
  /* Container for sidebar + content */
  overflow: hidden;
}

.content-area {
  /* Scrollable content area */
  position: relative;
}

.pt-15 {
  padding-top: 3.75rem; /* 60px - compensate for fixed header */
}
</style>
