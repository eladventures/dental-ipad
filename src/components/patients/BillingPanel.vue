<script setup lang="ts">
import { computed } from 'vue';
import {
  Receipt,
  CreditCard,
  Wallet,
  Calendar,
  Loader2,
  CheckCircle,
  Clock,
  AlertCircle,
  DollarSign,
  TrendingUp,
  TrendingDown,
} from 'lucide-vue-next';

const props = defineProps<{
  patient: any;
  invoices: any[];
  loading?: boolean;
}>();

const emit = defineEmits<{
  (e: 'select-invoice', invoice: any): void;
}>();

const sortedInvoices = computed(() => {
  if (!props.invoices) return [];
  return [...props.invoices].sort((a, b) => {
    const dateA = new Date(a.createdAt);
    const dateB = new Date(b.createdAt);
    return dateB.getTime() - dateA.getTime();
  });
});

const formatDate = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(amount || 0);
};

// Mock billing summary - in real app would come from useCreditAccount composable
const billingSummary = computed(() => ({
  balance: props.patient?.billing?.balance || 0,
  credit: props.patient?.billing?.credit || 0,
  totalCharges: props.patient?.billing?.totalCharges || 0,
}));

const getInvoiceStatusConfig = (status: string) => {
  switch (status) {
    case 'paid':
      return { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', label: 'Paid' };
    case 'pending':
      return { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', label: 'Pending' };
    case 'overdue':
      return { icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50', label: 'Overdue' };
    default:
      return { icon: Receipt, color: 'text-gray-600', bg: 'bg-gray-50', label: status };
  }
};
</script>

<template>
  <div class="billing-panel">
    <!-- Header -->
    <div class="list-header mb-4">
      <h2 class="text-lg font-semibold text-gray-900">Billing & Payments</h2>
      <p class="text-sm text-gray-500">Account summary and invoices</p>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state flex flex-col items-center justify-center py-12">
      <Loader2 class="w-8 h-8 text-primary animate-spin" />
      <p class="text-sm text-gray-500 mt-3">Loading billing information...</p>
    </div>

    <template v-else>
      <!-- Account Summary Cards -->
      <div class="summary-cards grid grid-cols-3 gap-4 mb-6">
        <!-- Outstanding Balance -->
        <div class="summary-card bg-white rounded-xl border border-gray-200 p-4">
          <div class="flex items-center gap-3">
            <div class="icon-wrapper w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
              <TrendingDown class="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p class="text-xs text-gray-500 uppercase tracking-wide">Outstanding</p>
              <p class="text-xl font-bold text-red-600">{{ formatCurrency(billingSummary.balance) }}</p>
            </div>
          </div>
        </div>

        <!-- Available Credit -->
        <div class="summary-card bg-white rounded-xl border border-gray-200 p-4">
          <div class="flex items-center gap-3">
            <div class="icon-wrapper w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
              <Wallet class="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p class="text-xs text-gray-500 uppercase tracking-wide">Credit Balance</p>
              <p class="text-xl font-bold text-green-600">{{ formatCurrency(billingSummary.credit) }}</p>
            </div>
          </div>
        </div>

        <!-- Total Charges -->
        <div class="summary-card bg-white rounded-xl border border-gray-200 p-4">
          <div class="flex items-center gap-3">
            <div class="icon-wrapper w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
              <TrendingUp class="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p class="text-xs text-gray-500 uppercase tracking-wide">Total Charges</p>
              <p class="text-xl font-bold text-gray-900">{{ formatCurrency(billingSummary.totalCharges) }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Invoices -->
      <div class="invoices-section">
        <h3 class="text-sm font-semibold text-gray-900 mb-3">Invoices</h3>

        <div v-if="sortedInvoices.length === 0" class="empty-state flex flex-col items-center justify-center py-8 bg-white rounded-xl border border-gray-200">
          <Receipt class="w-10 h-10 text-gray-300" />
          <p class="text-sm text-gray-500 mt-2">No invoices found</p>
        </div>

        <div v-else class="invoices-list space-y-2">
          <button
            v-for="invoice in sortedInvoices"
            :key="invoice.id"
            class="invoice-card w-full bg-white border border-gray-200 rounded-xl p-4 text-left hover:border-primary/50 hover:shadow-md transition-all active:scale-[0.99]"
            @click="emit('select-invoice', invoice)"
          >
            <div class="flex items-center gap-4">
              <!-- Icon -->
              <div
                :class="[
                  'flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center',
                  getInvoiceStatusConfig(invoice.status).bg
                ]"
              >
                <Receipt :class="['w-5 h-5', getInvoiceStatusConfig(invoice.status).color]" />
              </div>

              <!-- Content -->
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900">
                  Invoice #{{ invoice.invoiceNumber || invoice.id?.slice(-8) }}
                </p>
                <div class="flex items-center gap-3 mt-1 text-xs text-gray-500">
                  <span class="flex items-center gap-1">
                    <Calendar class="w-3 h-3" />
                    {{ formatDate(invoice.createdAt) }}
                  </span>
                </div>
              </div>

              <!-- Amount -->
              <div class="text-right">
                <p class="text-sm font-bold text-gray-900">{{ formatCurrency(invoice.total) }}</p>
                <span
                  :class="[
                    'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium mt-1',
                    getInvoiceStatusConfig(invoice.status).bg,
                    getInvoiceStatusConfig(invoice.status).color
                  ]"
                >
                  {{ getInvoiceStatusConfig(invoice.status).label }}
                </span>
              </div>
            </div>
          </button>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="quick-actions mt-6 grid grid-cols-2 gap-3">
        <button class="action-btn flex items-center justify-center gap-2 px-4 py-3 bg-primary hover:bg-primary-dark text-white rounded-xl font-medium transition-colors">
          <CreditCard class="w-5 h-5" />
          Record Payment
        </button>
        <button class="action-btn flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 hover:bg-gray-50 rounded-xl font-medium transition-colors text-gray-700">
          <Receipt class="w-5 h-5" />
          Create Invoice
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.text-primary {
  color: #FFCC5E;
}

.bg-primary {
  background-color: #FFCC5E;
}

.bg-primary-dark {
  background-color: #E6B84D;
}

.hover\:bg-primary-dark:hover {
  background-color: #E6B84D;
}

.hover\:border-primary\/50:hover {
  border-color: rgba(255, 204, 94, 0.5);
}

.invoice-card {
  cursor: pointer;
}

.invoice-card:focus {
  outline: none;
}

.invoice-card:focus-visible {
  outline: 2px solid #FFCC5E;
  outline-offset: 2px;
}
</style>
