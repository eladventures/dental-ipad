<script setup lang="ts">
import { computed } from 'vue';
import {
  User,
  Calendar,
  Phone,
  Mail,
  MapPin,
  Heart,
  Users,
  Shield,
  FileText,
  AlertTriangle,
} from 'lucide-vue-next';

const props = defineProps<{
  patient: any;
}>();

const formatDate = (dateString: string) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

const patientAge = computed(() => {
  if (!props.patient?.dateOfBirth) return '?';
  const birthDate = new Date(props.patient.dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
});
</script>

<template>
  <div class="patient-info-panel space-y-6">
    <!-- Section: Personal Information -->
    <section class="info-section bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div class="section-header flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-200">
        <User class="w-5 h-5 text-gray-600" />
        <h2 class="font-semibold text-gray-900">Personal Information</h2>
      </div>
      <div class="section-content p-4 grid grid-cols-2 gap-4">
        <div class="info-item">
          <label class="text-xs text-gray-500 uppercase tracking-wide">Full Name</label>
          <p class="text-sm font-medium text-gray-900 mt-1">{{ patient.name?.full || 'N/A' }}</p>
        </div>
        <div class="info-item">
          <label class="text-xs text-gray-500 uppercase tracking-wide">Patient ID</label>
          <p class="text-sm font-medium text-gray-900 mt-1">{{ patient.patientId || 'N/A' }}</p>
        </div>
        <div class="info-item">
          <label class="text-xs text-gray-500 uppercase tracking-wide">Date of Birth</label>
          <p class="text-sm font-medium text-gray-900 mt-1">
            {{ formatDate(patient.dateOfBirth) }}
            <span class="text-gray-500">({{ patientAge }} years old)</span>
          </p>
        </div>
        <div class="info-item">
          <label class="text-xs text-gray-500 uppercase tracking-wide">Gender</label>
          <p class="text-sm font-medium text-gray-900 mt-1">{{ patient.sex === 'female' ? 'Female' : 'Male' }}</p>
        </div>
        <div class="info-item">
          <label class="text-xs text-gray-500 uppercase tracking-wide">Blood Type</label>
          <p class="text-sm font-medium text-red-600 mt-1">{{ patient.bloodType || 'Not recorded' }}</p>
        </div>
        <div class="info-item">
          <label class="text-xs text-gray-500 uppercase tracking-wide">Marital Status</label>
          <p class="text-sm font-medium text-gray-900 mt-1 capitalize">{{ patient.maritalStatus || 'Not recorded' }}</p>
        </div>
      </div>
    </section>

    <!-- Section: Contact Information -->
    <section class="info-section bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div class="section-header flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-200">
        <Phone class="w-5 h-5 text-gray-600" />
        <h2 class="font-semibold text-gray-900">Contact Information</h2>
      </div>
      <div class="section-content p-4 grid grid-cols-2 gap-4">
        <div class="info-item">
          <label class="text-xs text-gray-500 uppercase tracking-wide">Phone</label>
          <p class="text-sm font-medium text-gray-900 mt-1 flex items-center gap-2">
            <Phone class="w-4 h-4 text-gray-400" />
            {{ patient.phone || patient.contact?.phone || 'N/A' }}
          </p>
        </div>
        <div class="info-item">
          <label class="text-xs text-gray-500 uppercase tracking-wide">Email</label>
          <p class="text-sm font-medium text-gray-900 mt-1 flex items-center gap-2">
            <Mail class="w-4 h-4 text-gray-400" />
            {{ patient.email || patient.contact?.email || 'N/A' }}
          </p>
        </div>
        <div class="info-item col-span-2">
          <label class="text-xs text-gray-500 uppercase tracking-wide">Address</label>
          <p class="text-sm font-medium text-gray-900 mt-1 flex items-center gap-2">
            <MapPin class="w-4 h-4 text-gray-400 flex-shrink-0" />
            <span v-if="patient.address">
              {{ patient.address.street1 }}{{ patient.address.city ? `, ${patient.address.city}` : '' }}{{ patient.address.country ? `, ${patient.address.country}` : '' }}
            </span>
            <span v-else>N/A</span>
          </p>
        </div>
      </div>
    </section>

    <!-- Section: Emergency Contact -->
    <section v-if="patient.emergencyContact" class="info-section bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div class="section-header flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-200">
        <Users class="w-5 h-5 text-gray-600" />
        <h2 class="font-semibold text-gray-900">Emergency Contact</h2>
      </div>
      <div class="section-content p-4 grid grid-cols-3 gap-4">
        <div class="info-item">
          <label class="text-xs text-gray-500 uppercase tracking-wide">Name</label>
          <p class="text-sm font-medium text-gray-900 mt-1">{{ patient.emergencyContact.name }}</p>
        </div>
        <div class="info-item">
          <label class="text-xs text-gray-500 uppercase tracking-wide">Relationship</label>
          <p class="text-sm font-medium text-gray-900 mt-1 capitalize">{{ patient.emergencyContact.relationship }}</p>
        </div>
        <div class="info-item">
          <label class="text-xs text-gray-500 uppercase tracking-wide">Phone</label>
          <p class="text-sm font-medium text-gray-900 mt-1">{{ patient.emergencyContact.phone }}</p>
        </div>
      </div>
    </section>

    <!-- Section: Allergies -->
    <section class="info-section bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div class="section-header flex items-center gap-2 px-4 py-3 bg-red-50 border-b border-red-200">
        <AlertTriangle class="w-5 h-5 text-red-600" />
        <h2 class="font-semibold text-red-800">Allergies</h2>
      </div>
      <div class="section-content p-4">
        <div v-if="patient.allergies && patient.allergies.length > 0" class="space-y-3">
          <div
            v-for="(allergy, index) in patient.allergies"
            :key="index"
            class="allergy-item flex items-start gap-3 p-3 bg-red-50 rounded-lg"
          >
            <div class="flex-1">
              <p class="font-medium text-red-800">{{ allergy.name }}</p>
              <p class="text-sm text-red-600 mt-0.5">{{ allergy.reaction }}</p>
            </div>
            <span
              :class="[
                'px-2 py-1 text-xs font-medium rounded-full',
                allergy.severity === 'severe' ? 'bg-red-200 text-red-800' :
                allergy.severity === 'moderate' ? 'bg-orange-200 text-orange-800' :
                'bg-yellow-200 text-yellow-800'
              ]"
            >
              {{ allergy.severity }}
            </span>
          </div>
        </div>
        <p v-else class="text-gray-500 text-sm">No known allergies recorded</p>
      </div>
    </section>

    <!-- Section: Insurance -->
    <section class="info-section bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div class="section-header flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-200">
        <Shield class="w-5 h-5 text-gray-600" />
        <h2 class="font-semibold text-gray-900">Insurance Coverage</h2>
      </div>
      <div class="section-content p-4">
        <div v-if="patient.insurances && patient.insurances.length > 0" class="space-y-3">
          <div
            v-for="(insurance, index) in patient.insurances"
            :key="index"
            class="insurance-item p-3 bg-gray-50 rounded-lg"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-gray-900">{{ insurance.name }}</p>
                <p class="text-sm text-gray-500">{{ insurance.type?.toUpperCase() }} • {{ insurance.number }}</p>
              </div>
              <span
                :class="[
                  'px-2 py-1 text-xs font-medium rounded-full',
                  insurance.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'
                ]"
              >
                {{ insurance.status }}
              </span>
            </div>
            <p class="text-xs text-gray-400 mt-2">
              Valid: {{ formatDate(insurance.validAt) }} - {{ formatDate(insurance.expiresAt) }}
            </p>
          </div>
        </div>
        <p v-else class="text-gray-500 text-sm">No insurance information recorded</p>
      </div>
    </section>

    <!-- Section: Latest Vitals -->
    <section v-if="patient.vitals" class="info-section bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div class="section-header flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-200">
        <Heart class="w-5 h-5 text-gray-600" />
        <h2 class="font-semibold text-gray-900">Latest Vitals</h2>
      </div>
      <div class="section-content p-4 grid grid-cols-3 gap-4">
        <div class="vital-item text-center p-3 bg-gray-50 rounded-lg">
          <p class="text-2xl font-bold text-gray-900">{{ patient.vitals.temperature }}°C</p>
          <p class="text-xs text-gray-500 mt-1">Temperature</p>
        </div>
        <div class="vital-item text-center p-3 bg-gray-50 rounded-lg">
          <p class="text-2xl font-bold text-gray-900">{{ patient.vitals.heartRate }}</p>
          <p class="text-xs text-gray-500 mt-1">Heart Rate (bpm)</p>
        </div>
        <div class="vital-item text-center p-3 bg-gray-50 rounded-lg">
          <p class="text-2xl font-bold text-gray-900">{{ patient.vitals.bloodPressure }}</p>
          <p class="text-xs text-gray-500 mt-1">Blood Pressure</p>
        </div>
        <div class="vital-item text-center p-3 bg-gray-50 rounded-lg">
          <p class="text-2xl font-bold text-gray-900">{{ patient.vitals.o2Saturation }}%</p>
          <p class="text-xs text-gray-500 mt-1">O₂ Saturation</p>
        </div>
        <div class="vital-item text-center p-3 bg-gray-50 rounded-lg">
          <p class="text-2xl font-bold text-gray-900">{{ patient.vitals.weight }} kg</p>
          <p class="text-xs text-gray-500 mt-1">Weight</p>
        </div>
        <div class="vital-item text-center p-3 bg-gray-50 rounded-lg">
          <p class="text-2xl font-bold text-gray-900">{{ patient.vitals.height }} cm</p>
          <p class="text-xs text-gray-500 mt-1">Height</p>
        </div>
      </div>
    </section>

    <!-- Section: Notes -->
    <section v-if="patient.notes" class="info-section bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div class="section-header flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-200">
        <FileText class="w-5 h-5 text-gray-600" />
        <h2 class="font-semibold text-gray-900">Notes</h2>
      </div>
      <div class="section-content p-4">
        <p class="text-sm text-gray-700 whitespace-pre-wrap">{{ patient.notes }}</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Component styles */
</style>
