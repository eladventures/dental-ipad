<template>
  <div class="create-patient-page bg-gray-50 min-h-screen">
    <header class="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between z-10">
      <h1 class="text-xl font-bold">New Patient</h1>
      <button @click="handleCancel" class="text-gray-600 font-medium">Cancel</button>
    </header>

    <form @submit.prevent="handleSubmit" class="p-6 space-y-6">
      <div>
        <label class="block text-sm font-semibold mb-2">First Name *</label>
        <input
          v-model="formData.firstName"
          type="text"
          class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          :class="{ 'border-red-500': errors.firstName }"
        />
        <p v-if="errors.firstName" class="text-red-600 text-sm mt-1">{{ errors.firstName }}</p>
      </div>

      <div>
        <label class="block text-sm font-semibold mb-2">Last Name *</label>
        <input
          v-model="formData.lastName"
          type="text"
          class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          :class="{ 'border-red-500': errors.lastName }"
        />
        <p v-if="errors.lastName" class="text-red-600 text-sm mt-1">{{ errors.lastName }}</p>
      </div>

      <div>
        <label class="block text-sm font-semibold mb-2">Birthdate *</label>
        <input
          v-model="formData.birthdate"
          type="date"
          class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          :class="{ 'border-red-500': errors.birthdate }"
        />
        <p v-if="errors.birthdate" class="text-red-600 text-sm mt-1">{{ errors.birthdate }}</p>
      </div>

      <div>
        <label class="block text-sm font-semibold mb-2">Gender *</label>
        <select
          v-model="formData.gender"
          class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          :class="{ 'border-red-500': errors.gender }"
        >
          <option value="">Select gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
        <p v-if="errors.gender" class="text-red-600 text-sm mt-1">{{ errors.gender }}</p>
      </div>

      <div>
        <label class="block text-sm font-semibold mb-2">Phone *</label>
        <input
          v-model="formData.phone"
          type="tel"
          class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          :class="{ 'border-red-500': errors.phone }"
          placeholder="+63 917 123 4567"
        />
        <p v-if="errors.phone" class="text-red-600 text-sm mt-1">{{ errors.phone }}</p>
      </div>

      <div>
        <label class="block text-sm font-semibold mb-2">Email</label>
        <input
          v-model="formData.email"
          type="email"
          class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          placeholder="email@example.com"
        />
      </div>

      <div>
        <label class="block text-sm font-semibold mb-2">Address</label>
        <textarea
          v-model="formData.address"
          rows="3"
          class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
          placeholder="Street, City, Province"
        ></textarea>
      </div>

      <div class="pt-4">
        <button
          type="submit"
          :disabled="loading"
          class="w-full h-touch-lg bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold text-lg transition-colors disabled:opacity-50"
        >
          <span v-if="loading">Creating...</span>
          <span v-else>Create Patient</span>
        </button>
      </div>
    </form>

    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showCancelConfirm" class="modal-overlay" @click="showCancelConfirm = false">
          <div class="modal-content" @click.stop>
            <h2 class="text-xl font-bold mb-4">Discard New Patient?</h2>
            <p class="text-gray-600 mb-6">Are you sure you want to discard this new patient?</p>
            <div class="flex gap-3">
              <button
                @click="showCancelConfirm = false"
                class="flex-1 h-touch-md border border-gray-300 rounded-lg font-semibold"
              >
                Keep Editing
              </button>
              <button
                @click="confirmCancel"
                class="flex-1 h-touch-md bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold"
              >
                Discard
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const loading = ref(false);
const showCancelConfirm = ref(false);

const formData = reactive({
  firstName: '',
  lastName: '',
  birthdate: '',
  gender: '',
  phone: '',
  email: '',
  address: '',
});

const errors = reactive({
  firstName: '',
  lastName: '',
  birthdate: '',
  gender: '',
  phone: '',
});

function validateForm() {
  errors.firstName = formData.firstName ? '' : 'First name is required';
  errors.lastName = formData.lastName ? '' : 'Last name is required';
  errors.birthdate = formData.birthdate ? '' : 'Birthdate is required';
  errors.gender = formData.gender ? '' : 'Gender is required';
  errors.phone = formData.phone.length >= 10 ? '' : 'Valid phone number required';

  return !Object.values(errors).some(e => e);
}

async function handleSubmit() {
  if (!validateForm()) return;

  loading.value = true;
  try {
    await new Promise(resolve => setTimeout(resolve, 1000));
    const newPatientId = 'new-' + Date.now();
    router.push(`/patients/${newPatientId}`);
  } catch (error) {
    console.error('Failed to create patient:', error);
  } finally {
    loading.value = false;
  }
}

function handleCancel() {
  const hasData = Object.values(formData).some(v => v);
  if (hasData) {
    showCancelConfirm.value = true;
  } else {
    router.back();
  }
}

function confirmCancel() {
  showCancelConfirm.value = false;
  router.back();
}
</script>

<style scoped>
.bg-primary {
  background-color: #FFCC5E;
}

.bg-primary-dark {
  background-color: #E6B84D;
}

.border-primary {
  border-color: #FFCC5E;
}

.focus\:border-primary:focus {
  border-color: #FFCC5E;
}

.focus\:ring-primary\/20:focus {
  --tw-ring-color: rgba(255, 204, 94, 0.2);
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.modal-content {
  background: white;
  border-radius: 1rem;
  padding: 2rem;
  width: 500px;
  max-width: 90%;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 200ms ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
