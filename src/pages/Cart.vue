<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <LoadingOverlay v-if="loading" />

      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Keranjang Belanja</h1>
        <p class="text-gray-600 mt-2">Kelola item dalam keranjang Anda</p>
      </div>

      <!-- Cart Items -->
      <div v-if="cartItems.length > 0" class="bg-white rounded-lg shadow-md">
        <div class="p-6">
          <h2 class="text-xl font-semibold text-gray-900 mb-6">
            Item dalam Keranjang ({{ cartItems.length }})
          </h2>

          <div class="space-y-4">
            <div
              v-for="item in cartItems"
              :key="item.id"
              class="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg"
            >
              <!-- Product Image -->
              <div class="flex-shrink-0">
                <img
                  :src="item.product?.image_url || '/placeholder.svg'"
                  :alt="item.product?.name || 'Product'"
                  class="w-16 h-16 object-cover rounded-md"
                />
              </div>

              <!-- Product Info -->
              <div class="flex-1">
                <h3 class="text-lg font-medium text-gray-900">
                  {{ item.product?.name || "Unknown Product" }}
                </h3>
                <p class="text-gray-600">
                  {{ item.product?.description || "No description" }}
                </p>
                <p class="text-lg font-semibold text-blue-600 mt-1">
                  Rp {{ formatPrice(item.product?.price || 0) }}
                </p>
              </div>

              <!-- Quantity Controls -->
              <div class="flex items-center space-x-3">
                <button
                  @click="updateQuantity(item.id, item.quantity - 1)"
                  :disabled="item.quantity <= 1"
                  class="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  <MinusIcon class="w-4 h-4" />
                </button>

                <span class="w-12 text-center font-medium">{{
                  item.quantity
                }}</span>

                <button
                  @click="updateQuantity(item.id, item.quantity + 1)"
                  class="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                >
                  <PlusIcon class="w-4 h-4" />
                </button>
              </div>

              <!-- Subtotal -->
              <div class="text-right">
                <p class="text-lg font-semibold text-gray-900">
                  Rp
                  {{ formatPrice((item.product?.price || 0) * item.quantity) }}
                </p>
                <button
                  @click="removeItem(item.id)"
                  class="text-red-600 hover:text-red-800 text-sm mt-1"
                >
                  <TrashIcon class="w-4 h-4 inline mr-1" />
                  Hapus
                </button>
              </div>
            </div>
          </div>

          <!-- Cart Summary -->
          <div class="mt-8 pt-6 border-t border-gray-200">
            <div class="flex justify-between items-center mb-4">
              <span class="text-lg font-medium text-gray-900">Total:</span>
              <span class="text-2xl font-bold text-gray-900">
                Rp {{ formatPrice(cartTotal) }}
              </span>
            </div>

            <div class="flex space-x-4">
              <router-link
                to="/"
                class="flex-1 bg-gray-600 text-white text-center py-3 px-4 rounded-md hover:bg-gray-700 transition-colors"
              >
                Lanjut Belanja
              </router-link>
              <router-link
                to="/checkout"
                class="flex-1 bg-blue-600 text-white text-center py-3 px-4 rounded-md hover:bg-blue-700 transition-colors"
              >
                Checkout
              </router-link>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty Cart -->
      <div v-else class="text-center py-16">
        <ShoppingCartIcon class="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h2 class="text-2xl font-semibold text-gray-900 mb-2">
          Keranjang Kosong
        </h2>
        <p class="text-gray-600 mb-8">
          Belum ada item yang ditambahkan ke keranjang
        </p>
        <router-link
          to="/"
          class="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors inline-block"
        >
          Mulai Belanja
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useCartStore } from "../stores/cart.js";
import { useToast } from "vue-toastification";
import {
  ShoppingCartIcon,
  PlusIcon,
  MinusIcon,
  TrashIcon,
} from "@heroicons/vue/24/outline";
import LoadingOverlay from "../components/LoadingOverlay.vue";

const cartStore = useCartStore();
const toast = useToast();

const loading = ref(false);

const cartItems = computed(() => cartStore.items || []);
const cartTotal = computed(() => cartStore.total || 0);

async function updateQuantity(itemId, newQuantity) {
  if (newQuantity < 1) return;

  try {
    await cartStore.updateQuantity(itemId, newQuantity);
    toast.success("Jumlah item diperbarui");
  } catch (error) {
    console.error("Error updating quantity:", error);
    toast.error("Gagal memperbarui jumlah item");
  }
}

async function removeItem(itemId) {
  try {
    await cartStore.removeItem(itemId);
    toast.success("Item dihapus dari keranjang");
  } catch (error) {
    console.error("Error removing item:", error);
    toast.error("Gagal menghapus item");
  }
}

function formatPrice(price) {
  return new Intl.NumberFormat("id-ID").format(price);
}

onMounted(() => {
  cartStore.loadCart();
});
</script>
