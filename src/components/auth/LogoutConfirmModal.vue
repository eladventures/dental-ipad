<template>
  <div v-if="show" class="modal-overlay" @click="cancel">
    <div class="modal" @click.stop>
      <h2>Logout Confirmation</h2>
      <p>Are you sure you want to logout?</p>
      <div class="buttons">
        <button class="btn-cancel h-touch-md" @click="cancel">Cancel</button>
        <button class="btn-logout h-touch-md" @click="confirm">Logout</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ show: boolean }>();
const emit = defineEmits<{ cancel: []; confirm: [] }>();

function cancel() { emit('cancel'); }
function confirm() { emit('confirm'); }
</script>

<style scoped>
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 9999; }
.modal { background: white; border-radius: 1rem; padding: 2rem; width: 500px; max-width: 90%; }
.buttons { display: flex; gap: 1rem; margin-top: 1.5rem; }
.btn-cancel { flex: 1; background: #6B7280; color: white; border-radius: 0.5rem; font-weight: 600; }
.btn-logout { flex: 1; background: #EF4444; color: white; border-radius: 0.5rem; font-weight: 600; }
</style>
