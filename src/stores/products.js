import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import axios from '../axios.js'

export const useProductsStore = defineStore('products', () => {
  const toast = useToast()
  
  // State
  const products = ref([])
  const categories = ref([])
  const currentProduct = ref(null)
  const loading = ref(false)
  const categoriesLoading = ref(false)
  
  const filters = ref({
    search: '',
    category_id: null,
    min_price: null,
    max_price: null,
    sort_by: 'created_at',
    sort_order: 'desc',
    page: 1,
    per_page: 12
  })
  
  const pagination = ref({
    current_page: 1,
    last_page: 1,
    per_page: 12,
    total: 0,
    from: 0,
    to: 0
  })

  // Getters
  const filteredProducts = computed(() => {
    return products.value || []
  })

  const hasMore = computed(() => {
    return pagination.value.current_page < pagination.value.last_page
  })

  // Actions
  async function fetchProducts(newFilters = {}) {
    console.log('🛍️ ProductsStore: fetchProducts called with filters:', newFilters);
    loading.value = true
    try {
      // Merge new filters with existing ones
      const mergedFilters = { ...filters.value, ...newFilters }
      console.log('🔧 Merged filters:', mergedFilters);
      
      const response = await axios.get('/api/products', { params: mergedFilters })
      console.log('📡 API Response received:', response.data);
      
      if (response.data && response.data.success) {
        products.value = response.data.data || []
        console.log('✅ Products updated, count:', products.value.length);
        
        // Update pagination info
        if (response.data.pagination) {
          pagination.value = {
            current_page: response.data.pagination.current_page || 1,
            last_page: response.data.pagination.last_page || 1,
            per_page: response.data.pagination.per_page || 12,
            total: response.data.pagination.total || 0,
            from: response.data.pagination.from || 0,
            to: response.data.pagination.to || 0
          }
          console.log('📄 Pagination updated:', pagination.value);
        }
        
        // Update filters
        filters.value = mergedFilters
        
        return { success: true, data: response.data }
      } else {
        products.value = []
        throw new Error(response.message || 'Gagal memuat produk')
      }
    } catch (error) {
      console.error('❌ Fetch products error:', error)
      const message = error.message || 'Gagal memuat produk'
      toast.error(message)
      products.value = []
      return { success: false, error: message }
    } finally {
      loading.value = false
    }
  }

  async function fetchProduct(id) {
    loading.value = true
    try {
      const response = await axios.get(`/api/products/${id}`)
      
      if (response.data && response.data.success) {
        currentProduct.value = response.data.data
        return { success: true, data: response.data.data }
      } else {
        throw new Error('Produk tidak ditemukan')
      }
    } catch (error) {
      console.error('Fetch product error:', error)
      const message = error.response?.data?.message || error.message || 'Produk tidak ditemukan'
      toast.error(message)
      currentProduct.value = null
      return { success: false, error: message }
    } finally {
      loading.value = false
    }
  }

  async function fetchCategories() {
    console.log('🏷️ ProductsStore: fetchCategories called');
    categoriesLoading.value = true
    try {
      const response = await axios.get('/api/categories')
      console.log('📡 Categories API Response:', response.data);
      
      if (response.data && response.data.success) {
        categories.value = response.data.data || []
        console.log('✅ Categories updated, count:', categories.value.length);
        return { success: true, data: response.data.data }
      } else {
        categories.value = []
        throw new Error('Gagal memuat kategori')
      }
    } catch (error) {
      console.error('❌ Fetch categories error:', error)
      const message = error.message || 'Gagal memuat kategori'
      toast.error(message)
      categories.value = []
      return { success: false, error: message }
    } finally {
      categoriesLoading.value = false
    }
  }

  async function searchProducts(query) {
    const searchFilters = {
      ...filters.value,
      search: query,
      page: 1
    }
    return await fetchProducts(searchFilters)
  }

  function updateFilters(newFilters) {
    filters.value = { ...filters.value, ...newFilters, page: 1 }
  }

  function resetFilters() {
    filters.value = {
      search: '',
      category_id: null,
      min_price: null,
      max_price: null,
      sort_by: 'created_at',
      sort_order: 'desc',
      page: 1,
      per_page: 12
    }
    pagination.value = {
      current_page: 1,
      last_page: 1,
      per_page: 12,
      total: 0,
      from: 0,
      to: 0
    }
  }

  async function loadMore() {
    if (!hasMore.value || loading.value) return
    
    const nextPage = pagination.value.current_page + 1
    loading.value = true
    
    try {
      const newFilters = { ...filters.value, page: nextPage }
      const response = await axios.get('/api/products', { params: newFilters })
      
      if (response.data && response.data.success) {
        // Append new products to existing ones
        products.value = [...products.value, ...(response.data.data || [])]
        
        // Update pagination
        if (response.data.pagination) {
          pagination.value = {
            current_page: response.data.pagination.current_page || nextPage,
            last_page: response.data.pagination.last_page || 1,
            per_page: response.data.pagination.per_page || 12,
            total: response.data.pagination.total || 0,
            from: response.data.pagination.from || 0,
            to: response.data.pagination.to || 0
          }
        }
        
        filters.value.page = nextPage
        return { success: true, data: response.data }
      }
    } catch (error) {
      console.error('Load more products error:', error)
      toast.error('Gagal memuat produk lainnya')
    } finally {
      loading.value = false
    }
  }

  // Initialize
  async function init() {
    if (categories.value.length === 0) {
      await fetchCategories()
    }
    if (products.value.length === 0) {
      await fetchProducts()
    }
  }

  return {
    // State
    products,
    categories,
    currentProduct,
    loading,
    categoriesLoading,
    filters,
    pagination,
    
    // Getters
    filteredProducts,
    hasMore,
    
    // Actions
    fetchProducts,
    fetchProduct,
    fetchCategories,
    searchProducts,
    updateFilters,
    resetFilters,
    loadMore,
    init
  }
})
