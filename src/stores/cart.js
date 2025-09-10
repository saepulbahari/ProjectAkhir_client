import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import axios from '../axios.js'

export const useCartStore = defineStore('cart', () => {
  const toast = useToast()
  
  // State
  const items = ref([])
  const loading = ref(false)
  const initialized = ref(false)

  // Getters
  const count = computed(() => {
    return items.value.reduce((total, item) => total + item.quantity, 0)
  })

  const total = computed(() => {
    return items.value.reduce((total, item) => {
      return total + (item.price * item.quantity)
    }, 0)
  })

  const isEmpty = computed(() => items.value.length === 0)

  // Actions
  async function fetchCart() {
    console.log('🛒 CartStore: fetchCart called');
    loading.value = true
    try {
      const response = await axios.get('/api/cart')
      console.log('📡 Cart API Response:', response.data);
      
      if (response.data && response.data.success) {
        items.value = response.data.data.items || []
        console.log('✅ Cart updated, items count:', items.value.length);
      } else {
        items.value = []
      }
    } catch (error) {
      console.error('❌ Fetch cart error:', error)
      items.value = []
    } finally {
      loading.value = false
      initialized.value = true
    }
  }

  async function addToCart(product, quantity = 1) {
    console.log('🛒 CartStore: addToCart called', { 
      product: product.name, 
      productId: product.id,
      quantity,
      productData: product 
    });
    loading.value = true
    try {
      const requestData = {
        product_id: product.id,
        quantity: quantity
      };
      console.log('📤 Sending request:', requestData);
      
      const response = await axios.post('/api/cart', requestData)
      console.log('📡 Add to cart response:', response.data);
      console.log('📡 Response status:', response.status);
      
      if (response.data && response.data.success) {
        // Update local cart
        const existingItem = items.value.find(item => item.product_id === product.id)
        
        if (existingItem) {
          existingItem.quantity += quantity
        } else {
          items.value.push({
            id: response.data.data?.id || Date.now(),
            product_id: product.id,
            product_name: product.name,
            product_image: product.image_path,
            price: parseFloat(product.price),
            quantity: quantity,
            product: product  // Include full product data
          })
        }
        
        console.log('✅ Product added to cart:', product.name);
        toast.success(`${product.name} ditambahkan ke keranjang`)
        return { success: true }
      } else {
        console.error('❌ API response indicates failure:', response.data);
        throw new Error(response.data?.message || 'Gagal menambahkan ke keranjang')
      }
    } catch (error) {
      console.error('❌ Add to cart error details:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        config: error.config
      });
      const message = error.response?.data?.message || error.message || 'Gagal menambahkan ke keranjang'
      toast.error(message)
      return { success: false, error: message }
    } finally {
      loading.value = false
    }
  }

  async function updateQuantity(itemId, quantity) {
    if (quantity <= 0) {
      return await removeFromCart(itemId)
    }

    loading.value = true
    try {
      const response = await axios.put(`/api/cart/${itemId}`, {
        quantity: quantity
      })
      
      if (response.data) {
        const item = items.value.find(item => item.id === itemId)
        if (item) {
          item.quantity = quantity
        }
        
        toast.success('Keranjang diperbarui')
        return { success: true }
      } else {
        throw new Error('Gagal memperbarui keranjang')
      }
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Gagal memperbarui keranjang'
      toast.error(message)
      return { success: false, error: message }
    } finally {
      loading.value = false
    }
  }

  async function removeFromCart(itemId) {
    loading.value = true
    try {
      const response = await axios.delete(`/api/cart/${itemId}`)
      
      if (response.data) {
        items.value = items.value.filter(item => item.id !== itemId)
        toast.success('Item dihapus dari keranjang')
        return { success: true }
      } else {
        throw new Error('Gagal menghapus dari keranjang')
      }
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Gagal menghapus dari keranjang'
      toast.error(message)
      return { success: false, error: message }
    } finally {
      loading.value = false
    }
  }

  async function clearCart() {
    loading.value = true
    try {
      const response = await axios.delete('/api/cart')
      
      if (response.data) {
        items.value = []
        toast.success('Keranjang dikosongkan')
        return { success: true }
      } else {
        throw new Error('Gagal mengosongkan keranjang')
      }
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Gagal mengosongkan keranjang'
      toast.error(message)
      return { success: false, error: message }
    } finally {
      loading.value = false
    }
  }

  async function checkout() {
    loading.value = true
    try {
      const response = await axios.post('/api/checkout')
      
      if (response.data) {
        items.value = []
        toast.success('Checkout berhasil!')
        return { success: true, order: response.data.order }
      } else {
        throw new Error('Checkout gagal')
      }
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Checkout gagal'
      toast.error(message)
      return { success: false, error: message }
    } finally {
      loading.value = false
    }
  }

  // Initialize cart
  async function init() {
    if (!initialized.value) {
      await fetchCart()
    }
  }

  return {
    // State
    items,
    loading,
    initialized,
    
    // Getters
    count,
    total,
    isEmpty,
    
    // Actions
    fetchCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    checkout,
    init
  }
})
