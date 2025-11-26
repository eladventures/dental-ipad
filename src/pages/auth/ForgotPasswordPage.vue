<template>
  <div class="forgot-password-page flex items-center justify-center min-h-screen bg-gray-50 p-4">
    <div class="card bg-white rounded-lg shadow-lg p-8 w-full max-w-xl">
      <h1 class="text-3xl font-bold mb-4 text-center text-gray-900">Reset Password</h1>
      <p class="text-gray-600 mb-8 text-center">We'll send a password reset link to your email</p>

      <div v-if="success" class="success-banner bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
        <div class="flex items-center gap-3">
          <CheckCircle :size="24" class="text-green-600" />
          <p class="text-green-800">Reset link sent to {{ email }}. Check your inbox.</p>
        </div>
      </div>

      <form v-if="!success" @submit.prevent="handleSubmit" class="space-y-6">
        <div>
          <label for="email" class="block text-sm font-medium text-gray-700 mb-2">Email</label>
          <input
            id="email"
            v-model="email"
            type="email"
            placeholder="you@clinic.com"
            :disabled="loading"
            required
            autofocus
            class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full h-touch-lg flex items-center justify-center gap-3 bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold text-lg transition-colors disabled:opacity-50"
        >
          <Loader2 v-if="loading" :size="24" class="animate-spin" />
          <span v-else>Send Reset Link</span>
        </button>

        <div v-if="error" class="text-red-600 text-sm text-center p-3 bg-red-50 rounded-lg">
          {{ error }}
        </div>
      </form>

      <div class="text-center mt-6">
        <router-link
          to="/login"
          class="text-primary hover:text-primary-dark text-sm h-touch-sm inline-flex items-center justify-center font-medium"
        >
          Back to Login
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { CheckCircle, Loader2 } from 'lucide-vue-next';

const email = ref('');
const loading = ref(false);
const success = ref(false);
const error = ref('');

async function handleSubmit() {
  try {
    loading.value = true;
    error.value = '';

    // TODO: Replace with actual API call
    // await sdk.service('auth').create({ action: 'forgot-password', email: email.value });

    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Mock success
    if (email.value.includes('@')) {
      success.value = true;
    } else {
      throw new Error('No account found with this email');
    }
  } catch (err: any) {
    error.value = err.message || 'No account found with this email';
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.bg-primary { background-color: #2563EB; }
.bg-primary-dark { background-color: #1E40AF; }
.text-primary { color: #2563EB; }
.text-primary-dark { color: #1E40AF; }
.border-primary { border-color: #2563EB; }
.focus\:border-primary:focus { border-color: #2563EB; }
.focus\:ring-primary\/20:focus { --tw-ring-color: rgba(37, 99, 235, 0.2); }
</style>
