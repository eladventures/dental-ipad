<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { applyReactInVue } from 'veaury'
import { SecuritySettings as ReactSecuritySettings } from '#/react_app/pages/SecuritySettings'
import { useSdk } from '@lfh/sdk/core'
import { useRouter } from 'vue-router'

// Get SDK instance
const sdk = useSdk()

// Get router instance for navigation
const router = useRouter()

// Navigation function for React component
const navigate = (path: string) => {
  console.log('[SecuritySetup] Navigating to:', path)
  window.location.href = path
}

// Convert React component to Vue component
const SecuritySettings = applyReactInVue(ReactSecuritySettings)
</script>

<template>
  <Page
    title="Login and Security"
    subtitle="Manage your account security settings"
    description="Complete account protection configuration system - update your password regularly, enable multi-factor authentication, review login history, manage authorized devices, set up account recovery options, configure security questions, and implement robust security measures to protect your healthcare platform access"
  >
    <div class="w-7/12 mx-auto">
      <SecuritySettings
        class="w-full"
        :sdk="sdk"
        :navigate="navigate"
      />
    </div>
  </Page>
</template>
