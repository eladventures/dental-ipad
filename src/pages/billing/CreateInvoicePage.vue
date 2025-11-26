<template>
  <div class="create-invoice-page bg-gray-50 min-h-screen">
    <!-- Header -->
    <div class="page-header bg-white border-b border-gray-200 p-6">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-4">
          <button @click="handleBack" class="back-button p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft :size="24" class="text-gray-700" />
          </button>
          <div>
            <h1 class="text-2xl font-bold text-gray-900">Create Invoice</h1>
            <p v-if="patient" class="text-sm text-gray-600 mt-1">{{ patient.name }} • ID: {{ patient.patientId }}</p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <button
            @click="handleCancel"
            class="h-15 px-6 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg font-semibold transition-colors"
          >
            Cancel
          </button>
          <button
            @click="handleSave"
            :disabled="lineItems.length === 0"
            class="h-15 px-6 bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save Invoice
          </button>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-12">
      <p class="text-gray-500">Loading...</p>
    </div>

    <!-- Invoice Content -->
    <div v-else class="invoice-content p-6 max-w-6xl mx-auto">
      <!-- Patient & Encounter Info Card -->
      <div class="bg-white rounded-lg shadow p-6 mb-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Invoice Details</h2>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Invoice Date</label>
            <input
              v-model="invoiceDate"
              type="date"
              class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div v-if="encounter">
            <label class="block text-sm font-semibold text-gray-700 mb-2">Encounter</label>
            <p class="text-sm text-gray-900 mt-2">{{ encounter.type }} - {{ encounter.date }}</p>
          </div>
        </div>
      </div>

      <!-- Line Items Section -->
      <div class="bg-white rounded-lg shadow p-6 mb-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900">Line Items</h2>
          <button
            @click="showAddItemSheet = true"
            class="h-touch-md px-6 bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold transition-colors flex items-center gap-2"
          >
            <Plus :size="20" />
            Add Item
          </button>
        </div>

        <!-- Line Items List -->
        <div v-if="lineItems.length > 0" class="space-y-2">
          <div
            v-for="(item, index) in lineItems"
            :key="index"
            class="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
          >
            <div class="flex-1">
              <p class="font-semibold text-gray-900">{{ item.name }}</p>
              <p class="text-sm text-gray-600">{{ item.type === 'service' ? 'Service' : 'Product' }} • Qty: {{ item.quantity }}</p>
            </div>
            <div class="text-right mr-4">
              <p class="font-semibold text-gray-900">₱{{ formatCurrency(item.price * item.quantity) }}</p>
              <p class="text-sm text-gray-600">₱{{ formatCurrency(item.price) }} each</p>
            </div>
            <button
              @click="removeLineItem(index)"
              class="p-2 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <Trash2 :size="20" class="text-red-500" />
            </button>
          </div>
        </div>

        <div v-else class="text-center py-8 text-gray-500">
          No items added yet. Click "Add Item" to get started.
        </div>
      </div>

      <!-- Totals Card -->
      <div class="bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Invoice Summary</h2>
        <div class="space-y-3">
          <div class="flex justify-between">
            <span class="text-gray-700">Subtotal</span>
            <span class="font-semibold text-gray-900">₱{{ formatCurrency(subtotal) }}</span>
          </div>

          <!-- Discount Section -->
          <div class="flex justify-between items-center">
            <span class="text-gray-700">Discount</span>
            <button
              v-if="!showDiscountInput"
              @click="showDiscountInput = true"
              class="text-sm text-primary hover:text-primary-dark font-semibold"
            >
              + Add Discount
            </button>
            <span v-else class="font-semibold text-red-500">-₱{{ formatCurrency(discountAmount) }}</span>
          </div>

          <!-- PhilHealth Section -->
          <div class="flex justify-between items-center">
            <span class="text-gray-700">PhilHealth Coverage</span>
            <button
              v-if="!showPhilHealthInput"
              @click="showPhilHealthInput = true"
              class="text-sm text-primary hover:text-primary-dark font-semibold"
            >
              + Apply Coverage
            </button>
            <span v-else class="font-semibold text-green-600">-₱{{ formatCurrency(philHealthCoverage) }}</span>
          </div>

          <!-- Discount Input -->
          <div v-if="showDiscountInput" class="pl-4 space-y-3">
            <div class="flex gap-2">
              <button
                @click="discountType = 'percentage'"
                class="flex-1 h-12 rounded-lg border-2 transition-all"
                :class="discountType === 'percentage' ? 'border-primary bg-primary/10' : 'border-gray-300 bg-white'"
              >
                <span class="text-sm font-semibold">%</span>
              </button>
              <button
                @click="discountType = 'fixed'"
                class="flex-1 h-12 rounded-lg border-2 transition-all"
                :class="discountType === 'fixed' ? 'border-primary bg-primary/10' : 'border-gray-300 bg-white'"
              >
                <span class="text-sm font-semibold">₱</span>
              </button>
            </div>
            <div class="flex gap-2">
              <input
                v-model.number="discountValue"
                type="number"
                :min="0"
                :max="discountType === 'percentage' ? 100 : subtotal"
                :placeholder="discountType === 'percentage' ? 'Enter percentage' : 'Enter amount'"
                class="flex-1 h-12 px-4 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <button
                @click="removeDiscount"
                class="h-12 px-4 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-colors"
              >
                Remove
              </button>
            </div>
          </div>

          <!-- PhilHealth Input -->
          <div v-if="showPhilHealthInput" class="pl-4 space-y-3">
            <input
              v-model="philHealthNumber"
              type="text"
              placeholder="Enter PhilHealth Number"
              class="w-full h-12 px-4 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            <div class="flex gap-2">
              <button
                @click="calculatePhilHealth"
                class="flex-1 h-12 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors"
              >
                Calculate Benefits
              </button>
              <button
                @click="removePhilHealth"
                class="h-12 px-4 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-colors"
              >
                Remove
              </button>
            </div>
            <p v-if="philHealthCoverage > 0" class="text-sm text-green-700">
              Coverage: ₱{{ formatCurrency(philHealthCoverage) }}
            </p>
          </div>

          <div class="flex justify-between pt-3 border-t border-gray-200">
            <span class="text-lg font-bold text-gray-900">Total</span>
            <span class="text-lg font-bold text-primary">₱{{ formatCurrency(total) }}</span>
          </div>
          <p v-if="total < subtotal" class="text-sm text-gray-600 mt-2">
            You save: ₱{{ formatCurrency(subtotal - total) }}
          </p>
        </div>
      </div>
    </div>

    <!-- Add Item Sheet (placeholder for Story 7.2) -->
    <AddItemSheet
      v-model:show="showAddItemSheet"
      @add-item="handleAddItem"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ArrowLeft, Plus, Trash2 } from 'lucide-vue-next';
import AddItemSheet from '#/components/billing/AddItemSheet.vue';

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

const loading = ref(true);
const patient = ref<Patient | null>(null);
const encounter = ref<Encounter | null>(null);
const invoiceDate = ref('');
const lineItems = ref<LineItem[]>([]);
const showAddItemSheet = ref(false);
const showDiscountInput = ref(false);
const discountType = ref<'percentage' | 'fixed'>('percentage');
const discountValue = ref(0);
const showPhilHealthInput = ref(false);
const philHealthNumber = ref('');
const philHealthCoverage = ref(0);

const subtotal = computed(() => {
  return lineItems.value.reduce((sum, item) => sum + (item.price * item.quantity), 0);
});

const discountAmount = computed(() => {
  if (discountValue.value === 0) return 0;

  if (discountType.value === 'percentage') {
    return (subtotal.value * discountValue.value) / 100;
  } else {
    return Math.min(discountValue.value, subtotal.value);
  }
});

const total = computed(() => {
  return Math.max(0, subtotal.value - discountAmount.value - philHealthCoverage.value);
});

async function loadData() {
  loading.value = true;
  try {
    const patientId = route.query.patientId as string;
    const encounterId = route.query.encounterId as string;

    if (!patientId) {
      router.push('/patients');
      return;
    }

    // TODO: Replace with actual API calls
    await new Promise(resolve => setTimeout(resolve, 500));

    patient.value = {
      _id: patientId,
      name: 'Maria Santos',
      patientId: 'PT-2024-001'
    };

    if (encounterId) {
      encounter.value = {
        _id: encounterId,
        type: 'Regular Checkup',
        date: '2025-11-25'
      };
    }

    // Set today's date
    invoiceDate.value = new Date().toISOString().split('T')[0];
  } catch (error) {
    console.error('Failed to load data:', error);
  } finally {
    loading.value = false;
  }
}

function handleAddItem(item: LineItem) {
  lineItems.value.push(item);
}

function removeLineItem(index: number) {
  lineItems.value.splice(index, 1);
}

function removeDiscount() {
  showDiscountInput.value = false;
  discountValue.value = 0;
}

async function calculatePhilHealth() {
  if (!philHealthNumber.value.trim()) return;

  // TODO: Replace with actual PhilHealth API integration
  // Mock calculation: 30% of subtotal after discount, max 2000
  const afterDiscount = subtotal.value - discountAmount.value;
  philHealthCoverage.value = Math.min(afterDiscount * 0.3, 2000);
}

function removePhilHealth() {
  showPhilHealthInput.value = false;
  philHealthNumber.value = '';
  philHealthCoverage.value = 0;
}

function formatCurrency(amount: number): string {
  return amount.toFixed(2);
}

function handleBack() {
  router.back();
}

function handleCancel() {
  router.back();
}

async function handleSave() {
  try {
    // TODO: Replace with actual API call
    console.log('Saving invoice:', {
      patientId: patient.value?._id,
      encounterId: encounter.value?._id,
      date: invoiceDate.value,
      lineItems: lineItems.value,
      total: total.value
    });

    router.push('/billing');
  } catch (error) {
    console.error('Failed to save invoice:', error);
  }
}

onMounted(() => {
  loadData();
});
</script>
