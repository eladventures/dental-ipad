<template>
  <div class="product-detail-page bg-gray-50 min-h-screen">
    <!-- Header -->
    <div class="page-header bg-white border-b border-gray-200 p-6">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-4">
          <button @click="handleBack" class="back-button p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft :size="24" class="text-gray-700" />
          </button>
          <div>
            <h1 class="text-2xl font-bold text-gray-900">Product Details</h1>
          </div>
        </div>
        <button
          @click="showAdjustmentSheet = true"
          class="h-15 px-6 bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold transition-colors"
        >
          Adjust Stock
        </button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-12">
      <p class="text-gray-500">Loading...</p>
    </div>

    <!-- Product Details -->
    <div v-else-if="product" class="product-content p-6 max-w-4xl mx-auto space-y-6">
      <!-- Basic Info Card -->
      <div class="bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
        <div class="space-y-3">
          <div>
            <label class="text-sm font-semibold text-gray-700">Product Name</label>
            <p class="text-gray-900 mt-1">{{ product.name }}</p>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-semibold text-gray-700">SKU</label>
              <p class="text-gray-900 mt-1">{{ product.sku }}</p>
            </div>
            <div>
              <label class="text-sm font-semibold text-gray-700">Unit</label>
              <p class="text-gray-900 mt-1">{{ product.unit }}</p>
            </div>
          </div>
          <div>
            <label class="text-sm font-semibold text-gray-700">Description</label>
            <p class="text-gray-600 mt-1">{{ product.description }}</p>
          </div>
        </div>
      </div>

      <!-- Pricing Card -->
      <div class="bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Pricing</h2>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-sm font-semibold text-gray-700">Unit Price</label>
            <p class="text-2xl font-bold text-primary mt-1">₱{{ formatCurrency(product.price) }}</p>
          </div>
          <div>
            <label class="text-sm font-semibold text-gray-700">Cost</label>
            <p class="text-gray-900 mt-1">₱{{ formatCurrency(product.cost) }}</p>
          </div>
        </div>
      </div>

      <!-- Stock Levels Card -->
      <div class="bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Stock Levels</h2>
        <div class="space-y-4">
          <div
            v-for="warehouse in product.warehouses"
            :key="warehouse.id"
            class="p-4 bg-gray-50 rounded-lg"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="font-semibold text-gray-900">{{ warehouse.name }}</p>
                <p class="text-sm text-gray-600 mt-1">{{ warehouse.location }}</p>
              </div>
              <div class="text-right">
                <p
                  class="text-2xl font-bold"
                  :class="warehouse.quantity < 10 ? 'text-red-500' : 'text-green-600'"
                >
                  {{ warehouse.quantity }}
                </p>
                <p class="text-sm text-gray-600">{{ product.unit }}</p>
              </div>
            </div>
          </div>
          <div class="pt-4 border-t border-gray-200">
            <div class="flex justify-between items-center">
              <span class="font-semibold text-gray-900">Total Stock</span>
              <span class="text-2xl font-bold text-primary">{{ totalStock }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Supplier Info Card -->
      <div class="bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Supplier Information</h2>
        <div class="space-y-3">
          <div>
            <label class="text-sm font-semibold text-gray-700">Supplier Name</label>
            <p class="text-gray-900 mt-1">{{ product.supplier.name }}</p>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-semibold text-gray-700">Contact</label>
              <p class="text-gray-900 mt-1">{{ product.supplier.contact }}</p>
            </div>
            <div>
              <label class="text-sm font-semibold text-gray-700">Lead Time</label>
              <p class="text-gray-900 mt-1">{{ product.supplier.leadTime }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Batch Info Card -->
      <div class="bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Batch Information</h2>
        <div class="space-y-3">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-semibold text-gray-700">Batch Number</label>
              <p class="text-gray-900 mt-1">{{ product.batchNumber }}</p>
            </div>
            <div>
              <label class="text-sm font-semibold text-gray-700">Expiry Date</label>
              <p
                class="mt-1"
                :class="isExpiringSoon(product.expiryDate) ? 'text-red-600 font-semibold' : 'text-gray-900'"
              >
                {{ formatDate(product.expiryDate) }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Stock Adjustment Sheet -->
    <StockAdjustmentSheet
      v-if="product"
      v-model:show="showAdjustmentSheet"
      :product="product"
      @adjustment-saved="handleAdjustmentSaved"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ArrowLeft } from 'lucide-vue-next';
import StockAdjustmentSheet from '#/components/inventory/StockAdjustmentSheet.vue';

const router = useRouter();
const route = useRoute();

interface Warehouse {
  id: string;
  name: string;
  location: string;
  quantity: number;
}

interface Product {
  id: string;
  name: string;
  sku: string;
  unit: string;
  description: string;
  price: number;
  cost: number;
  warehouses: Warehouse[];
  supplier: {
    name: string;
    contact: string;
    leadTime: string;
  };
  batchNumber: string;
  expiryDate: string;
}

const loading = ref(true);
const product = ref<Product | null>(null);
const showAdjustmentSheet = ref(false);

const totalStock = computed(() => {
  if (!product.value) return 0;
  return product.value.warehouses.reduce((sum, w) => sum + w.quantity, 0);
});

async function loadProduct() {
  loading.value = true;
  try {
    const productId = route.params.id as string;

    // TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 500));

    // Mock data
    product.value = {
      id: productId,
      name: 'Amoxicillin 500mg',
      sku: 'MED-001',
      unit: 'Box',
      description: 'Antibiotic medication for bacterial infections. 100 capsules per box.',
      price: 15.50,
      cost: 8.75,
      warehouses: [
        { id: '1', name: 'Main Pharmacy', location: 'Ground Floor', quantity: 85 },
        { id: '2', name: 'Emergency Stock', location: 'ER Storage', quantity: 35 }
      ],
      supplier: {
        name: 'PharmaCare Suppliers Inc.',
        contact: '+63 917 123 4567',
        leadTime: '3-5 business days'
      },
      batchNumber: 'AMX-2025-001',
      expiryDate: '2026-12-31'
    };
  } catch (error) {
    console.error('Failed to load product:', error);
  } finally {
    loading.value = false;
  }
}

function formatCurrency(amount: number): string {
  return amount.toFixed(2);
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function isExpiringSoon(dateStr: string): boolean {
  const expiryDate = new Date(dateStr);
  const threeMonthsFromNow = new Date();
  threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);
  return expiryDate <= threeMonthsFromNow;
}

function handleAdjustmentSaved() {
  // Reload product data
  loadProduct();
}

function handleBack() {
  router.back();
}

onMounted(() => {
  loadProduct();
});
</script>
