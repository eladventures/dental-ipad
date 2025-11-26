<template>
  <div class="products-page bg-gray-50 min-h-screen">
    <!-- Header -->
    <div class="page-header bg-white border-b border-gray-200 p-6">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-4">
          <button @click="handleBack" class="back-button p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft :size="24" class="text-gray-700" />
          </button>
          <div>
            <h1 class="text-2xl font-bold text-gray-900">Products & Medicines</h1>
            <p class="text-sm text-gray-600 mt-1">Search inventory items</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Search Section -->
    <div class="search-section p-6">
      <div class="bg-white rounded-lg shadow p-4">
        <div class="relative">
          <Search class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" :size="20" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search by name or SKU..."
            class="w-full h-touch-md pl-12 pr-4 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
            @input="handleSearch"
          />
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-12">
      <p class="text-gray-500">Searching...</p>
    </div>

    <!-- Results -->
    <div v-else class="products-list p-6 pt-0">
      <div v-if="products.length > 0" class="space-y-3">
        <div
          v-for="product in products"
          :key="product.id"
          @click="handleProductClick(product.id)"
          class="bg-white rounded-lg shadow p-4 cursor-pointer hover:bg-gray-50 transition-colors"
        >
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <h3 class="font-semibold text-gray-900">{{ product.name }}</h3>
              <p class="text-sm text-gray-600 mt-1">SKU: {{ product.sku }}</p>
              <div class="flex items-center gap-4 mt-2">
                <span class="text-sm font-semibold text-primary">₱{{ formatCurrency(product.price) }}</span>
                <span
                  class="text-sm px-2 py-1 rounded"
                  :class="getStockClass(product.stock)"
                >
                  {{ product.stock }} in stock
                </span>
              </div>
            </div>
            <ChevronRight :size="20" class="text-gray-400 flex-shrink-0 mt-1" />
          </div>
        </div>
      </div>

      <div v-else-if="searchQuery && !loading" class="text-center py-12">
        <Package :size="48" class="mx-auto text-gray-400 mb-4" />
        <p class="text-gray-500">No products found</p>
        <p class="text-sm text-gray-400 mt-2">Try a different search term</p>
      </div>

      <div v-else class="text-center py-12">
        <Package :size="48" class="mx-auto text-gray-400 mb-4" />
        <p class="text-gray-500">Search for products or medicines</p>
        <p class="text-sm text-gray-400 mt-2">Enter a product name or SKU to begin</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowLeft, Search, Package, ChevronRight } from 'lucide-vue-next';

const router = useRouter();

interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
}

const searchQuery = ref('');
const loading = ref(false);
const products = ref<Product[]>([]);

async function handleSearch() {
  if (!searchQuery.value.trim()) {
    products.value = [];
    return;
  }

  loading.value = true;
  try {
    // TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 500));

    // Mock data
    products.value = [
      {
        id: '1',
        name: 'Amoxicillin 500mg',
        sku: 'MED-001',
        price: 15.50,
        stock: 120
      },
      {
        id: '2',
        name: 'Dental Composite Resin A2',
        sku: 'DEN-045',
        price: 450.00,
        stock: 8
      },
      {
        id: '3',
        name: 'Local Anesthetic 2% Lidocaine',
        sku: 'MED-089',
        price: 85.00,
        stock: 3
      },
      {
        id: '4',
        name: 'Gauze Pads 4x4 (Box of 100)',
        sku: 'SUP-023',
        price: 120.00,
        stock: 45
      }
    ].filter(p =>
      p.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.value.toLowerCase())
    );
  } catch (error) {
    console.error('Failed to search products:', error);
  } finally {
    loading.value = false;
  }
}

function getStockClass(stock: number): string {
  if (stock === 0) return 'bg-red-100 text-red-700';
  if (stock < 10) return 'bg-yellow-100 text-yellow-700';
  return 'bg-green-100 text-green-700';
}

function formatCurrency(amount: number): string {
  return amount.toFixed(2);
}

function handleProductClick(productId: string) {
  router.push(`/inventory/products/${productId}`);
}

function handleBack() {
  router.back();
}
</script>
