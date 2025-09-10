<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <div class="bg-white shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center py-6">
          <h1 class="text-3xl font-bold text-gray-900">Pesanan Saya</h1>
          <button @click="$router.go(-1)" class="btn btn-outline btn-sm">
            ← Kembali
          </button>
        </div>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center items-center py-20">
        <span class="loading loading-spinner loading-lg"></span>
      </div>

      <!-- No Orders -->
      <div v-else-if="orders.length === 0" class="text-center py-20">
        <div class="text-gray-400 mb-4">
          <svg
            class="w-16 h-16 mx-auto"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
            ></path>
          </svg>
        </div>
        <h3 class="text-xl font-medium text-gray-900 mb-2">
          Belum Ada Pesanan
        </h3>
        <p class="text-gray-500 mb-8">
          Anda belum memiliki pesanan. Mulai berbelanja sekarang!
        </p>
        <router-link to="/" class="btn btn-primary">
          Mulai Berbelanja
        </router-link>
      </div>

      <!-- Orders List -->
      <div v-else class="space-y-6">
        <div
          v-for="order in orders"
          :key="order.id"
          class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
        >
          <!-- Order Header -->
          <div class="bg-gray-50 px-6 py-4 border-b border-gray-200">
            <div class="flex justify-between items-start">
              <div>
                <h3 class="text-lg font-semibold text-gray-900">
                  Order #{{ order.id }}
                </h3>
                <p class="text-sm text-gray-500">
                  {{ formatDate(order.created_at) }}
                </p>
              </div>
              <div class="text-right">
                <span
                  :class="getStatusClass(order.status)"
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                >
                  {{ getStatusText(order.status) }}
                </span>
                <p class="text-lg font-bold text-gray-900 mt-1">
                  Rp {{ formatPrice(order.total) }}
                </p>
              </div>
            </div>
          </div>

          <!-- Order Items -->
          <div class="px-6 py-4">
            <div class="space-y-4">
              <div
                v-for="item in order.items"
                :key="item.id"
                class="flex items-center space-x-4"
              >
                <img
                  :src="item.product.image || '/placeholder-product.jpg'"
                  :alt="item.product.name"
                  class="w-16 h-16 object-cover rounded-lg"
                  @error="handleImageError"
                />
                <div class="flex-1">
                  <h4 class="font-medium text-gray-900">
                    {{ item.product.name }}
                  </h4>
                  <p class="text-sm text-gray-500">
                    {{ item.quantity }} x Rp {{ formatPrice(item.price) }}
                  </p>
                </div>
                <div class="text-right">
                  <p class="font-medium text-gray-900">
                    Rp {{ formatPrice(item.subtotal) }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Order Details -->
          <div class="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h5 class="font-medium text-gray-900 mb-2">
                  Alamat Pengiriman:
                </h5>
                <p class="text-sm text-gray-600">
                  {{ order.shipping_address?.name || "N/A" }}<br />
                  {{ order.shipping_address?.address || "N/A" }}<br />
                  {{ order.shipping_address?.city || "N/A" }},
                  {{ order.shipping_address?.postal_code || "N/A" }}<br />
                  {{ order.shipping_address?.phone || "N/A" }}
                </p>
              </div>
              <div>
                <h5 class="font-medium text-gray-900 mb-2">
                  Ringkasan Pembayaran:
                </h5>
                <div class="text-sm space-y-1">
                  <div class="flex justify-between">
                    <span>Subtotal:</span>
                    <span>Rp {{ formatPrice(order.subtotal) }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span>Ongkos Kirim:</span>
                    <span>Rp {{ formatPrice(order.shipping_cost) }}</span>
                  </div>
                  <div class="flex justify-between font-medium border-t pt-1">
                    <span>Total:</span>
                    <span>Rp {{ formatPrice(order.total) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Order Actions -->
          <div class="px-6 py-4 border-t border-gray-200">
            <div class="flex justify-between items-center">
              <div>
                <p class="text-sm text-gray-500">
                  Status: {{ getStatusText(order.status) }}
                </p>
              </div>
              <div class="space-x-2">
                <button
                  v-if="order.status === 'pending'"
                  @click="cancelOrder(order.id)"
                  class="btn btn-outline btn-error btn-sm"
                >
                  Batalkan Pesanan
                </button>
                <button
                  @click="viewOrderDetails(order)"
                  class="btn btn-outline btn-sm"
                >
                  Detail Pesanan
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Order Detail Modal -->
    <dialog ref="orderDetailModal" class="modal">
      <div class="modal-box w-11/12 max-w-4xl">
        <form method="dialog">
          <button
            class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
          >
            ✕
          </button>
        </form>

        <h3 class="font-bold text-lg mb-4">
          Detail Pesanan #{{ selectedOrder?.id }}
        </h3>

        <div v-if="selectedOrder" class="space-y-6">
          <!-- Order Info -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 class="font-semibold mb-2">Informasi Pesanan</h4>
              <div class="space-y-2 text-sm">
                <div><strong>Order ID:</strong> {{ selectedOrder.id }}</div>
                <div>
                  <strong>Tanggal:</strong>
                  {{ formatDate(selectedOrder.created_at) }}
                </div>
                <div>
                  <strong>Status:</strong>
                  <span
                    :class="getStatusClass(selectedOrder.status)"
                    class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ml-2"
                  >
                    {{ getStatusText(selectedOrder.status) }}
                  </span>
                </div>
              </div>
            </div>
            <div>
              <h4 class="font-semibold mb-2">Alamat Pengiriman</h4>
              <div class="text-sm">
                <p>{{ selectedOrder.shipping_address?.name || "N/A" }}</p>
                <p>{{ selectedOrder.shipping_address?.address || "N/A" }}</p>
                <p>
                  {{ selectedOrder.shipping_address?.city || "N/A" }},
                  {{ selectedOrder.shipping_address?.postal_code || "N/A" }}
                </p>
                <p>{{ selectedOrder.shipping_address?.phone || "N/A" }}</p>
              </div>
            </div>
          </div>

          <!-- Items -->
          <div>
            <h4 class="font-semibold mb-4">Item yang Dipesan</h4>
            <div class="overflow-x-auto">
              <table class="table w-full">
                <thead>
                  <tr>
                    <th>Produk</th>
                    <th>Harga</th>
                    <th>Jumlah</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in selectedOrder.items" :key="item.id">
                    <td>
                      <div class="flex items-center space-x-3">
                        <img
                          :src="
                            item.product.image || '/placeholder-product.jpg'
                          "
                          :alt="item.product.name"
                          class="w-12 h-12 object-cover rounded"
                          @error="handleImageError"
                        />
                        <div>
                          <div class="font-medium">{{ item.product.name }}</div>
                        </div>
                      </div>
                    </td>
                    <td>Rp {{ formatPrice(item.price) }}</td>
                    <td>{{ item.quantity }}</td>
                    <td>Rp {{ formatPrice(item.subtotal) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Total -->
          <div class="border-t pt-4">
            <div class="flex justify-end">
              <div class="space-y-2 text-right">
                <div class="flex justify-between space-x-8">
                  <span>Subtotal:</span>
                  <span>Rp {{ formatPrice(selectedOrder.subtotal) }}</span>
                </div>
                <div class="flex justify-between space-x-8">
                  <span>Ongkos Kirim:</span>
                  <span>Rp {{ formatPrice(selectedOrder.shipping_cost) }}</span>
                </div>
                <div
                  class="flex justify-between space-x-8 font-bold text-lg border-t pt-2"
                >
                  <span>Total:</span>
                  <span>Rp {{ formatPrice(selectedOrder.total) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth.js";
import axios from "../axios.js";

const router = useRouter();
const authStore = useAuthStore();
const loading = ref(true);
const orders = ref([]);
const selectedOrder = ref(null);
const orderDetailModal = ref(null);

// Load orders on component mount
onMounted(async () => {
  // Use authStore instead of useAuth composable
  await loadOrders();
});

const loadOrders = async () => {
  try {
    loading.value = true;

    // Check if user is authenticated
    if (!authStore.isAuthenticated) {
      console.log("❌ User not authenticated");
      orders.value = [];
      return;
    }

    // Try to fetch from backend API first
    try {
      const response = await axios.get("/api/orders/user");

      if (response && response.data && response.data.success) {
        orders.value = response.data.data;
        console.log("✅ Orders loaded from API:", orders.value.length);
        // Save to localStorage for offline access
        localStorage.setItem("user_orders", JSON.stringify(orders.value));
      } else {
        throw new Error("Invalid API response format");
      }
    } catch (apiError) {
      console.log("ℹ️ Backend API not available, trying localStorage");

      // Fallback to localStorage
      const storedOrders = localStorage.getItem("user_orders");
      if (storedOrders) {
        orders.value = JSON.parse(storedOrders);
        console.log("📦 Loaded orders from localStorage:", orders.value.length);
      } else {
        orders.value = [];
        console.log("ℹ️ No orders found in localStorage");
      }
    }
  } catch (error) {
    console.error("❌ Error loading orders:", error);
    orders.value = [];
  } finally {
    loading.value = false;
  }
};

const formatPrice = (price) => {
  return new Intl.NumberFormat("id-ID").format(price);
};

const formatDate = (date) => {
  return new Date(date).toLocaleDateString("id-ID", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatusClass = (status) => {
  const statusClasses = {
    pending: "bg-yellow-100 text-yellow-800",
    processing: "bg-blue-100 text-blue-800",
    shipped: "bg-purple-100 text-purple-800",
    delivered: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-800",
  };
  return statusClasses[status] || "bg-gray-100 text-gray-800";
};

const getStatusText = (status) => {
  const statusTexts = {
    pending: "Menunggu",
    processing: "Diproses",
    shipped: "Dikirim",
    delivered: "Diterima",
    cancelled: "Dibatalkan",
  };
  return statusTexts[status] || "Unknown";
};

const viewOrderDetails = (order) => {
  selectedOrder.value = order;
  orderDetailModal.value.showModal();
};

const cancelOrder = async (orderId) => {
  if (!confirm("Apakah Anda yakin ingin membatalkan pesanan ini?")) {
    return;
  }

  try {
    // Try to update via API
    try {
      const response = await axios.patch(`/api/orders/${orderId}`, {
        status: "cancelled",
      });

      if (response && response.data && response.data.success) {
        console.log("✅ Order cancelled via API");
      } else {
        throw new Error("API request failed");
      }
    } catch (apiError) {
      console.log("ℹ️ API not available, updating locally");
    }

    // Update local data
    const orderIndex = orders.value.findIndex((order) => order.id === orderId);
    if (orderIndex > -1) {
      orders.value[orderIndex].status = "cancelled";
      // Save to localStorage
      localStorage.setItem("user_orders", JSON.stringify(orders.value));
    }

    // Show success message
    showToast("Pesanan berhasil dibatalkan", "success");
  } catch (error) {
    console.error("❌ Error cancelling order:", error);
    showToast("Gagal membatalkan pesanan", "error");
  }
};

const handleImageError = (event) => {
  event.target.src = "/placeholder-product.jpg";
};

const showToast = (message, type = "info") => {
  // Simple toast implementation - you can integrate with your existing toast system
  alert(message);
};
</script>

<style scoped>
/* Add any additional styling here */
</style>
