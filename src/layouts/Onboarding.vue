<script setup lang="ts">
import logoUrl from '#/assets/images/logo.svg';
import { RouterView } from 'vue-router';
</script>

<template>
  <div class="min-h-screen bg-gray-50 flex flex-col">
    <!-- Logo Header -->
    <!-- <div class="p-6">
      <img :src="logoUrl" alt="DentaLemon Logo" class="h-8" />
    </div> -->

    <!-- Main Content Area -->
    <div class="flex-1 flex items-center justify-center p-6 mt-10">
      <div class="w-full max-w-4xl">
        <RouterView />
      </div>
    </div>

    <!-- Footer -->
    <!-- <div class="p-6 text-center text-sm text-gray-500">
      © {{ new Date().getFullYear() }} DentaLemon Inc. All rights reserved.
    </div> -->
  </div>
</template>
