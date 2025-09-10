<template>
  <div class="min-h-screen bg-base-100">
    <!-- Navigation Header -->
    <header class="navbar bg-base-100 shadow-lg px-4 lg:px-8">
      <div class="navbar-start">
        <router-link to="/" class="btn btn-ghost text-xl font-bold text-primary"
          >E-Shopiah</router-link
        >
      </div>
      <div class="navbar-center">
        <h1 class="text-xl font-semibold">Checkout</h1>
      </div>
      <div class="navbar-end">
        <router-link to="/cart" class="btn btn-outline btn-sm">
          Kembali ke Keranjang
        </router-link>
      </div>
    </header>

    <div class="container mx-auto px-4 py-8">
      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center items-center min-h-96">
        <div class="loading loading-spinner loading-lg"></div>
      </div>

      <!-- Checkout Form -->
      <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Shipping Information -->
        <div class="lg:col-span-2">
          <div class="card bg-base-100 shadow-xl mb-6">
            <div class="card-body">
              <h2 class="card-title mb-4">Informasi Pengiriman</h2>

              <form @submit.prevent="processOrder" class="space-y-4">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div class="form-control">
                    <label class="label">
                      <span class="label-text">Nama Lengkap *</span>
                    </label>
                    <input
                      type="text"
                      v-model="shippingInfo.name"
                      class="input input-bordered"
                      :class="{ 'input-error': errors.name }"
                      required
                    />
                    <label v-if="errors.name" class="label">
                      <span class="label-text-alt text-error">{{
                        errors.name
                      }}</span>
                    </label>
                  </div>

                  <div class="form-control">
                    <label class="label">
                      <span class="label-text">Nomor Telepon *</span>
                    </label>
                    <input
                      type="tel"
                      v-model="shippingInfo.phone"
                      class="input input-bordered"
                      :class="{ 'input-error': errors.phone }"
                      required
                    />
                    <label v-if="errors.phone" class="label">
                      <span class="label-text-alt text-error">{{
                        errors.phone
                      }}</span>
                    </label>
                  </div>
                </div>

                <div class="form-control">
                  <label class="label">
                    <span class="label-text">Alamat Lengkap *</span>
                  </label>
                  <textarea
                    v-model="shippingInfo.address"
                    class="textarea textarea-bordered"
                    :class="{ 'textarea-error': errors.address }"
                    rows="3"
                    required
                  ></textarea>
                  <label v-if="errors.address" class="label">
                    <span class="label-text-alt text-error">{{
                      errors.address
                    }}</span>
                  </label>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div class="form-control">
                    <label class="label">
                      <span class="label-text">Kota *</span>
                    </label>
                    <input
                      type="text"
                      v-model="shippingInfo.city"
                      class="input input-bordered"
                      :class="{ 'input-error': errors.city }"
                      required
                    />
                    <label v-if="errors.city" class="label">
                      <span class="label-text-alt text-error">{{
                        errors.city
                      }}</span>
                    </label>
                  </div>

                  <div class="form-control">
                    <label class="label">
                      <span class="label-text">Provinsi *</span>
                    </label>
                    <input
                      type="text"
                      v-model="shippingInfo.province"
                      class="input input-bordered"
                      :class="{ 'input-error': errors.province }"
                      required
                    />
                    <label v-if="errors.province" class="label">
                      <span class="label-text-alt text-error">{{
                        errors.province
                      }}</span>
                    </label>
                  </div>

                  <div class="form-control">
                    <label class="label">
                      <span class="label-text">Kode Pos *</span>
                    </label>
                    <input
                      type="text"
                      v-model="shippingInfo.postal_code"
                      class="input input-bordered"
                      :class="{ 'input-error': errors.postal_code }"
                      required
                    />
                    <label v-if="errors.postal_code" class="label">
                      <span class="label-text-alt text-error">{{
                        errors.postal_code
                      }}</span>
                    </label>
                  </div>
                </div>
              </form>
            </div>
          </div>

          <!-- Payment Method -->
          <div class="card bg-base-100 shadow-xl">
            <div class="card-body">
              <h2 class="card-title mb-4">Metode Pembayaran</h2>

              <div class="space-y-3">
                <label class="label cursor-pointer">
                  <span class="label-text">Transfer Bank</span>
                  <input
                    type="radio"
                    name="payment"
                    value="bank_transfer"
                    v-model="paymentMethod"
                    class="radio radio-primary"
                  />
                </label>

                <label class="label cursor-pointer">
                  <span class="label-text">Cash on Delivery (COD)</span>
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    v-model="paymentMethod"
                    class="radio radio-primary"
                  />
                </label>

                <label class="label cursor-pointer">
                  <span class="label-text">E-Wallet</span>
                  <input
                    type="radio"
                    name="payment"
                    value="ewallet"
                    v-model="paymentMethod"
                    class="radio radio-primary"
                  />
                </label>
              </div>

              <!-- Order Notes -->
              <div class="form-control mt-6">
                <label class="label">
                  <span class="label-text">Catatan Pesanan (Optional)</span>
                </label>
                <textarea
                  v-model="orderNotes"
                  class="textarea textarea-bordered"
                  rows="3"
                  placeholder="Catatan khusus untuk pesanan Anda..."
                ></textarea>
              </div>
            </div>
          </div>
        </div>

        <!-- Order Summary -->
        <div class="lg:col-span-1">
          <div class="card bg-base-100 shadow-xl sticky top-4">
            <div class="card-body">
              <h2 class="card-title mb-4">Ringkasan Pesanan</h2>

              <!-- Order Items -->
              <div class="space-y-4 mb-6">
                <div
                  v-for="item in checkoutData.items"
                  :key="item.product_id"
                  class="flex items-center gap-3 p-3 bg-base-200 rounded-lg"
                >
                  <img
                    :src="getProductImage(item)"
                    :alt="item.name"
                    class="w-12 h-12 object-cover rounded"
                  />
                  <div class="flex-1">
                    <h4 class="font-medium text-sm">{{ item.name }}</h4>
                    <p class="text-xs text-gray-500">
                      {{ item.quantity }}x Rp {{ formatPrice(item.price) }}
                    </p>
                  </div>
                  <div class="text-right">
                    <p class="font-bold text-sm">
                      Rp {{ formatPrice(item.price * item.quantity) }}
                    </p>
                  </div>
                </div>
              </div>

              <!-- Price Breakdown -->
              <div class="space-y-2 text-sm">
                <div class="flex justify-between">
                  <span>Subtotal</span>
                  <span>Rp {{ formatPrice(checkoutData.subtotal) }}</span>
                </div>
                <div class="flex justify-between">
                  <span>Ongkos Kirim</span>
                  <span>Rp {{ formatPrice(checkoutData.shipping_cost) }}</span>
                </div>
                <div class="flex justify-between">
                  <span>Pajak (10%)</span>
                  <span>Rp {{ formatPrice(checkoutData.subtotal * 0.1) }}</span>
                </div>
                <div class="divider my-2"></div>
                <div class="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span class="text-primary"
                    >Rp {{ formatPrice(checkoutData.total) }}</span
                  >
                </div>
              </div>

              <!-- Action Button -->
              <button
                @click="processOrder"
                :disabled="processing"
                class="btn btn-primary w-full mt-6"
                :class="{ loading: processing }"
              >
                <span v-if="!processing">Buat Pesanan</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Success Modal -->
    <dialog ref="successModal" class="modal">
      <div class="modal-box text-center">
        <div class="text-6xl mb-4">✅</div>
        <h3 class="font-bold text-lg mb-2">Pesanan Berhasil Dibuat!</h3>
        <p class="mb-4">
          Pesanan Anda dengan ID
          <span class="font-bold text-primary">{{ orderId }}</span>
          telah berhasil dibuat dan sedang diproses.
        </p>
        <div class="modal-action justify-center">
          <button @click="goToHome" class="btn btn-primary">
            Kembali ke Home
          </button>
          <button @click="viewOrders" class="btn btn-outline">
            Lihat Pesanan
          </button>
        </div>
      </div>
    </dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth.js";
import { useOrdersStore } from "../stores/orders.js";
import { useCartStore } from "../stores/cart.js";
import { useToast } from "vue-toastification";

// Setup
const router = useRouter();
const authStore = useAuthStore();
const ordersStore = useOrdersStore();
const cartStore = useCartStore();
const toast = useToast();

// Reactive state
const loading = ref(false);
const processing = ref(false);
const successModal = ref(null);
const orderId = ref("");

// Form data
const checkoutData = ref({
  items: [],
  subtotal: 0,
  shipping_cost: 15000,
  total: 0,
});

const shippingInfo = ref({
  name: "",
  phone: "",
  address: "",
  city: "",
  province: "",
  postal_code: "",
});

const paymentMethod = ref("bank_transfer");
const orderNotes = ref("");

const errors = ref({});

// Methods
const formatPrice = (price) => {
  return new Intl.NumberFormat("id-ID").format(parseFloat(price) || 0);
};

const getProductImage = (product) => {
  if (product.image_path) {
    if (product.image_path.startsWith("http")) {
      return product.image_path;
    }
    return `http://localhost:8000/storage/${product.image_path}`;
  }
  return `https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop&q=80`;
};

const validateForm = () => {
  errors.value = {};
  let isValid = true;

  if (!shippingInfo.value.name.trim()) {
    errors.value.name = "Nama lengkap wajib diisi";
    isValid = false;
  }

  if (!shippingInfo.value.phone.trim()) {
    errors.value.phone = "Nomor telepon wajib diisi";
    isValid = false;
  }

  if (!shippingInfo.value.address.trim()) {
    errors.value.address = "Alamat wajib diisi";
    isValid = false;
  }

  if (!shippingInfo.value.city.trim()) {
    errors.value.city = "Kota wajib diisi";
    isValid = false;
  }

  if (!shippingInfo.value.province.trim()) {
    errors.value.province = "Provinsi wajib diisi";
    isValid = false;
  }

  if (!shippingInfo.value.postal_code.trim()) {
    errors.value.postal_code = "Kode pos wajib diisi";
    isValid = false;
  }

  return isValid;
};

const processOrder = async () => {
  if (!validateForm()) {
    toast.error("Mohon lengkapi semua data yang diperlukan");
    return;
  }

  try {
    processing.value = true;

    const orderData = {
      items: checkoutData.value.items.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.price,
      })),
      shipping: {
        name: shippingInfo.value.name,
        phone: shippingInfo.value.phone,
        address: shippingInfo.value.address,
        city: shippingInfo.value.city,
        state: shippingInfo.value.province,
        postal_code: shippingInfo.value.postal_code,
      },
      payment_method: paymentMethod.value,
      notes: orderNotes.value,
      subtotal: checkoutData.value.subtotal,
      shipping_cost: checkoutData.value.shipping_cost,
      tax: checkoutData.value.subtotal * 0.1,
      total: checkoutData.value.total,
    };

    // Call orders store to create order
    const result = await ordersStore.createOrder(orderData);

    if (result.success && result.data) {
      orderId.value = result.data.id || result.data.order_number;

      // Clear checkout data and cart
      localStorage.removeItem("checkout_data");
      await cartStore.clearCart();

      // Show success modal
      successModal.value.showModal();
    } else {
      throw new Error(result.error || "Gagal membuat pesanan");
    }
  } catch (error) {
    console.error("Order error:", error);
    toast.error(error.message || "Terjadi kesalahan saat membuat pesanan");
  } finally {
    processing.value = false;
  }
};

const goToHome = () => {
  router.push("/");
};

const viewOrders = () => {
  router.push("/orders");
};

const loadCheckoutData = () => {
  // Pre-fill shipping info with user data if available
  if (authStore.user) {
    shippingInfo.value.name = authStore.user.name || "";
    shippingInfo.value.phone = authStore.user.phone || "";
    shippingInfo.value.address = authStore.user.address || "";
  }

  // Load checkout data
  const stored = localStorage.getItem("checkout_data");
  if (stored) {
    checkoutData.value = JSON.parse(stored);
  } else {
    // If no checkout data, redirect to cart
    router.push("/cart");
  }
};

// Lifecycle
onMounted(async () => {
  loading.value = true;

  try {
    // Check authentication
    if (!authStore.isAuthenticated) {
      router.push("/login");
      return;
    }

    loadCheckoutData();
  } catch (error) {
    console.error("Checkout page error:", error);
    toast.error("Terjadi kesalahan saat memuat halaman");
    router.push("/");
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.card:hover {
  transform: translateY(-2px);
  transition: transform 0.3s ease;
}
</style>
