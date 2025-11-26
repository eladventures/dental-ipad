<template>
  <div class="billing-account-card bg-white rounded-lg border border-gray-200 p-4">
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-lg font-semibold text-gray-900">Billing Account</h3>
      <button
        @click="navigateToBilling"
        class="text-primary hover:text-primary-dark font-medium text-sm"
      >
        View All
      </button>
    </div>

    <div class="balance-summary bg-gray-50 rounded-lg p-4 mb-4">
      <div class="grid grid-cols-3 gap-4">
        <div>
          <p class="text-xs text-gray-500 uppercase mb-1">Balance</p>
          <p :class="['text-2xl font-bold', balanceClass]">{{ formatCurrency(balance) }}</p>
        </div>
        <div>
          <p class="text-xs text-gray-500 uppercase mb-1">Credit</p>
          <p class="text-2xl font-bold text-green-600">{{ formatCurrency(credit) }}</p>
        </div>
        <div>
          <p class="text-xs text-gray-500 uppercase mb-1">Total Charges</p>
          <p class="text-2xl font-bold text-gray-900">{{ formatCurrency(totalCharges) }}</p>
        </div>
      </div>
    </div>

    <div class="recent-activity space-y-4">
      <div v-if="recentPayments.length">
        <h4 class="text-sm font-semibold text-gray-700 mb-2">Recent Payments</h4>
        <div class="space-y-2">
          <div
            v-for="payment in recentPayments.slice(0, 3)"
            :key="payment._id"
            class="payment-item flex items-center justify-between py-2 border-b border-gray-100"
          >
            <div>
              <p class="text-sm font-medium text-gray-900">{{ payment.method }}</p>
              <p class="text-xs text-gray-500">{{ formatDate(payment.date) }}</p>
            </div>
            <p class="text-sm font-semibold text-green-600">{{ formatCurrency(payment.amount) }}</p>
          </div>
        </div>
      </div>

      <div v-if="recentCharges.length">
        <h4 class="text-sm font-semibold text-gray-700 mb-2">Recent Charges</h4>
        <div class="space-y-2">
          <div
            v-for="charge in recentCharges.slice(0, 3)"
            :key="charge._id"
            class="charge-item flex items-center justify-between py-2 border-b border-gray-100"
          >
            <div>
              <p class="text-sm font-medium text-gray-900">{{ charge.description }}</p>
              <p class="text-xs text-gray-500">{{ formatDate(charge.date) }}</p>
            </div>
            <p class="text-sm font-semibold text-gray-900">{{ formatCurrency(charge.amount) }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';

interface Payment {
  _id: string;
  date: string;
  amount: number;
  method: string;
}

interface Charge {
  _id: string;
  date: string;
  description: string;
  amount: number;
}

interface Props {
  patientId: string;
  balance: number;
  credit: number;
  totalCharges: number;
  recentPayments: Payment[];
  recentCharges: Charge[];
}

const props = defineProps<Props>();
const router = useRouter();

const balanceClass = computed(() => {
  if (props.balance === 0) return 'text-gray-900';
  if (props.balance < 0) return 'text-green-600';
  return 'text-red-600';
});

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(amount);
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function navigateToBilling() {
  router.push(`/billing/patients/${props.patientId}`);
}
</script>

<style scoped>
.text-primary {
  color: #FFCC5E;
}

.text-primary-dark {
  color: #E6B84D;
}
</style>
