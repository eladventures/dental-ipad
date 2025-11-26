<script setup lang="ts">
import { onMounted } from 'vue';
import { RouterView, useRouter } from 'vue-router';
import { VueQueryDevtools } from '@tanstack/vue-query-devtools';
import { useAuth } from '#/composables/useAuth';

const router = useRouter();
const { verifyToken } = useAuth();

// Check authentication on app mount
onMounted(async () => {
  const currentRoute = router.currentRoute.value.path;
  const publicRoutes = ['/login', '/forgot-password', '/auth'];
  const isPublicRoute = publicRoutes.some(route => currentRoute.startsWith(route));

  // Skip verification for public routes
  if (isPublicRoute) return;

  // Verify token
  const isValid = await verifyToken();
  if (!isValid) {
    // Token invalid and refresh failed, redirect to login
    router.push({
      path: '/login',
      query: { redirect: currentRoute },
    });
  }
});
</script>

<template>
  <RouterView />
  <VueQueryDevtools />
</template>
