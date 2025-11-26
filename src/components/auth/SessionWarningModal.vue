<template>
  <div v-if="show" class="modal-overlay" @click="continueSession">
    <div class="modal" @click.stop>
      <div class="header">
        <Clock :size="32" />
        <h2>Session Expiring</h2>
      </div>
      <p>Your session will expire in 1 minute due to inactivity. Continue?</p>
      <div class="buttons">
        <button class="btn-continue h-touch-lg" @click="continueSession">Continue</button>
        <button class="btn-logout h-touch-md" @click="logout">Logout</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Clock } from 'lucide-vue-next';

defineProps<{ show: boolean }>();
const emit = defineEmits<{ continue: []; logout: [] }>();

function continueSession() { emit('continue'); }
function logout() { emit('logout'); }
</script>

<style scoped>
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 9999; }
.modal { background: white; border-radius: 1rem; padding: 2rem; width: 600px; max-width: 90%; }
.header { display: flex; align-items: center; gap: 1rem; color: #F59E0B; margin-bottom: 1rem; }
.buttons { display: flex; gap: 1rem; margin-top: 1.5rem; }
.btn-continue { flex: 1; background: #2563EB; color: white; border-radius: 0.5rem; font-weight: 600; }
.btn-logout { flex: 1; background: #EF4444; color: white; border-radius: 0.5rem; font-weight: 600; }
</style>
