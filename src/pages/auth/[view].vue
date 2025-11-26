<script setup lang="ts">
import { applyReactInVue } from 'veaury'
import { AuthView as ReactAuthView } from '#/react_app'
import { useSdk } from '@lfh/sdk/core'
import { useRouter, useRoute } from 'vue-router'
import { computed } from 'vue'

// Accept route param as prop instead of using useRoute()
const props = defineProps<{
  view: string
  redirectTo?: string
}>()

// Also watch the actual route to ensure we use the current view
const route = useRoute()
const currentView = computed(() => route.params.view as string || props.view)

// Get SDK instance
const sdk = useSdk()

// Get router instance for navigation
const router = useRouter()

// Navigation function for auth redirects
const navigate = (path: string) => {
  console.log('[AuthView] Navigating to:', path)

  // Check if it's an auth-related path that should use Vue Router
  if (path.startsWith('/auth/')) {
    const view = path.replace('/auth/', '')
    console.log('[AuthView] Using Vue Router for auth view:', view)
    router.push({ name: 'auth', params: { view } })
  } else {
    // For non-auth paths (like redirects after login), use full page navigation
    window.location.href = path
  }
}

// Replace function for internal Better Auth UI redirects
const replace = (path: string) => {
  console.log('[AuthView] Replacing to:', path)

  // Check if it's an auth-related path that should use Vue Router
  if (path.startsWith('/auth/')) {
    const view = path.replace('/auth/', '')
    console.log('[AuthView] Using Vue Router replace for auth view:', view)
    router.replace({ name: 'auth', params: { view } })
  } else {
    // For non-auth paths, use full page replace
    window.location.replace(path)
  }
}

// Convert React component to Vue component
const AuthViewVue = applyReactInVue(ReactAuthView)
</script>

<template>
  <AuthViewVue
    :key="currentView"
    :authView="currentView"
    :redirectTo="redirectTo"
    :sdk="sdk"
    :navigate="navigate"
    :replace="replace"
  />
</template>
