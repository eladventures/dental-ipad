<template>
  <div class="edit-patient-page bg-gray-50 min-h-screen">
    <header class="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between z-10">
      <h1 class="text-xl font-bold">Edit Patient</h1>
      <button @click="router.back()" class="text-gray-600 font-medium">Cancel</button>
    </header>

    <div v-if="loading" class="loading text-center py-16">
      <Loader2 :size="48" class="mx-auto animate-spin text-primary" />
    </div>

    <form v-else @submit.prevent="handleSubmit" class="p-6 space-y-6">
      <div>
        <label class="block text-sm font-semibold mb-2">First Name *</label>
        <input v-model="formData.firstName" type="text" class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:outline-none" :class="{ 'border-red-500': errors.firstName }" />
        <p v-if="errors.firstName" class="text-red-600 text-sm mt-1">{{ errors.firstName }}</p>
      </div>

      <div>
        <label class="block text-sm font-semibold mb-2">Last Name *</label>
        <input v-model="formData.lastName" type="text" class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:outline-none" :class="{ 'border-red-500': errors.lastName }" />
        <p v-if="errors.lastName" class="text-red-600 text-sm mt-1">{{ errors.lastName }}</p>
      </div>

      <div>
        <label class="block text-sm font-semibold mb-2">Birthdate *</label>
        <input v-model="formData.birthdate" type="date" class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:outline-none" :class="{ 'border-red-500': errors.birthdate }" />
        <p v-if="errors.birthdate" class="text-red-600 text-sm mt-1">{{ errors.birthdate }}</p>
      </div>

      <div>
        <label class="block text-sm font-semibold mb-2">Gender *</label>
        <select v-model="formData.gender" class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:outline-none" :class="{ 'border-red-500': errors.gender }">
          <option value="">Select gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
        <p v-if="errors.gender" class="text-red-600 text-sm mt-1">{{ errors.gender }}</p>
      </div>

      <div>
        <label class="block text-sm font-semibold mb-2">Phone *</label>
        <input v-model="formData.phone" type="tel" class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:outline-none" :class="{ 'border-red-500': errors.phone }" placeholder="+63 917 123 4567" />
        <p v-if="errors.phone" class="text-red-600 text-sm mt-1">{{ errors.phone }}</p>
      </div>

      <div>
        <label class="block text-sm font-semibold mb-2">Email</label>
        <input v-model="formData.email" type="email" class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:outline-none" placeholder="email@example.com" />
      </div>

      <div>
        <label class="block text-sm font-semibold mb-2">Address</label>
        <textarea v-model="formData.address" rows="3" class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:outline-none resize-none" placeholder="Street, City, Province"></textarea>
      </div>

      <div class="pt-4">
        <button type="submit" :disabled="saving" class="w-full h-touch-lg bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold text-lg transition-colors disabled:opacity-50">
          <span v-if="saving">Saving...</span>
          <span v-else>Save Changes</span>
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { Loader2 } from 'lucide-vue-next';

const router = useRouter();
const route = useRoute();
const loading = ref(true);
const saving = ref(false);
const formData = reactive({ firstName: '', lastName: '', birthdate: '', gender: '', phone: '', email: '', address: '' });
const errors = reactive({ firstName: '', lastName: '', birthdate: '', gender: '', phone: '' });

onMounted(async () => {
  await new Promise(resolve => setTimeout(resolve, 500));
  Object.assign(formData, { firstName: 'Juan', lastName: 'dela Cruz', birthdate: '1989-03-15', gender: 'Male', phone: '+63 917 123 4567', email: 'juan@example.com', address: '123 Main St, Manila' });
  loading.value = false;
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
  saving.value = true;
  await new Promise(resolve => setTimeout(resolve, 1000));
  saving.value = false;
  router.back();
}
</script>

<style scoped>
.bg-primary { background-color: #FFCC5E; }
.bg-primary-dark { background-color: #E6B84D; }
.border-primary { border-color: #FFCC5E; }
.focus\:border-primary:focus { border-color: #FFCC5E; }
.text-primary { color: #FFCC5E; }
</style>
