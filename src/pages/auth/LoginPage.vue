<template>
  <div class="login-page flex items-center justify-center min-h-screen bg-gray-50 p-4">
    <div class="login-card bg-white rounded-lg shadow-lg p-8 w-full max-w-xl">
      <h1 class="text-3xl font-bold mb-8 text-center text-gray-900">DentaLemon iPad</h1>

      <form @submit.prevent="handleLogin" class="space-y-6">
        <!-- Email Input -->
        <div>
          <label for="email" class="block text-sm font-medium text-gray-700 mb-2">Email</label>
          <input
            id="email"
            v-model="email"
            type="email"
            placeholder="you@clinic.com"
            autocomplete="email"
            :disabled="loading"
            required
            autofocus
            class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <!-- Password Input -->
        <div>
          <label for="password" class="block text-sm font-medium text-gray-700 mb-2">Password</label>
          <div class="relative">
            <input
              id="password"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Enter your password"
              autocomplete="current-password"
              :disabled="loading"
              required
              class="w-full h-touch-md px-4 pr-12 rounded-lg border border-gray-300 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <button
              type="button"
              @click="showPassword = !showPassword"
              :disabled="loading"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              aria-label="Toggle password visibility"
            >
              <Eye v-if="!showPassword" :size="20" />
              <EyeOff v-else :size="20" />
            </button>
          </div>
        </div>

        <!-- Remember Me -->
        <div class="flex items-center">
          <input
            id="remember"
            v-model="rememberMe"
            type="checkbox"
            class="h-6 w-6 rounded border-gray-300 text-primary focus:ring-primary"
            :disabled="loading"
          />
          <label for="remember" class="ml-3 text-sm text-gray-700 cursor-pointer">Remember me</label>
        </div>

        <!-- Login Button -->
        <button
          type="submit"
          :disabled="loading"
          class="w-full h-touch-lg flex items-center justify-center gap-3 bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold text-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Loader2 v-if="loading" :size="24" class="animate-spin" />
          <span v-else>Login</span>
        </button>

        <!-- Error Message -->
        <div v-if="error" class="text-red-600 text-sm text-center p-3 bg-red-50 rounded-lg">
          {{ error }}
        </div>

        <!-- Forgot Password Link -->
        <div class="text-center">
          <router-link
            to="/forgot-password"
            class="text-primary hover:text-primary-dark text-sm h-touch-sm inline-flex items-center justify-center font-medium"
          >
            Forgot Password?
          </router-link>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { Eye, EyeOff, Loader2 } from 'lucide-vue-next';

const router = useRouter();

const email = ref('');
const password = ref('');
const showPassword = ref(false);
const rememberMe = ref(false);
const loading = ref(false);
const error = ref('');

async function handleLogin() {
  try {
    loading.value = true;
    error.value = '';

    // TODO: Replace with actual API authentication
    // await sdk.service('auth').create({
    //   email: email.value,
    //   password: password.value,
    //   rememberMe: rememberMe.value
    // });

    // Mock authentication for now
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Mock success
    const mockSuccess = email.value.includes('@');

    if (mockSuccess) {
      // Save tokens to localStorage
      localStorage.setItem('jwt_token', 'mock_jwt_token_12345');
      if (rememberMe.value) {
        localStorage.setItem('refresh_token', 'mock_refresh_token_67890');
      }

      // Check for redirect parameter
      const redirect = router.currentRoute.value.query.redirect as string;

      // Success: navigate to intended route or home
      router.push(redirect || '/');
      // TODO: Show toast notification "Welcome back, [Name]"
    } else {
      throw new Error('Invalid email or password');
    }
  } catch (err: any) {
    error.value = err.message || 'Invalid email or password';
    password.value = ''; // Clear password on error
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.bg-primary {
  background-color: #2563EB;
}

.bg-primary-dark {
  background-color: #1E40AF;
}

.text-primary {
  color: #2563EB;
}

.text-primary-dark {
  color: #1E40AF;
}

.border-primary {
  border-color: #2563EB;
}

.focus\:border-primary:focus {
  border-color: #2563EB;
}

.focus\:ring-primary:focus {
  --tw-ring-color: #2563EB;
}

.focus\:ring-primary\/20:focus {
  --tw-ring-color: rgba(37, 99, 235, 0.2);
}
</style>
