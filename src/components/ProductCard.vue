<template>
  <div
    class="card bg-base-100 shadow-lg hover:shadow-xl transition-all duration-300 group"
    :class="listView ? 'card-side' : ''"
  >
    <!-- Product Image -->
    <figure
      class="relative overflow-hidden cursor-pointer"
      :class="listView ? 'w-48 h-32' : 'aspect-square'"
      @click="viewProduct"
    >
      <img
        :src="productImage"
        :alt="product.name"
        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        @error="handleImageError"
      />

      <!-- Stock Badge -->
      <div
        v-if="product.stock <= 5"
        class="absolute top-2 left-2 badge text-xs font-semibold"
        :class="stockBadgeClass"
      >
        {{ stockText }}
      </div>

      <!-- Category Badge -->
      <div
        v-if="product.category?.name"
        class="absolute top-2 right-2 badge badge-primary text-xs"
      >
        {{ product.category.name }}
      </div>

      <!-- Quick Actions Overlay -->
      <div
        class="absolute inset-0 bg-black bg-opacity-40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center"
      >
        <div class="flex space-x-2">
          <button
            @click.stop="viewProduct"
            class="btn btn-circle btn-sm btn-ghost bg-white/20 text-white hover:bg-white hover:text-gray-800"
            title="Lihat Detail"
          >
            <EyeIcon class="h-4 w-4" />
          </button>
          <button
            @click.stop="handleQuickAdd"
            :disabled="product.stock === 0 || loading"
            class="btn btn-circle btn-sm btn-primary"
            :class="{ loading: loading }"
            title="Tambah ke Keranjang"
          >
            <ShoppingCartIcon v-if="!loading" class="h-4 w-4" />
          </button>
        </div>
      </div>

      <!-- Discount Badge -->
      <div
        v-if="hasDiscount"
        class="absolute bottom-2 left-2 badge badge-error text-white text-xs font-bold"
      >
        -{{ discountPercentage }}%
      </div>
    </figure>

    <!-- Card Body -->
    <div class="card-body p-4" :class="listView ? 'flex-1' : ''">
      <!-- Product Name -->
      <h3
        class="card-title text-sm font-semibold text-gray-800 hover:text-primary cursor-pointer line-clamp-2 min-h-[2.5rem] mb-2"
        @click="viewProduct"
        :class="listView ? 'text-base min-h-[3rem]' : ''"
      >
        {{ product.name }}
      </h3>

      <!-- Product Description (List View Only) -->
      <p
        v-if="listView && product.description"
        class="text-gray-600 text-sm line-clamp-2 mb-2"
      >
        {{ product.description }}
      </p>

      <!-- Price Section -->
      <div class="flex items-center gap-2 mb-3">
        <!-- Current Price -->
        <span class="text-lg font-bold text-primary">
          {{ formatPrice(currentPrice) }}
        </span>

        <!-- Original Price (if discounted) -->
        <span v-if="hasDiscount" class="text-sm text-gray-400 line-through">
          {{ formatPrice(product.original_price) }}
        </span>
      </div>

      <!-- Rating & Reviews -->
      <div
        v-if="product.rating || product.reviews_count"
        class="flex items-center gap-2 text-sm text-gray-600 mb-2"
      >
        <div class="rating rating-sm">
          <input
            v-for="star in 5"
            :key="star"
            type="radio"
            class="mask mask-star-2 bg-orange-400"
            :class="{
              'bg-orange-400': star <= Math.round(product.rating || 0),
            }"
            disabled
          />
        </div>
        <span class="text-xs">({{ product.reviews_count || 0 }} review)</span>
      </div>

      <!-- Stock Status -->
      <div class="flex items-center justify-between text-sm mb-3">
        <span class="text-gray-600">Stok:</span>
        <span :class="stockTextClass" class="font-medium">
          {{ stockStatusText }}
        </span>
      </div>

      <!-- Action Buttons -->
      <div class="mt-4 space-y-3">
        <!-- Quantity Selector (only if in stock) -->
        <div
          v-if="product.stock > 0"
          class="flex items-center justify-center gap-2"
        >
          <button
            @click="decreaseQuantity"
            :disabled="quantity <= 1"
            class="btn btn-circle btn-xs btn-outline"
          >
            <MinusIcon class="h-3 w-3" />
          </button>
          <span
            class="text-sm font-medium w-10 text-center bg-base-200 rounded px-2 py-1"
          >
            {{ quantity }}
          </span>
          <button
            @click="increaseQuantity"
            :disabled="quantity >= product.stock"
            class="btn btn-circle btn-xs btn-outline"
          >
            <PlusIcon class="h-3 w-3" />
          </button>
        </div>

        <!-- Add to Cart Button (full width, consistent) -->
        <button
          @click="handleAddToCart"
          :disabled="product.stock === 0 || loading"
          class="btn btn-sm w-full"
          :class="{
            'btn-primary': product.stock > 0,
            'btn-disabled': product.stock === 0,
            loading: loading,
          }"
        >
          <template v-if="!loading">
            <ShoppingCartIcon class="h-4 w-4 mr-2" />
            {{ product.stock === 0 ? "Habis" : "Tambah ke Keranjang" }}
          </template>
        </button>
      </div>

      <!-- Wishlist & Compare (if needed) -->
      <div
        v-if="!listView"
        class="flex justify-between items-center mt-2 pt-2 border-t border-gray-100"
      >
        <button
          @click="toggleWishlist"
          class="btn btn-ghost btn-xs text-gray-500"
          :class="{ 'text-red-500': isInWishlist }"
        >
          <HeartIcon
            :class="isInWishlist ? 'fill-current' : ''"
            class="h-4 w-4 mr-1"
          />
          Favorit
        </button>

        <button
          @click="compareProduct"
          class="btn btn-ghost btn-xs text-gray-500"
        >
          <ArrowsRightLeftIcon class="h-4 w-4 mr-1" />
          Bandingkan
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { useCartStore } from "../stores/cart.js";
import { useAuthStore } from "../stores/auth.js";
import { useToast } from "vue-toastification";
import {
  EyeIcon,
  ShoppingCartIcon,
  HeartIcon,
  ArrowsRightLeftIcon,
  MinusIcon,
  PlusIcon,
} from "@heroicons/vue/24/outline";

// Props
const props = defineProps({
  product: {
    type: Object,
    required: true,
  },
  listView: {
    type: Boolean,
    default: false,
  },
});

// Emits
const emit = defineEmits(["add-to-cart", "toggle-wishlist", "compare"]);

// Stores
const router = useRouter();
const cartStore = useCartStore();
const authStore = useAuthStore();
const toast = useToast();

// Reactive data
const loading = ref(false);
const quantity = ref(1);
const imageError = ref(false);
const isInWishlist = ref(false); // This should come from wishlist store

// Computed properties
const productImage = computed(() => {
  if (imageError.value) {
    return "/placeholder.svg";
  }
  // Handle image path from API
  let imagePath = props.product.image_path || props.product.image;
  if (
    imagePath &&
    !imagePath.startsWith("http") &&
    !imagePath.startsWith("/")
  ) {
    imagePath = `http://localhost:8000/storage/${imagePath}`;
  }
  return imagePath || "/placeholder.svg";
});

const hasDiscount = computed(() => {
  return (
    props.product.original_price &&
    props.product.original_price > props.product.price
  );
});

const currentPrice = computed(() => {
  return props.product.price;
});

const discountPercentage = computed(() => {
  if (!hasDiscount.value) return 0;
  return Math.round(
    ((props.product.original_price - props.product.price) /
      props.product.original_price) *
      100
  );
});

const stockBadgeClass = computed(() => {
  if (props.product.stock === 0) return "badge-error";
  if (props.product.stock <= 5) return "badge-warning";
  return "badge-success";
});

const stockText = computed(() => {
  if (props.product.stock === 0) return "Habis";
  if (props.product.stock <= 5) return `Sisa ${props.product.stock}`;
  return "Tersedia";
});

const stockTextClass = computed(() => {
  if (props.product.stock === 0) return "text-error font-medium";
  if (props.product.stock <= 5) return "text-warning font-medium";
  return "text-success font-medium";
});

const stockStatusText = computed(() => {
  if (props.product.stock === 0) return "Tidak tersedia";
  if (props.product.stock <= 5) return `Sisa ${props.product.stock} item`;
  return `${props.product.stock} tersedia`;
});

// Methods
const formatPrice = (price) => {
  // Convert string price to number if needed
  const numPrice = typeof price === "string" ? parseFloat(price) : price;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(numPrice);
};

const handleImageError = () => {
  imageError.value = true;
};

const viewProduct = () => {
  router.push({ name: "ProductDetail", params: { id: props.product.id } });
};

const increaseQuantity = () => {
  if (quantity.value < props.product.stock) {
    quantity.value++;
  }
};

const decreaseQuantity = () => {
  if (quantity.value > 1) {
    quantity.value--;
  }
};

const handleQuickAdd = async () => {
  await handleAddToCart(1);
};

const handleAddToCart = async (qty = null) => {
  if (!authStore.isAuthenticated) {
    toast.warning("Silakan login terlebih dahulu");
    router.push("/login");
    return;
  }

  if (props.product.stock === 0) {
    toast.error("Produk habis");
    return;
  }

  loading.value = true;
  try {
    const result = await cartStore.addToCart(
      props.product,
      qty || quantity.value
    );
    if (result.success) {
      // Reset quantity after successful add
      quantity.value = 1;
    }
  } catch (error) {
    toast.error("Gagal menambahkan ke keranjang");
  } finally {
    loading.value = false;
  }
};

const toggleWishlist = () => {
  isInWishlist.value = !isInWishlist.value;
  emit("toggle-wishlist", props.product);
};

const compareProduct = () => {
  emit("compare", props.product);
};
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
