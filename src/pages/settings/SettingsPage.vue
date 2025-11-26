<template>
  <div class="settings-page p-6">
    <h1 class="text-3xl font-bold mb-6">Settings</h1>

    <div class="settings-list space-y-6">
      <!-- General Section -->
      <div class="settings-section">
        <h2 class="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3 px-2">General</h2>
        <div class="bg-white rounded-lg shadow overflow-hidden">
          <!-- Clinic Switcher -->
          <button
            v-if="clinics.length > 1"
            @click="showClinicSwitcher = true"
            class="setting-item w-full h-20 px-4 flex items-center justify-between hover:bg-gray-50 transition-colors border-b border-gray-200"
          >
            <div class="flex items-center gap-3">
              <Building2 :size="24" class="text-gray-600" />
              <div class="text-left">
                <p class="font-semibold text-gray-900">Switch Clinic</p>
                <p class="text-sm text-gray-600">{{ currentClinic?.name || 'No clinic selected' }}</p>
              </div>
            </div>
            <ChevronRight :size="20" class="text-gray-400" />
          </button>

          <!-- User Profile -->
          <button
            @click="router.push('/settings/profile')"
            class="setting-item w-full h-20 px-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
          >
            <div class="flex items-center gap-3">
              <User :size="24" class="text-gray-600" />
              <div class="text-left">
                <p class="font-semibold text-gray-900">Profile</p>
                <p class="text-sm text-gray-600">Manage your account</p>
              </div>
            </div>
            <ChevronRight :size="20" class="text-gray-400" />
          </button>
        </div>
      </div>

      <!-- Security Section (Story 8.8) -->
      <div class="settings-section">
        <h2 class="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3 px-2">Security</h2>
        <div class="bg-white rounded-lg shadow overflow-hidden">
          <div class="setting-item h-20 px-4 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <Lock :size="24" class="text-gray-600" />
              <div>
                <p class="font-semibold text-gray-900">Auto-Lock Timeout</p>
                <p class="text-sm text-gray-600">Lock app after inactivity</p>
              </div>
            </div>
            <select
              v-model="autoLockTimeout"
              @change="handleAutoLockChange"
              class="h-12 px-4 bg-gray-50 border border-gray-300 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
            >
              <option :value="5">5 min</option>
              <option :value="10">10 min</option>
              <option :value="15">15 min</option>
              <option :value="30">30 min</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Audit & Compliance Section (Stories 8.10-8.12) -->
      <div class="settings-section">
        <h2 class="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3 px-2">Audit & Compliance</h2>
        <div class="bg-white rounded-lg shadow overflow-hidden">
          <!-- Audit Logs Button (Story 8.10) -->
          <button
            @click="router.push('/settings/audit-logs')"
            class="setting-item w-full h-20 px-4 flex items-center justify-between hover:bg-gray-50 transition-colors border-b border-gray-200"
          >
            <div class="flex items-center gap-3">
              <FileText :size="24" class="text-primary" />
              <div class="text-left">
                <p class="font-semibold text-gray-900">Audit Logs</p>
                <p class="text-sm text-gray-600">View clinical action history</p>
              </div>
            </div>
            <ChevronRight :size="20" class="text-gray-400" />
          </button>

          <!-- Sync Status (Story 8.11) -->
          <div class="setting-item h-20 px-4 flex items-center justify-between border-b border-gray-200">
            <div class="flex items-center gap-3">
              <Cloud :size="24" class="text-blue-600" />
              <div>
                <p class="font-semibold text-gray-900">Audit Log Sync</p>
                <p class="text-sm text-gray-600">{{ auditSyncStatus.message }}</p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <div
                class="h-3 w-3 rounded-full"
                :class="auditSyncStatus.synced ? 'bg-green-500' : 'bg-orange-500'"
              ></div>
              <span class="text-sm font-semibold" :class="auditSyncStatus.synced ? 'text-green-600' : 'text-orange-600'">
                {{ auditSyncStatus.synced ? 'Synced' : 'Pending' }}
              </span>
            </div>
          </div>

          <!-- Log Immutability (Story 8.12) -->
          <div class="setting-item h-20 px-4 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <Shield :size="24" class="text-green-600" />
              <div>
                <p class="font-semibold text-gray-900">Log Protection</p>
                <p class="text-sm text-gray-600">Audit logs are immutable</p>
              </div>
            </div>
            <span class="text-sm font-semibold text-green-600">Protected</span>
          </div>
        </div>
      </div>

      <!-- App Information Section (Story 8.9) -->
      <div class="settings-section">
        <h2 class="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3 px-2">About</h2>
        <div class="bg-white rounded-lg shadow overflow-hidden">
          <div class="setting-item h-20 px-4 flex items-center justify-between border-b border-gray-200">
            <p class="font-semibold text-gray-900">Version</p>
            <p class="text-gray-600">{{ appInfo.version }}</p>
          </div>
          <div class="setting-item h-20 px-4 flex items-center justify-between border-b border-gray-200">
            <p class="font-semibold text-gray-900">Build Number</p>
            <p class="text-gray-600">{{ appInfo.buildNumber }}</p>
          </div>
          <div class="setting-item h-20 px-4 flex items-center justify-between">
            <p class="font-semibold text-gray-900">Last Updated</p>
            <p class="text-gray-600">{{ appInfo.lastUpdated }}</p>
          </div>
        </div>
      </div>

      <!-- Account Section -->
      <div class="settings-section">
        <h2 class="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3 px-2">Account</h2>
        <div class="bg-white rounded-lg shadow overflow-hidden">
          <button
            @click="handleLogoutClick"
            class="setting-item w-full h-20 px-4 flex items-center justify-between hover:bg-red-50 transition-colors"
          >
            <div class="flex items-center gap-3">
              <LogOut :size="24" class="text-red-600" />
              <div class="text-left">
                <p class="font-semibold text-red-600">Logout</p>
                <p class="text-sm text-gray-600">Sign out of your account</p>
              </div>
            </div>
            <ChevronRight :size="20" class="text-gray-400" />
          </button>
        </div>
      </div>
    </div>

    <!-- Clinic Switcher Bottom Sheet -->
    <ClinicSwitcherSheet
      v-model:show="showClinicSwitcher"
      :clinics="clinics"
      :current-clinic-id="currentClinic?.id"
      @switch="handleClinicSwitch"
    />

    <!-- Logout Confirmation Modal -->
    <LogoutConfirmModal
      :show="showLogoutConfirm"
      @cancel="showLogoutConfirm = false"
      @confirm="handleLogout"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { Building2, User, LogOut, ChevronRight, Lock, FileText, Cloud, Shield } from 'lucide-vue-next';
import ClinicSwitcherSheet from '#/components/auth/ClinicSwitcherSheet.vue';
import LogoutConfirmModal from '#/components/auth/LogoutConfirmModal.vue';
import { useAuth } from '#/composables/useAuth';

const router = useRouter();
const { clinics, currentClinic, fetchClinics, switchClinic, logout } = useAuth();

const showClinicSwitcher = ref(false);
const showLogoutConfirm = ref(false);

// Story 8.8: Auto-lock timeout configuration
const autoLockTimeout = ref(15); // Default 15 minutes

// Story 8.9: App version info
const appInfo = ref({
  version: '1.0.0',
  buildNumber: '2025.1',
  lastUpdated: 'January 25, 2025'
});

// Story 8.11: Audit log sync status
const auditSyncStatus = ref({
  synced: true,
  message: 'All logs synchronized',
  lastSyncTime: new Date().toISOString()
});

onMounted(async () => {
  await fetchClinics();
  loadSettings();
  checkAuditSyncStatus();
});

async function loadSettings() {
  // TODO: Replace with actual API call
  try {
    const savedTimeout = localStorage.getItem('autoLockTimeout');
    if (savedTimeout) {
      autoLockTimeout.value = parseInt(savedTimeout);
    }
  } catch (error) {
    console.error('Failed to load settings:', error);
  }
}

async function handleAutoLockChange() {
  // TODO: Replace with actual API call
  try {
    localStorage.setItem('autoLockTimeout', autoLockTimeout.value.toString());
    console.log('Auto-lock timeout updated to:', autoLockTimeout.value, 'minutes');
  } catch (error) {
    console.error('Failed to save auto-lock setting:', error);
  }
}

async function checkAuditSyncStatus() {
  // TODO: Replace with actual API call to check sync status
  try {
    // Mock sync status check
    await new Promise(resolve => setTimeout(resolve, 500));
  } catch (error) {
    console.error('Failed to check audit sync status:', error);
  }
}

const handleClinicSwitch = async (clinicId: string) => {
  await switchClinic(clinicId);
  showClinicSwitcher.value = false;
};

const handleLogoutClick = () => {
  showLogoutConfirm.value = true;
};

const handleLogout = () => {
  logout();
  showLogoutConfirm.value = false;
  router.push('/login');
};
</script>

<style scoped>
.setting-item {
  cursor: pointer;
}
</style>
