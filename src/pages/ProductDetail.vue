<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="container mx-auto px-4">
      <!-- Back Button -->
      <button
        @click="$router.go(-1)"
        class="flex items-center text-blue-600 hover:text-blue-700 mb-6 transition-colors"
      >
        <ArrowLeftIcon class="h-5 w-5 mr-1" />
        Kembali
      </button>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-12">
        <div
          class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"
        ></div>
        <p class="text-gray-600">Memuat detail produk...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="text-center py-12">
        <div class="text-6xl text-red-300 mb-4">❌</div>
        <h2 class="text-2xl font-bold text-gray-900 mb-2">
          Produk tidak ditemukan
        </h2>
        <p class="text-gray-600 mb-6">{{ error }}</p>
        <router-link
          to="/"
          class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Kembali ke Beranda
        </router-link>
      </div>

      <!-- Product Detail -->
      <div
        v-else-if="product"
        class="bg-white rounded-lg shadow-lg overflow-hidden"
      >
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <!-- Product Images -->
          <div class="p-6">
            <div class="aspect-square rounded-lg overflow-hidden mb-4">
              <img
                :src="currentImage || '/placeholder.jpg'"
                :alt="product.name"
                class="w-full h-full object-cover"
                @error="handleImageError"
              />
            </div>

            <!-- Image Thumbnails (if multiple images) -->
            <div
              v-if="product.images && product.images.length > 1"
              class="flex space-x-2 overflow-x-auto"
            >
              <button
                v-for="(image, index) in product.images"
                :key="index"
                @click="currentImage = image"
                class="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors"
                :class="
                  currentImage === image ? 'border-blue-500' : 'border-gray-200'
                "
              >
                <img
                  :src="image"
                  :alt="`${product.name} ${index + 1}`"
                  class="w-full h-full object-cover"
                />
              </button>
            </div>
          </div>

          <!-- Product Info -->
          <div class="p-6">
            <!-- Category -->
            <div v-if="product.category_name" class="mb-2">
              <span
                class="inline-block bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full"
              >
                {{ product.category_name }}
              </span>
            </div>

            <!-- Product Name -->
            <h1 class="text-3xl font-bold text-gray-900 mb-4">
              {{ product.name }}
            </h1>

            <!-- Price -->
            <div class="mb-6">
              <div class="flex items-center space-x-4">
                <span class="text-4xl font-bold text-blue-600">
                  Rp {{ formatPrice(product.price) }}
                </span>
                <span
                  v-if="
                    product.original_price &&
                    product.original_price > product.price
                  "
                  class="text-xl text-gray-500 line-through"
                >
                  Rp {{ formatPrice(product.original_price) }}
                </span>
                <span
                  v-if="discountPercentage > 0"
                  class="bg-red-500 text-white px-2 py-1 text-sm font-bold rounded"
                >
                  -{{ discountPercentage }}%
                </span>
              </div>
            </div>

            <!-- Stock Info -->
            <div class="mb-6">
              <div class="flex items-center space-x-4">
                <span class="text-gray-700">Stok:</span>
                <span :class="stockTextClass"
                  >{{ product.stock || 0 }} tersedia</span
                >
                <div
                  v-if="product.stock <= 5"
                  :class="stockBadgeClass"
                  class="px-2 py-1 text-xs font-semibold rounded"
                >
                  {{ stockText }}
                </div>
              </div>
            </div>

            <!-- Rating (if available) -->
            <div v-if="product.rating" class="flex items-center mb-6">
              <div class="flex items-center">
                <StarIcon
                  v-for="i in 5"
                  :key="i"
                  :class="
                    i <= Math.floor(product.rating)
                      ? 'text-yellow-400 fill-current'
                      : 'text-gray-300'
                  "
                  class="h-5 w-5"
                />
              </div>
              <span class="ml-2 text-gray-600">{{ product.rating }} / 5</span>
              <span v-if="product.review_count" class="ml-2 text-gray-500">
                ({{ product.review_count }} ulasan)
              </span>
            </div>

            <!-- Quantity Selector -->
            <div class="mb-6">
              <label class="block text-sm font-medium text-gray-700 mb-2"
                >Jumlah</label
              >
              <div class="flex items-center space-x-3">
                <button
                  @click="decreaseQuantity"
                  :disabled="quantity <= 1"
                  class="w-10 h-10 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <MinusIcon class="h-4 w-4" />
                </button>
                <input
                  v-model.number="quantity"
                  type="number"
                  min="1"
                  :max="product.stock"
                  class="w-20 text-center border border-gray-300 rounded-lg py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  @click="increaseQuantity"
                  :disabled="quantity >= product.stock"
                  class="w-10 h-10 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <PlusIcon class="h-4 w-4" />
                </button>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="flex flex-col sm:flex-row gap-4 mb-8">
              <button
                @click="addToCart"
                :disabled="product.stock === 0 || loading"
                class="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                <ShoppingCartIcon v-if="!addingToCart" class="h-5 w-5 mr-2" />
                <div
                  v-else
                  class="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"
                ></div>
                {{ addingToCart ? "Menambahkan..." : "Tambah ke Keranjang" }}
              </button>

              <button
                @click="buyNow"
                :disabled="product.stock === 0 || loading"
                class="flex-1 bg-yellow-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-yellow-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                <BoltIcon v-if="!buyingNow" class="h-5 w-5 mr-2" />
                <div
                  v-else
                  class="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"
                ></div>
                {{ buyingNow ? "Memproses..." : "Beli Sekarang" }}
              </button>
            </div>

            <!-- Product Description -->
            <div class="border-t border-gray-200 pt-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">
                Deskripsi Produk
              </h3>
              <div class="prose max-w-none">
                <p class="text-gray-700 leading-relaxed">
                  {{
                    product.description ||
                    "Tidak ada deskripsi untuk produk ini."
                  }}
                </p>
              </div>
            </div>

            <!-- Product Specifications (if available) -->
            <div
              v-if="product.specifications"
              class="border-t border-gray-200 pt-6 mt-6"
            >
              <h3 class="text-lg font-semibold text-gray-900 mb-4">
                Spesifikasi
              </h3>
              <dl class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div v-for="(value, key) in product.specifications" :key="key">
                  <dt class="text-sm font-medium text-gray-500">{{ key }}</dt>
                  <dd class="text-sm text-gray-900">{{ value }}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useProductsStore } from "../stores/products.js";
import { useCartStore } from "../stores/cart.js";
import { useAuthStore } from "../stores/auth.js";
import { useToast } from "vue-toastification";
import {
  ArrowLeftIcon,
  ShoppingCartIcon,
  BoltIcon,
  StarIcon,
  MinusIcon,
  PlusIcon,
} from "@heroicons/vue/24/outline";

const route = useRoute();
const router = useRouter();
const productsStore = useProductsStore();
const cartStore = useCartStore();
const authStore = useAuthStore();
const toast = useToast();

// Reactive data
const product = ref(null);
const loading = ref(false);
const error = ref("");
const quantity = ref(1);
const currentImage = ref("");
const addingToCart = ref(false);
const buyingNow = ref(false);

// Computed properties
const discountPercentage = computed(() => {
  if (
    product.value?.original_price &&
    product.value?.original_price > product.value?.price
  ) {
    return Math.round(
      ((product.value.original_price - product.value.price) /
        product.value.original_price) *
        100
    );
  }
  return 0;
});

const stockBadgeClass = computed(() => {
  if (product.value?.stock === 0) {
    return "bg-red-500 text-white";
  } else if (product.value?.stock <= 5) {
    return "bg-yellow-500 text-white";
  }
  return "bg-green-500 text-white";
});

const stockText = computed(() => {
  if (product.value?.stock === 0) {
    return "Habis";
  } else if (product.value?.stock <= 5) {
    return `Sisa ${product.value.stock}`;
  }
  return "Tersedia";
});

const stockTextClass = computed(() => {
  if (product.value?.stock === 0) {
    return "text-red-600 font-semibold";
  } else if (product.value?.stock <= 5) {
    return "text-yellow-600 font-semibold";
  }
  return "text-green-600 font-semibold";
});

// Methods
const formatPrice = (price) => {
  return new Intl.NumberFormat("id-ID").format(price);
};

const handleImageError = (event) => {
  event.target.src = "/placeholder.jpg";
};

const increaseQuantity = () => {
  if (quantity.value < product.value.stock) {
    quantity.value++;
  }
};

const decreaseQuantity = () => {
  if (quantity.value > 1) {
    quantity.value--;
  }
};

const addToCart = async () => {
  if (!authStore.isAuthenticated) {
    toast.warning("Silakan login terlebih dahulu");
    router.push("/login");
    return;
  }

  if (product.value.stock === 0) {
    toast.error("Produk habis");
    return;
  }

  if (quantity.value > product.value.stock) {
    toast.error("Jumlah melebihi stok yang tersedia");
    return;
  }

  addingToCart.value = true;
  try {
    const result = await cartStore.addToCart(product.value, quantity.value);
    if (result.success) {
      quantity.value = 1; // Reset quantity after successful add
    }
  } catch (error) {
    toast.error("Gagal menambahkan ke keranjang");
  } finally {
    addingToCart.value = false;
  }
};

const buyNow = async () => {
  if (!authStore.isAuthenticated) {
    toast.warning("Silakan login terlebih dahulu");
    router.push("/login");
    return;
  }

  if (product.value.stock === 0) {
    toast.error("Produk habis");
    return;
  }

  if (quantity.value > product.value.stock) {
    toast.error("Jumlah melebihi stok yang tersedia");
    return;
  }

  buyingNow.value = true;
  try {
    // Store product for quick checkout
    const checkoutData = {
      product_id: product.value.id,
      quantity: quantity.value,
      product: product.value,
    };

    localStorage.setItem("quickCheckoutData", JSON.stringify(checkoutData));
    router.push("/checkout");
  } catch (error) {
    toast.error("Gagal memproses pembelian");
  } finally {
    buyingNow.value = false;
  }
};

const fetchProduct = async () => {
  const productId = route.params.id;

  if (!productId) {
    error.value = "ID produk tidak valid";
    return;
  }

  loading.value = true;
  error.value = "";

  try {
    const result = await productsStore.fetchProduct(productId);

    if (result.success) {
      product.value = result.data;
      currentImage.value = product.value.image || "/placeholder.jpg";
    } else {
      error.value = result.error || "Produk tidak ditemukan";
    }
  } catch (err) {
    error.value = "Gagal memuat detail produk";
    console.error("Error fetching product:", err);
  } finally {
    loading.value = false;
  }
};

// Lifecycle
onMounted(() => {
  fetchProduct();
});

// Watch for route parameter changes
watch(
  () => route.params.id,
  () => {
    if (route.params.id) {
      fetchProduct();
    }
  }
);
</script>
