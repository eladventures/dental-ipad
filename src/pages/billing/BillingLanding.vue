<script setup lang="ts">
/**
 * Billing Landing Page
 * Dashboard-style landing page for the Billing module
 * iPad-optimized with summary cards and quick actions
 *
 * Uses billing-invoices service via useInvoices composable.
 * In dev mode (USE_MOCK), displays mock data from mock-data.ts.
 * When backend is enabled, uses real API data.
 */
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import {
  DollarSign,
  Clock,
  Receipt,
  CreditCard,
  Users,
  FileText,
  TrendingUp,
  Plus,
  ChevronRight,
  Loader2,
  Calendar,
  CheckCircle,
  AlertCircle,
} from 'lucide-vue-next';
import { useInvoices } from '#/composables/billing';
import { MOCK_DATA } from '#/boot/mock-data';

const router = useRouter();

// Use mock data in dev mode unless VITE_USE_BACKEND is set
const USE_MOCK = import.meta.env.DEV && !import.meta.env.VITE_USE_BACKEND;

// Fetch invoices - use mock or real data based on environment
const invoiceFilter = computed(() => ({
  $sort: { createdAt: -1 },
  $limit: 10,
}));

const { data: invoicesData, isLoading: invoicesLoading } = USE_MOCK
  ? { data: ref({ data: MOCK_DATA['billing-invoices'] || [], total: MOCK_DATA['billing-invoices']?.length || 0 }), isLoading: ref(false) }
  : useInvoices(invoiceFilter);

// Transform invoices to display format
const recentTransactions = computed(() => {
  const invoices = invoicesData.value?.data || [];
  return invoices.slice(0, 4).map((inv: any) => {
    const createdDate = new Date(inv.createdAt);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const isToday = createdDate.toDateString() === today.toDateString();
    const isYesterday = createdDate.toDateString() === yesterday.toDateString();

    return {
      id: inv.id,
      patient: inv.customer?.name?.full || inv.customer?.name?.firstName + ' ' + inv.customer?.name?.lastName || 'Unknown',
      amount: inv.amountToPay || 0,
      status: inv.balance === 0 ? 'paid' : 'pending',
      time: createdDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
      date: isToday ? 'Today' : isYesterday ? 'Yesterday' : createdDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    };
  });
});

// Calculate summary from invoices
const todaySummary = computed(() => {
  const invoices = invoicesData.value?.data || [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayInvoices = invoices.filter((inv: any) => {
    const invDate = new Date(inv.createdAt);
    invDate.setHours(0, 0, 0, 0);
    return invDate.getTime() === today.getTime();
  });

  const sales = todayInvoices.reduce((sum: number, inv: any) => sum + (inv.paymentReceived || 0), 0);
  const pending = todayInvoices.filter((inv: any) => inv.balance > 0).length;
  const invoiceCount = todayInvoices.length;
  const credits = todayInvoices.reduce((sum: number, inv: any) => sum + (inv.balance || 0), 0);

  return {
    sales,
    pending,
    invoices: invoiceCount,
    credits,
  };
});

const isLoading = computed(() => invoicesLoading.value);

// Quick action tiles - navigate to existing billing pages
const quickActions = [
  {
    id: 'pos',
    label: 'Point of Sale',
    description: 'Create new invoice',
    icon: DollarSign,
    route: '/billing/pos',
    bgColor: 'bg-green-50',
    iconColor: 'text-green-600',
    borderColor: 'border-green-200',
  },
  {
    id: 'active',
    label: 'Active Transactions',
    description: 'View pending sales',
    icon: Clock,
    route: '/billing/active-transactions',
    bgColor: 'bg-amber-50',
    iconColor: 'text-amber-600',
    borderColor: 'border-amber-200',
  },
  {
    id: 'reports',
    label: 'Daily Census',
    description: "Today's summary",
    icon: FileText,
    route: '/billing/reports/daily-census',
    bgColor: 'bg-blue-50',
    iconColor: 'text-blue-600',
    borderColor: 'border-blue-200',
  },
  {
    id: 'customers',
    label: 'Customer Accounts',
    description: 'Manage accounts',
    icon: Users,
    route: '/billing/customers',
    bgColor: 'bg-purple-50',
    iconColor: 'text-purple-600',
    borderColor: 'border-purple-200',
  },
];

// Format currency in PHP
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 0,
  }).format(amount);
};

// Navigation
const navigateTo = (route: string) => router.push(route);

// Get status config
const getStatusConfig = (status: string) => {
  switch (status) {
    case 'paid':
      return { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', label: 'Paid' };
    case 'pending':
      return { icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-50', label: 'Pending' };
    default:
      return { icon: Receipt, color: 'text-gray-600', bg: 'bg-gray-50', label: status };
  }
};
</script>

<template>
  <div class="billing-landing p-6 max-w-6xl mx-auto">
    <!-- Header -->
    <div class="header flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Billing Dashboard</h1>
        <p class="text-sm text-gray-500 mt-1">Manage invoices, payments, and reports</p>
      </div>
      <button
        @click="navigateTo('/billing/pos')"
        class="new-sale-btn flex items-center gap-2 px-5 py-3 bg-primary hover:bg-primary-dark text-white rounded-xl font-semibold transition-all active:scale-[0.98]"
      >
        <Plus :size="20" />
        New Sale
      </button>
    </div>

    <!-- Today's Summary -->
    <div class="summary-section mb-8">
      <h2 class="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Today's Summary</h2>
      <div class="summary-grid grid grid-cols-2 md:grid-cols-4 gap-4">
        <!-- Sales Today -->
        <div class="stat-card bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <div class="flex items-center gap-3">
            <div class="icon-wrapper w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center">
              <TrendingUp class="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p class="text-xs text-gray-500 uppercase tracking-wide">Sales Today</p>
              <p class="text-xl font-bold text-gray-900">{{ formatCurrency(todaySummary.sales) }}</p>
            </div>
          </div>
        </div>

        <!-- Pending -->
        <div class="stat-card bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <div class="flex items-center gap-3">
            <div class="icon-wrapper w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center">
              <Clock class="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p class="text-xs text-gray-500 uppercase tracking-wide">Pending</p>
              <p class="text-xl font-bold text-gray-900">{{ todaySummary.pending }}</p>
            </div>
          </div>
        </div>

        <!-- Invoices -->
        <div class="stat-card bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <div class="flex items-center gap-3">
            <div class="icon-wrapper w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
              <Receipt class="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p class="text-xs text-gray-500 uppercase tracking-wide">Invoices</p>
              <p class="text-xl font-bold text-gray-900">{{ todaySummary.invoices }}</p>
            </div>
          </div>
        </div>

        <!-- Credits -->
        <div class="stat-card bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <div class="flex items-center gap-3">
            <div class="icon-wrapper w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center">
              <CreditCard class="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p class="text-xs text-gray-500 uppercase tracking-wide">Credits</p>
              <p class="text-xl font-bold text-gray-900">{{ formatCurrency(todaySummary.credits) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="actions-section mb-8">
      <h2 class="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Quick Actions</h2>
      <div class="actions-grid grid grid-cols-2 gap-4">
        <button
          v-for="action in quickActions"
          :key="action.id"
          @click="navigateTo(action.route)"
          :class="[
            'action-tile flex items-center gap-4 p-5 rounded-xl border-2 text-left transition-all',
            'hover:shadow-md active:scale-[0.98]',
            action.bgColor,
            action.borderColor,
          ]"
        >
          <div :class="['icon-box w-14 h-14 rounded-xl bg-white flex items-center justify-center shadow-sm']">
            <component :is="action.icon" :class="['w-7 h-7', action.iconColor]" />
          </div>
          <div class="flex-1">
            <p class="font-semibold text-gray-900">{{ action.label }}</p>
            <p class="text-sm text-gray-500">{{ action.description }}</p>
          </div>
          <ChevronRight class="w-5 h-5 text-gray-400" />
        </button>
      </div>
    </div>

    <!-- Recent Transactions -->
    <div class="transactions-section">
      <div class="section-header flex items-center justify-between mb-3">
        <h2 class="text-sm font-semibold text-gray-500 uppercase tracking-wide">Recent Transactions</h2>
        <button
          @click="navigateTo('/billing/reports/transactions')"
          class="text-sm font-medium text-primary hover:underline"
        >
          View All
        </button>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="loading-state flex flex-col items-center justify-center py-12 bg-white rounded-xl border border-gray-200">
        <Loader2 class="w-8 h-8 text-primary animate-spin" />
        <p class="text-sm text-gray-500 mt-3">Loading transactions...</p>
      </div>

      <!-- Empty State -->
      <div v-else-if="recentTransactions.length === 0" class="empty-state flex flex-col items-center justify-center py-12 bg-white rounded-xl border border-gray-200">
        <Receipt class="w-12 h-12 text-gray-300" />
        <p class="text-sm text-gray-500 mt-3">No transactions today</p>
        <button
          @click="navigateTo('/billing/pos')"
          class="mt-4 px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors"
        >
          Create First Sale
        </button>
      </div>

      <!-- Transactions List -->
      <div v-else class="transactions-list bg-white rounded-xl border border-gray-200 overflow-hidden">
        <button
          v-for="txn in recentTransactions"
          :key="txn.id"
          @click="navigateTo(`/billing/transactions/${txn.id}`)"
          class="transaction-item w-full flex items-center gap-4 p-4 text-left border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors active:bg-gray-100"
        >
          <!-- Status Icon -->
          <div
            :class="[
              'flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center',
              getStatusConfig(txn.status).bg
            ]"
          >
            <component
              :is="getStatusConfig(txn.status).icon"
              :class="['w-5 h-5', getStatusConfig(txn.status).color]"
            />
          </div>

          <!-- Content -->
          <div class="flex-1 min-w-0">
            <p class="font-medium text-gray-900 truncate">{{ txn.patient }}</p>
            <div class="flex items-center gap-2 mt-0.5">
              <span class="text-xs text-gray-500">{{ txn.date }}</span>
              <span class="text-xs text-gray-400">•</span>
              <span class="text-xs text-gray-500">{{ txn.time }}</span>
            </div>
          </div>

          <!-- Amount & Status -->
          <div class="text-right">
            <p class="font-bold text-gray-900">{{ formatCurrency(txn.amount) }}</p>
            <span
              :class="[
                'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium mt-1',
                getStatusConfig(txn.status).bg,
                getStatusConfig(txn.status).color
              ]"
            >
              {{ getStatusConfig(txn.status).label }}
            </span>
          </div>

          <!-- Arrow -->
          <ChevronRight class="w-5 h-5 text-gray-400 flex-shrink-0" />
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Primary color styling */
.bg-primary {
  background-color: #FFCC5E;
}

.bg-primary-dark {
  background-color: #E6B84D;
}

.hover\:bg-primary-dark:hover {
  background-color: #E6B84D;
}

.text-primary {
  color: #FFCC5E;
}

/* Touch-friendly sizing */
.action-tile {
  min-height: 88px;
}

.stat-card {
  min-height: 80px;
}

.transaction-item {
  min-height: 72px;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .summary-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .actions-grid {
    grid-template-columns: 1fr;
  }
}
</style>
