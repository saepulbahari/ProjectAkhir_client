import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import ApiService from '../lib/api.js'

export const useOrdersStore = defineStore('orders', () => {
  const toast = useToast()
  
  // State
  const orders = ref([])
  const currentOrder = ref(null)
  const loading = ref(false)
  const checkoutLoading = ref(false)

  // Getters
  const orderCount = computed(() => orders.value.length)
  
  const pendingOrders = computed(() => 
    orders.value.filter(order => order.status === 'pending')
  )
  
  const completedOrders = computed(() => 
    orders.value.filter(order => order.status === 'completed')
  )

  // Actions
  async function fetchOrders(params = {}) {
    loading.value = true
    try {
      const response = await ApiService.getOrders(params)
      
      if (response.success && response.data) {
        orders.value = response.data
        return { success: true, data: response.data }
      } else {
        orders.value = []
        throw new Error(response.message || 'Gagal memuat pesanan')
      }
    } catch (error) {
      console.error('Fetch orders error:', error)
      const message = error.message || 'Gagal memuat pesanan'
      toast.error(message)
      orders.value = []
      return { success: false, error: message }
    } finally {
      loading.value = false
    }
  }

  async function fetchOrder(id) {
    loading.value = true
    try {
      const response = await ApiService.getOrder(id)
      
      if (response.success && response.data) {
        currentOrder.value = response.data
        return { success: true, data: response.data }
      } else {
        throw new Error(response.message || 'Pesanan tidak ditemukan')
      }
    } catch (error) {
      console.error('Fetch order error:', error)
      const message = error.message || 'Gagal memuat detail pesanan'
      toast.error(message)
      currentOrder.value = null
      return { success: false, error: message }
    } finally {
      loading.value = false
    }
  }

  async function createOrder(orderData) {
    checkoutLoading.value = true
    try {
      const response = await ApiService.checkout(orderData)
      
      if (response.success && response.data) {
        // Add new order to the beginning of orders array
        orders.value.unshift(response.data)
        currentOrder.value = response.data
        
        toast.success('Pesanan berhasil dibuat!')
        return { success: true, data: response.data }
      } else {
        throw new Error(response.message || 'Gagal membuat pesanan')
      }
    } catch (error) {
      console.error('Create order error:', error)
      const message = error.message || 'Gagal membuat pesanan'
      toast.error(message)
      return { success: false, error: message }
    } finally {
      checkoutLoading.value = false
    }
  }

  async function updateOrderStatus(id, status) {
    loading.value = true
    try {
      const response = await ApiService.updateOrderStatus(id, status)
      
      if (response.success) {
        // Update order in the list
        const orderIndex = orders.value.findIndex(order => order.id === id)
        if (orderIndex !== -1) {
          orders.value[orderIndex].status = status
        }
        
        // Update current order if it matches
        if (currentOrder.value && currentOrder.value.id === id) {
          currentOrder.value.status = status
        }
        
        toast.success('Status pesanan diperbarui')
        return { success: true }
      } else {
        throw new Error(response.message || 'Gagal memperbarui status pesanan')
      }
    } catch (error) {
      console.error('Update order status error:', error)
      const message = error.message || 'Gagal memperbarui status pesanan'
      toast.error(message)
      return { success: false, error: message }
    } finally {
      loading.value = false
    }
  }

  async function processPayment(orderId, paymentData) {
    loading.value = true
    try {
      const response = await ApiService.processPayment(orderId, paymentData)
      
      if (response.success) {
        // Update order status to paid
        const orderIndex = orders.value.findIndex(order => order.id === orderId)
        if (orderIndex !== -1) {
          orders.value[orderIndex].payment_status = 'paid'
          orders.value[orderIndex].status = 'processing'
        }
        
        if (currentOrder.value && currentOrder.value.id === orderId) {
          currentOrder.value.payment_status = 'paid'
          currentOrder.value.status = 'processing'
        }
        
        toast.success('Pembayaran berhasil diproses!')
        return { success: true, data: response.data }
      } else {
        throw new Error(response.message || 'Pembayaran gagal')
      }
    } catch (error) {
      console.error('Payment error:', error)
      const message = error.message || 'Pembayaran gagal'
      toast.error(message)
      return { success: false, error: message }
    } finally {
      loading.value = false
    }
  }

  // Helper functions
  function getOrderById(id) {
    return orders.value.find(order => order.id === id)
  }

  function clearCurrentOrder() {
    currentOrder.value = null
  }

  function clearOrders() {
    orders.value = []
    currentOrder.value = null
  }

  return {
    // State
    orders,
    currentOrder,
    loading,
    checkoutLoading,
    
    // Getters
    orderCount,
    pendingOrders,
    completedOrders,
    
    // Actions
    fetchOrders,
    fetchOrder,
    createOrder,
    updateOrderStatus,
    processPayment,
    
    // Helpers
    getOrderById,
    clearCurrentOrder,
    clearOrders
  }
})
