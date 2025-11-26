<template>
  <div class="invoice-detail-page bg-gray-50 min-h-screen">
    <!-- Header -->
    <div class="page-header bg-white border-b border-gray-200 p-6">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-4">
          <button @click="handleBack" class="back-button p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft :size="24" class="text-gray-700" />
          </button>
          <div>
            <h1 class="text-2xl font-bold text-gray-900">Invoice Details</h1>
            <p v-if="invoice" class="text-sm text-gray-600 mt-1">Invoice #{{ invoice.invoiceNumber }}</p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <button
            @click="handlePrint"
            class="h-15 px-6 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg font-semibold transition-colors flex items-center gap-2"
          >
            <Printer :size="20" />
            Print
          </button>
          <button
            v-if="invoice?.status === 'draft'"
            @click="handleEdit"
            class="h-15 px-6 bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold transition-colors"
          >
            Edit
          </button>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-12">
      <p class="text-gray-500">Loading invoice...</p>
    </div>

    <!-- Invoice Content -->
    <div v-else-if="invoice" class="invoice-content p-6 max-w-6xl mx-auto">
      <!-- Invoice Status Card -->
      <div class="bg-white rounded-lg shadow p-6 mb-6">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-lg font-semibold text-gray-900 mb-2">Invoice Status</h2>
            <div class="flex items-center gap-3">
              <span
                class="px-4 py-2 rounded-full text-sm font-semibold"
                :class="{
                  'bg-green-100 text-green-800': invoice.status === 'paid',
                  'bg-yellow-100 text-yellow-800': invoice.status === 'pending',
                  'bg-gray-100 text-gray-800': invoice.status === 'draft',
                  'bg-red-100 text-red-800': invoice.status === 'cancelled'
                }"
              >
                {{ invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1) }}
              </span>
              <p class="text-sm text-gray-600">Created: {{ formatDate(invoice.createdAt) }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Patient & Invoice Info Card -->
      <div class="bg-white rounded-lg shadow p-6 mb-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Patient Information</h2>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Patient Name</label>
            <p class="text-gray-900">{{ invoice.patient.name }}</p>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Patient ID</label>
            <p class="text-gray-900">{{ invoice.patient.patientId }}</p>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Invoice Date</label>
            <p class="text-gray-900">{{ formatDate(invoice.invoiceDate) }}</p>
          </div>
          <div v-if="invoice.encounter">
            <label class="block text-sm font-semibold text-gray-700 mb-1">Encounter</label>
            <p class="text-gray-900">{{ invoice.encounter.type }}</p>
          </div>
        </div>
      </div>

      <!-- Line Items Section -->
      <div class="bg-white rounded-lg shadow p-6 mb-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Line Items</h2>
        <div class="space-y-2">
          <div
            v-for="(item, index) in invoice.lineItems"
            :key="index"
            class="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
          >
            <div class="flex-1">
              <p class="font-semibold text-gray-900">{{ item.name }}</p>
              <p class="text-sm text-gray-600">{{ item.type === 'service' ? 'Service' : 'Product' }} • Qty: {{ item.quantity }}</p>
            </div>
            <div class="text-right">
              <p class="font-semibold text-gray-900">₱{{ formatCurrency(item.price * item.quantity) }}</p>
              <p class="text-sm text-gray-600">₱{{ formatCurrency(item.price) }} each</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Totals Card -->
      <div class="bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Invoice Summary</h2>
        <div class="space-y-3">
          <div class="flex justify-between">
            <span class="text-gray-700">Subtotal</span>
            <span class="font-semibold text-gray-900">₱{{ formatCurrency(invoice.subtotal) }}</span>
          </div>

          <div v-if="invoice.discount > 0" class="flex justify-between">
            <span class="text-gray-700">Discount</span>
            <span class="font-semibold text-red-500">-₱{{ formatCurrency(invoice.discount) }}</span>
          </div>

          <div v-if="invoice.philHealthCoverage > 0" class="flex justify-between">
            <span class="text-gray-700">PhilHealth Coverage</span>
            <span class="font-semibold text-green-600">-₱{{ formatCurrency(invoice.philHealthCoverage) }}</span>
          </div>

          <div class="flex justify-between pt-3 border-t border-gray-200">
            <span class="text-lg font-bold text-gray-900">Total</span>
            <span class="text-lg font-bold text-primary">₱{{ formatCurrency(invoice.total) }}</span>
          </div>

          <div v-if="invoice.amountPaid > 0" class="flex justify-between">
            <span class="text-gray-700">Amount Paid</span>
            <span class="font-semibold text-green-600">₱{{ formatCurrency(invoice.amountPaid) }}</span>
          </div>

          <div v-if="invoice.balance > 0" class="flex justify-between">
            <span class="text-gray-700 font-semibold">Balance Due</span>
            <span class="font-semibold text-red-600">₱{{ formatCurrency(invoice.balance) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else class="text-center py-12">
      <p class="text-red-500">Failed to load invoice</p>
      <button
        @click="handleBack"
        class="mt-4 px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg transition-colors"
      >
        Go Back
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ArrowLeft, Printer } from 'lucide-vue-next';

const router = useRouter();
const route = useRoute();

interface Patient {
  _id: string;
  name: string;
  patientId: string;
}

interface Encounter {
  _id: string;
  type: string;
  date: string;
}

interface LineItem {
  name: string;
  type: 'service' | 'product';
  quantity: number;
  price: number;
}

interface Invoice {
  _id: string;
  invoiceNumber: string;
  invoiceDate: string;
  createdAt: string;
  status: 'draft' | 'pending' | 'paid' | 'cancelled';
  patient: Patient;
  encounter?: Encounter;
  lineItems: LineItem[];
  subtotal: number;
  discount: number;
  philHealthCoverage: number;
  total: number;
  amountPaid: number;
  balance: number;
}

const loading = ref(true);
const invoice = ref<Invoice | null>(null);

async function loadInvoice() {
  loading.value = true;
  try {
    const invoiceId = route.params.id as string;

    if (!invoiceId) {
      router.push('/billing');
      return;
    }

    // TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 500));

    // Mock invoice data
    invoice.value = {
      _id: invoiceId,
      invoiceNumber: 'INV-2024-001',
      invoiceDate: '2025-11-25',
      createdAt: '2025-11-25T08:00:00Z',
      status: 'pending',
      patient: {
        _id: 'patient-1',
        name: 'Maria Santos',
        patientId: 'PT-2024-001'
      },
      encounter: {
        _id: 'encounter-1',
        type: 'Regular Checkup',
        date: '2025-11-25'
      },
      lineItems: [
        {
          name: 'Dental Cleaning',
          type: 'service',
          quantity: 1,
          price: 1500
        },
        {
          name: 'Tooth Extraction',
          type: 'service',
          quantity: 1,
          price: 2500
        }
      ],
      subtotal: 4000,
      discount: 400,
      philHealthCoverage: 1000,
      total: 2600,
      amountPaid: 0,
      balance: 2600
    };
  } catch (error) {
    console.error('Failed to load invoice:', error);
    invoice.value = null;
  } finally {
    loading.value = false;
  }
}

function formatCurrency(amount: number): string {
  return amount.toFixed(2);
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function handleBack() {
  router.back();
}

function handleEdit() {
  router.push(`/billing/invoice/${route.params.id}/edit`);
}

function handlePrint() {
  window.print();
}

onMounted(() => {
  loadInvoice();
});
</script>
