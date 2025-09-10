<template>
  <div class="min-h-screen bg-base-100">
    <!-- Hero Section -->
    <div
      class="hero min-h-[400px] bg-gradient-to-r from-primary/20 to-secondary/20"
    >
      <div class="hero-content text-center">
        <div class="max-w-md">
          <h1 class="text-5xl font-bold text-primary">Selamat Datang</h1>
          <p class="py-6">
            Temukan produk terbaik dengan kualitas premium dan harga terjangkau
          </p>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="container mx-auto px-4 py-8">
      <!-- Filters Section -->
      <div class="card bg-base-200 shadow-lg mb-6">
        <div class="card-body p-6">
          <div
            class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 items-end"
          >
            <!-- Search -->
            <div class="form-control xl:col-span-2">
              <label class="label pb-2">
                <span class="label-text font-semibold text-sm">Pencarian</span>
              </label>
              <input
                v-model="filters.search"
                type="text"
                placeholder="Cari produk..."
                class="input input-bordered w-full h-10"
                @input="debouncedSearch"
              />
            </div>

            <!-- Category Filter -->
            <div class="form-control">
              <label class="label pb-2">
                <span class="label-text font-semibold text-sm">Kategori</span>
              </label>
              <select
                v-model="filters.category"
                class="select select-bordered w-full h-10"
                @change="applyFilters"
              >
                <option value="">Semua Kategori</option>
                <option
                  v-for="category in categories"
                  :key="category.id"
                  :value="category.id"
                >
                  {{ category.name }}
                </option>
              </select>
            </div>

            <!-- Price Range -->
            <div class="form-control xl:col-span-2">
              <label class="label pb-2">
                <span class="label-text font-semibold text-sm"
                  >Rentang Harga</span
                >
              </label>
              <div class="flex gap-2">
                <input
                  v-model.number="filters.minPrice"
                  type="number"
                  placeholder="Harga Min"
                  class="input input-bordered input-sm w-full h-10"
                  @change="applyFilters"
                />
                <input
                  v-model.number="filters.maxPrice"
                  type="number"
                  placeholder="Harga Max"
                  class="input input-bordered input-sm w-full h-10"
                  @change="applyFilters"
                />
              </div>
            </div>

            <!-- Sort -->
            <div class="form-control">
              <label class="label pb-2">
                <span class="label-text font-semibold text-sm">Urutkan</span>
              </label>
              <select
                v-model="filters.sort"
                class="select select-bordered w-full h-10"
                @change="applyFilters"
              >
                <option value="newest">Terbaru</option>
                <option value="price_low">Harga Terendah</option>
                <option value="price_high">Harga Tertinggi</option>
                <option value="popular">Terpopuler</option>
                <option value="rating">Rating Tertinggi</option>
              </select>
            </div>
          </div>

          <!-- Action Buttons Row -->
          <div
            class="flex justify-between items-center mt-6 pt-4 border-t border-gray-200"
          >
            <div class="flex items-center gap-4">
              <!-- Active Filters -->
              <div v-if="hasActiveFilters" class="flex gap-2 flex-wrap">
                <div v-if="filters.search" class="badge badge-primary gap-2">
                  <svg
                    class="w-3 h-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    ></path>
                  </svg>
                  "{{ filters.search }}"
                  <button
                    @click="clearFilter('search')"
                    class="text-xs hover:text-red-300"
                  >
                    ✕
                  </button>
                </div>
                <div
                  v-if="filters.category"
                  class="badge badge-secondary gap-2"
                >
                  <svg
                    class="w-3 h-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                    ></path>
                  </svg>
                  {{ getCategoryName(filters.category) }}
                  <button
                    @click="clearFilter('category')"
                    class="text-xs hover:text-red-300"
                  >
                    ✕
                  </button>
                </div>
                <div
                  v-if="filters.minPrice || filters.maxPrice"
                  class="badge badge-accent gap-2"
                >
                  <svg
                    class="w-3 h-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                    ></path>
                  </svg>
                  {{ formatPriceRange() }}
                  <button
                    @click="clearPriceFilter"
                    class="text-xs hover:text-red-300"
                  >
                    ✕
                  </button>
                </div>
                <div
                  v-if="filters.sort !== 'newest'"
                  class="badge badge-info gap-2"
                >
                  <svg
                    class="w-3 h-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"
                    ></path>
                  </svg>
                  {{ getSortLabel(filters.sort) }}
                  <button
                    @click="clearFilter('sort')"
                    class="text-xs hover:text-red-300"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>

            <!-- Clear All Button -->
            <button
              v-if="hasActiveFilters"
              @click="clearFilters"
              class="btn btn-outline btn-sm gap-2"
            >
              <svg
                class="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                ></path>
              </svg>
              Reset Semua Filter
            </button>
          </div>
        </div>
      </div>

      <!-- Results Info & View Toggle -->
      <div
        class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6"
      >
        <div
          class="flex flex-col sm:flex-row items-start sm:items-center gap-4"
        >
          <div class="stats stats-horizontal shadow-sm bg-base-100 border">
            <div class="stat py-3 px-4">
              <div class="stat-title text-xs">Total Produk</div>
              <div class="stat-value text-lg">{{ totalProducts }}</div>
              <div class="stat-desc text-xs">
                {{ products.length }} ditampilkan
              </div>
            </div>
          </div>
        </div>

        <!-- View Toggle -->
        <div class="flex items-center gap-3">
          <span class="text-sm font-medium text-gray-600">Tampilan:</span>
          <div class="btn-group">
            <button
              @click="viewMode = 'grid'"
              class="btn btn-sm"
              :class="{ 'btn-active': viewMode === 'grid' }"
              title="Grid View"
            >
              <Squares2X2Icon class="h-4 w-4" />
            </button>
            <button
              @click="viewMode = 'list'"
              class="btn btn-sm"
              :class="{ 'btn-active': viewMode === 'list' }"
              title="List View"
            >
              <Bars3Icon class="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <!-- Products Grid/List -->
      <div v-if="loading" class="text-center py-8">
        <span class="loading loading-spinner loading-lg"></span>
        <p class="mt-4">Memuat produk...</p>
      </div>

      <div v-else>
        <div v-if="products.length === 0" class="text-center py-12">
          <div class="hero">
            <div class="hero-content text-center">
              <div class="max-w-md">
                <FaceFrownIcon class="h-24 w-24 mx-auto text-gray-400 mb-4" />
                <h3 class="text-xl font-bold text-gray-600">
                  Produk Tidak Ditemukan
                </h3>
                <p class="text-gray-500 mt-2">
                  Coba ubah filter pencarian atau kata kunci Anda
                </p>
                <button @click="clearFilters" class="btn btn-primary mt-4">
                  Reset Pencarian
                </button>
              </div>
            </div>
          </div>
        </div>

        <div v-else>
          <!-- Grid View -->
          <div
            v-if="viewMode === 'grid'"
            class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6"
          >
            <ProductCard
              v-for="product in products"
              :key="product.id"
              :product="product"
              :listView="false"
              @add-to-cart="handleAddToCart"
              @toggle-wishlist="handleToggleWishlist"
              @compare="handleCompare"
            />
          </div>

          <!-- List View -->
          <div v-else class="space-y-4">
            <ProductCard
              v-for="product in products"
              :key="product.id"
              :product="product"
              :listView="true"
              @add-to-cart="handleAddToCart"
              @toggle-wishlist="handleToggleWishlist"
              @compare="handleCompare"
            />
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="flex justify-center mt-8">
        <div class="btn-group">
          <button
            @click="changePage(currentPage - 1)"
            :disabled="currentPage === 1"
            class="btn btn-outline"
          >
            « Sebelumnya
          </button>

          <button
            v-for="page in visiblePages"
            :key="page"
            @click="changePage(page)"
            class="btn"
            :class="{ 'btn-active': page === currentPage }"
          >
            {{ page }}
          </button>

          <button
            @click="changePage(currentPage + 1)"
            :disabled="currentPage === totalPages"
            class="btn btn-outline"
          >
            Selanjutnya »
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import { useRouter } from "vue-router";
import { useProductsStore } from "../stores/products.js";
import { useCartStore } from "../stores/cart.js";
import { useAuthStore } from "../stores/auth.js";
import { useToast } from "vue-toastification";
import ProductCard from "../components/ProductCard.vue";
import {
  Squares2X2Icon,
  Bars3Icon,
  FaceFrownIcon,
} from "@heroicons/vue/24/outline";

// Stores
const router = useRouter();
const productsStore = useProductsStore();
const cartStore = useCartStore();
const authStore = useAuthStore();
const toast = useToast();

// Reactive data
const loading = ref(false);
const viewMode = ref("grid"); // 'grid' or 'list'

const filters = ref({
  search: "",
  category: "",
  minPrice: null,
  maxPrice: null,
  sort: "newest",
});

const currentPage = ref(1);
const itemsPerPage = 20;

// Computed properties
const products = computed(() => productsStore.products);
const categories = computed(() => productsStore.categories);
const totalProducts = computed(() => productsStore.pagination.total || 0);

const totalPages = computed(() => {
  return Math.ceil(totalProducts.value / itemsPerPage);
});

const visiblePages = computed(() => {
  const pages = [];
  const maxVisible = 5;
  const half = Math.floor(maxVisible / 2);

  let start = Math.max(1, currentPage.value - half);
  let end = Math.min(totalPages.value, start + maxVisible - 1);

  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  return pages;
});

const hasActiveFilters = computed(() => {
  return (
    filters.value.search ||
    filters.value.category ||
    filters.value.minPrice ||
    filters.value.maxPrice ||
    filters.value.sort !== "newest"
  );
});

// Methods
const formatPriceRange = () => {
  const min = filters.value.minPrice
    ? `Rp ${new Intl.NumberFormat("id-ID").format(filters.value.minPrice)}`
    : "";
  const max = filters.value.maxPrice
    ? `Rp ${new Intl.NumberFormat("id-ID").format(filters.value.maxPrice)}`
    : "";

  if (min && max) return `${min} - ${max}`;
  if (min) return `> ${min}`;
  if (max) return `< ${max}`;
  return "";
};

const getCategoryName = (categoryId) => {
  const category = categories.value.find((c) => c.id == categoryId);
  return category ? category.name : "Unknown";
};

const getSortLabel = (sortValue) => {
  const sortLabels = {
    newest: "Terbaru",
    price_low: "Harga Terendah",
    price_high: "Harga Tertinggi",
    popular: "Terpopuler",
    rating: "Rating Tertinggi",
  };
  return sortLabels[sortValue] || sortValue;
};

let searchTimeout = null;
const debouncedSearch = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    applyFilters();
  }, 500);
};

const applyFilters = async () => {
  loading.value = true;
  currentPage.value = 1;

  try {
    // Map frontend filter values to backend API parameters
    const apiParams = {
      page: currentPage.value,
      per_page: itemsPerPage,
    };

    // Add search parameter
    if (filters.value.search) {
      apiParams.search = filters.value.search;
    }

    // Add category parameter (map 'category' to 'category_id')
    if (filters.value.category) {
      apiParams.category_id = filters.value.category;
    }

    // Add price range parameters
    if (filters.value.minPrice) {
      apiParams.min_price = filters.value.minPrice;
    }
    if (filters.value.maxPrice) {
      apiParams.max_price = filters.value.maxPrice;
    }

    // Map sort parameter to backend format
    if (filters.value.sort && filters.value.sort !== "newest") {
      switch (filters.value.sort) {
        case "price_low":
          apiParams.sort_by = "price";
          apiParams.sort_order = "asc";
          break;
        case "price_high":
          apiParams.sort_by = "price";
          apiParams.sort_order = "desc";
          break;
        case "popular":
          apiParams.sort_by = "popular";
          apiParams.sort_order = "desc";
          break;
        case "rating":
          apiParams.sort_by = "rating";
          apiParams.sort_order = "desc";
          break;
        default:
          apiParams.sort_by = "created_at";
          apiParams.sort_order = "desc";
      }
    } else {
      // Default sort for "newest"
      apiParams.sort_by = "created_at";
      apiParams.sort_order = "desc";
    }

    await productsStore.fetchProducts(apiParams);
  } catch (error) {
    toast.error("Gagal memuat produk");
  } finally {
    loading.value = false;
  }
};

const clearFilters = () => {
  filters.value = {
    search: "",
    category: "",
    minPrice: null,
    maxPrice: null,
    sort: "newest",
  };
  applyFilters();
  toast.success("Filter berhasil direset");
};

const clearFilter = (filterName) => {
  filters.value[filterName] = filterName === "sort" ? "newest" : "";
  applyFilters();
};

const clearPriceFilter = () => {
  filters.value.minPrice = null;
  filters.value.maxPrice = null;
  applyFilters();
};

const changePage = async (page) => {
  if (page < 1 || page > totalPages.value) return;

  loading.value = true;
  currentPage.value = page;

  try {
    // Map frontend filter values to backend API parameters
    const apiParams = {
      page: currentPage.value,
      per_page: itemsPerPage,
    };

    // Add search parameter
    if (filters.value.search) {
      apiParams.search = filters.value.search;
    }

    // Add category parameter (map 'category' to 'category_id')
    if (filters.value.category) {
      apiParams.category_id = filters.value.category;
    }

    // Add price range parameters
    if (filters.value.minPrice) {
      apiParams.min_price = filters.value.minPrice;
    }
    if (filters.value.maxPrice) {
      apiParams.max_price = filters.value.maxPrice;
    }

    // Map sort parameter to backend format
    if (filters.value.sort && filters.value.sort !== "newest") {
      switch (filters.value.sort) {
        case "price_low":
          apiParams.sort_by = "price";
          apiParams.sort_order = "asc";
          break;
        case "price_high":
          apiParams.sort_by = "price";
          apiParams.sort_order = "desc";
          break;
        case "popular":
          apiParams.sort_by = "popular";
          apiParams.sort_order = "desc";
          break;
        case "rating":
          apiParams.sort_by = "rating";
          apiParams.sort_order = "desc";
          break;
        default:
          apiParams.sort_by = "created_at";
          apiParams.sort_order = "desc";
      }
    } else {
      // Default sort for "newest"
      apiParams.sort_by = "created_at";
      apiParams.sort_order = "desc";
    }

    await productsStore.fetchProducts(apiParams);

    // Scroll to top
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (error) {
    toast.error("Gagal memuat produk");
  } finally {
    loading.value = false;
  }
};

// Event handlers
const handleAddToCart = async (product, quantity) => {
  console.log("🏠 Home: handleAddToCart called", {
    product: product.name,
    quantity,
    isAuthenticated: authStore.isAuthenticated,
    user: authStore.user,
  });

  if (!authStore.isAuthenticated) {
    console.log("❌ User not authenticated, redirecting to login");
    toast.warning("Silakan login terlebih dahulu");
    router.push("/login");
    return;
  }

  if (product.stock === 0) {
    console.log("❌ Product out of stock");
    toast.error("Produk habis");
    return;
  }

  console.log("✅ Proceeding to add to cart...");
  try {
    const result = await cartStore.addToCart(product, quantity);
    console.log("🏠 Cart store result:", result);
    if (result.success) {
      toast.success(`${product.name} berhasil ditambahkan ke keranjang`);
    } else {
      console.error("❌ Cart store returned failure:", result.error);
      toast.error(result.error || "Gagal menambahkan ke keranjang");
    }
  } catch (error) {
    console.error("❌ Exception in handleAddToCart:", error);
    toast.error("Gagal menambahkan ke keranjang");
  }
};

const handleToggleWishlist = (product) => {
  // TODO: Implement wishlist functionality
  toast.info("Fitur wishlist akan segera hadir");
};

const handleCompare = (product) => {
  // TODO: Implement compare functionality
  toast.info("Fitur perbandingan akan segera hadir");
};

// Lifecycle
onMounted(async () => {
  console.log("🏠 Home.vue mounted - starting data load...");
  loading.value = true;
  try {
    console.log("📦 Loading auth, categories and products...");

    // Load auth user and categories and initial products
    await Promise.all([
      authStore.getUser(),
      productsStore.fetchCategories(),
      productsStore.fetchProducts({
        page: 1,
        per_page: itemsPerPage,
        sort_by: "created_at",
        sort_order: "desc",
      }),
    ]);

    // Load cart if user is authenticated
    if (authStore.isAuthenticated) {
      console.log("👤 User is authenticated, loading cart...");
      await cartStore.fetchCart();
    }

    console.log("✅ Data loaded successfully");
    console.log("📊 Products count:", products.value.length);
    console.log("🏷️ Categories count:", categories.value.length);
    console.log("📄 Total products:", totalProducts.value);
  } catch (error) {
    console.error("❌ Failed to load data:", error);
    toast.error("Gagal memuat data");
  } finally {
    loading.value = false;
  }
});

// Cleanup on unmount
onUnmounted(() => {
  clearTimeout(searchTimeout);
});

// Watch for route query changes
watch(
  () => router.currentRoute.value.query,
  (newQuery) => {
    if (newQuery.search) {
      filters.value.search = newQuery.search;
      applyFilters();
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.hero {
  background-image: linear-gradient(
    45deg,
    rgba(0, 0, 0, 0.1),
    rgba(0, 0, 0, 0.1)
  );
}
</style>
