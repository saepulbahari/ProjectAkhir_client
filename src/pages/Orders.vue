<template>
  <div class="min-h-screen bg-base-100">
    <!-- Header -->
    <div class="bg-gradient-to-r from-primary/10 to-secondary/10 py-8">
      <div class="container mx-auto px-4">
        <h1 class="text-3xl font-bold text-center">Pesanan Saya</h1>
        <p class="text-center text-gray-600 mt-2">
          Pantau status pesanan Anda di sini
        </p>
      </div>
    </div>

    <div class="container mx-auto px-4 py-8">
      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center items-center min-h-96">
        <div class="loading loading-spinner loading-lg"></div>
      </div>

      <!-- Empty State -->
      <div v-else-if="orders.length === 0" class="text-center py-16">
        <div class="text-6xl mb-4">📦</div>
        <h3 class="text-xl font-semibold mb-2">Belum Ada Pesanan</h3>
        <p class="text-gray-600 mb-6">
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
          class="card bg-base-100 shadow-lg"
        >
          <div class="card-body">
            <!-- Order Header -->
            <div
              class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4"
            >
              <div>
                <h3 class="font-bold text-lg">
                  Pesanan #{{ order.order_number || order.id }}
                </h3>
                <p class="text-gray-600 text-sm">
                  {{ formatDate(order.created_at) }}
                </p>
              </div>
              <div class="flex flex-col sm:flex-row gap-2 mt-2 sm:mt-0">
                <div class="badge" :class="getStatusBadgeClass(order.status)">
                  {{ getStatusText(order.status) }}
                </div>
                <div class="badge badge-outline">
                  {{ getPaymentStatusText(order.payment_status) }}
                </div>
              </div>
            </div>

            <!-- Order Items -->
            <div class="grid gap-3 mb-4">
              <div
                v-for="item in order.items?.slice(0, 2)"
                :key="item.id"
                class="flex items-center gap-3 p-3 bg-base-200 rounded-lg"
              >
                <img
                  :src="getProductImage(item.product)"
                  :alt="item.product?.name"
                  class="w-12 h-12 object-cover rounded"
                />
                <div class="flex-1">
                  <h4 class="font-medium text-sm">{{ item.product?.name }}</h4>
                  <p class="text-xs text-gray-500">
                    {{ item.quantity }}x Rp {{ formatPrice(item.price) }}
                  </p>
                </div>
                <div class="text-right">
                  <p class="font-bold text-sm">
                    Rp {{ formatPrice(item.quantity * item.price) }}
                  </p>
                </div>
              </div>

              <!-- Show more items indicator -->
              <div
                v-if="order.items && order.items.length > 2"
                class="text-center"
              >
                <span class="text-sm text-gray-500">
                  +{{ order.items.length - 2 }} item lainnya
                </span>
              </div>
            </div>

            <!-- Order Summary -->
            <div class="bg-base-200 p-4 rounded-lg mb-4">
              <div class="flex justify-between items-center text-sm mb-2">
                <span>Subtotal</span>
                <span>Rp {{ formatPrice(order.subtotal) }}</span>
              </div>
              <div class="flex justify-between items-center text-sm mb-2">
                <span>Ongkos Kirim</span>
                <span>Rp {{ formatPrice(order.shipping_cost) }}</span>
              </div>
              <div
                v-if="order.tax"
                class="flex justify-between items-center text-sm mb-2"
              >
                <span>Pajak</span>
                <span>Rp {{ formatPrice(order.tax) }}</span>
              </div>
              <div class="divider my-2"></div>
              <div class="flex justify-between items-center font-bold">
                <span>Total</span>
                <span class="text-primary"
                  >Rp {{ formatPrice(order.total) }}</span
                >
              </div>
            </div>

            <!-- Shipping Info -->
            <div
              v-if="order.shipping_address"
              class="bg-base-200 p-4 rounded-lg mb-4"
            >
              <h5 class="font-semibold mb-2">Alamat Pengiriman</h5>
              <p class="text-sm">{{ order.shipping_address.name }}</p>
              <p class="text-sm">{{ order.shipping_address.phone }}</p>
              <p class="text-sm">{{ order.shipping_address.address }}</p>
              <p class="text-sm">
                {{ order.shipping_address.city }},
                {{ order.shipping_address.state }}
                {{ order.shipping_address.postal_code }}
              </p>
            </div>

            <!-- Action Buttons -->
            <div class="card-actions justify-end">
              <button
                @click="viewOrderDetail(order)"
                class="btn btn-sm btn-outline"
              >
                Lihat Detail
              </button>

              <button
                v-if="
                  order.status === 'pending' &&
                  order.payment_status === 'unpaid'
                "
                @click="payOrder(order)"
                class="btn btn-sm btn-primary"
              >
                Bayar Sekarang
              </button>

              <button
                v-if="order.status === 'shipped'"
                @click="confirmReceived(order)"
                class="btn btn-sm btn-success"
              >
                Terima Pesanan
              </button>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div v-if="pagination.last_page > 1" class="flex justify-center mt-8">
          <div class="btn-group">
            <button
              @click="loadOrders(pagination.current_page - 1)"
              :disabled="pagination.current_page === 1"
              class="btn btn-outline"
            >
              « Sebelumnya
            </button>

            <button
              v-for="page in visiblePages"
              :key="page"
              @click="loadOrders(page)"
              class="btn"
              :class="{ 'btn-active': page === pagination.current_page }"
            >
              {{ page }}
            </button>

            <button
              @click="loadOrders(pagination.current_page + 1)"
              :disabled="pagination.current_page === pagination.last_page"
              class="btn btn-outline"
            >
              Selanjutnya »
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Order Detail Modal -->
    <dialog ref="detailModal" class="modal">
      <div class="modal-box max-w-4xl">
        <div v-if="selectedOrder">
          <h3 class="font-bold text-lg mb-4">
            Detail Pesanan #{{ selectedOrder.order_number || selectedOrder.id }}
          </h3>

          <!-- Detailed view of selected order -->
          <div class="space-y-4">
            <!-- Order Status Timeline -->
            <div class="bg-base-200 p-4 rounded-lg">
              <h5 class="font-semibold mb-3">Status Pesanan</h5>
              <ul class="steps steps-vertical lg:steps-horizontal">
                <li
                  class="step"
                  :class="{
                    'step-primary': selectedOrder.status !== 'pending',
                  }"
                >
                  Pesanan Dibuat
                </li>
                <li
                  class="step"
                  :class="{
                    'step-primary': [
                      'confirmed',
                      'processed',
                      'shipped',
                      'delivered',
                    ].includes(selectedOrder.status),
                  }"
                >
                  Dikonfirmasi
                </li>
                <li
                  class="step"
                  :class="{
                    'step-primary': [
                      'processed',
                      'shipped',
                      'delivered',
                    ].includes(selectedOrder.status),
                  }"
                >
                  Diproses
                </li>
                <li
                  class="step"
                  :class="{
                    'step-primary': ['shipped', 'delivered'].includes(
                      selectedOrder.status
                    ),
                  }"
                >
                  Dikirim
                </li>
                <li
                  class="step"
                  :class="{
                    'step-primary': selectedOrder.status === 'delivered',
                  }"
                >
                  Diterima
                </li>
              </ul>
            </div>

            <!-- Detailed Items -->
            <div class="bg-base-200 p-4 rounded-lg">
              <h5 class="font-semibold mb-3">Item Pesanan</h5>
              <div class="space-y-3">
                <div
                  v-for="item in selectedOrder.items"
                  :key="item.id"
                  class="flex items-center gap-4 p-3 bg-base-100 rounded-lg"
                >
                  <img
                    :src="getProductImage(item.product)"
                    :alt="item.product?.name"
                    class="w-16 h-16 object-cover rounded"
                  />
                  <div class="flex-1">
                    <h4 class="font-medium">{{ item.product?.name }}</h4>
                    <p class="text-sm text-gray-600">
                      {{ item.product?.description }}
                    </p>
                    <p class="text-sm">
                      {{ item.quantity }}x Rp {{ formatPrice(item.price) }}
                    </p>
                  </div>
                  <div class="text-right">
                    <p class="font-bold">
                      Rp {{ formatPrice(item.quantity * item.price) }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-action">
          <button @click="closeDetailModal" class="btn">Tutup</button>
        </div>
      </div>
    </dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth.js";
import { useOrdersStore } from "../stores/orders.js";
import { useToast } from "vue-toastification";

// Setup
const router = useRouter();
const authStore = useAuthStore();
const ordersStore = useOrdersStore();
const toast = useToast();

// Reactive state
const loading = ref(false);
const detailModal = ref(null);
const selectedOrder = ref(null);

// Computed
const orders = computed(() => ordersStore.orders);
const pagination = computed(() => ordersStore.pagination);

const visiblePages = computed(() => {
  const pages = [];
  const maxVisible = 5;
  const half = Math.floor(maxVisible / 2);

  let start = Math.max(1, pagination.value.current_page - half);
  let end = Math.min(pagination.value.last_page, start + maxVisible - 1);

  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  return pages;
});

// Methods
const formatPrice = (price) => {
  return new Intl.NumberFormat("id-ID").format(parseFloat(price) || 0);
};

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString("id-ID", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getProductImage = (product) => {
  if (!product)
    return "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop&q=80";

  if (product.image_path) {
    if (product.image_path.startsWith("http")) {
      return product.image_path;
    }
    return `http://localhost:8000/storage/${product.image_path}`;
  }
  return "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop&q=80";
};

const getStatusBadgeClass = (status) => {
  const statusClasses = {
    pending: "badge-warning",
    confirmed: "badge-info",
    processed: "badge-info",
    shipped: "badge-primary",
    delivered: "badge-success",
    cancelled: "badge-error",
  };
  return statusClasses[status] || "badge-neutral";
};

const getStatusText = (status) => {
  const statusTexts = {
    pending: "Menunggu Konfirmasi",
    confirmed: "Dikonfirmasi",
    processed: "Diproses",
    shipped: "Dikirim",
    delivered: "Diterima",
    cancelled: "Dibatalkan",
  };
  return statusTexts[status] || status;
};

const getPaymentStatusText = (paymentStatus) => {
  const paymentTexts = {
    unpaid: "Belum Bayar",
    paid: "Sudah Bayar",
    failed: "Gagal",
    refunded: "Dikembalikan",
  };
  return paymentTexts[paymentStatus] || paymentStatus;
};

const loadOrders = async (page = 1) => {
  loading.value = true;
  try {
    await ordersStore.fetchOrders({ page });
  } catch (error) {
    toast.error("Gagal memuat pesanan");
  } finally {
    loading.value = false;
  }
};

const viewOrderDetail = (order) => {
  selectedOrder.value = order;
  detailModal.value.showModal();
};

const closeDetailModal = () => {
  detailModal.value.close();
  selectedOrder.value = null;
};

const payOrder = (order) => {
  // Implement payment logic
  toast.info("Fitur pembayaran akan segera hadir");
};

const confirmReceived = async (order) => {
  try {
    await ordersStore.updateOrderStatus(order.id, "delivered");
    await loadOrders(pagination.value.current_page);
  } catch (error) {
    toast.error("Gagal mengkonfirmasi penerimaan pesanan");
  }
};

// Lifecycle
onMounted(async () => {
  if (!authStore.isAuthenticated) {
    router.push("/login");
    return;
  }

  await loadOrders();
});
</script>

<style scoped>
.card:hover {
  transform: translateY(-2px);
  transition: transform 0.3s ease;
}
</style>
