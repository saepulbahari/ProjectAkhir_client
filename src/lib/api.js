import axios from 'axios'

class ApiService {
  constructor() {
    this.baseURL = 'http://localhost:8000'
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 10000,
      withCredentials: true, // CRUCIAL: Enable cookies/session
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest' // Required for Laravel
      }
    })

    // Request interceptor untuk handle CSRF token
    this.client.interceptors.request.use(async (config) => {
      // Get CSRF token dari cookie
      const token = this.getCookie('XSRF-TOKEN')

      if (token) {
        config.headers['X-XSRF-TOKEN'] = decodeURIComponent(token)
      }

      return config
    }, (error) => {
      return Promise.reject(error)
    })

    // Response interceptor untuk handle 419 errors
    this.client.interceptors.response.use(
      (response) => response.data,
      async (error) => {
        if (error.response?.status === 419) {
          console.log('CSRF token expired, refreshing...')

          // Get new CSRF cookie
          await this.getCsrfCookie()

          // Retry original request
          const originalRequest = error.config
          return this.client.request(originalRequest)
        }

        if (error.response?.status === 401) {
          // Handle unauthorized - redirect to login
          window.location.href = '/login'
        }

        if (error.response) {
          return Promise.reject(error.response.data)
        }
        return Promise.reject({ message: 'Network error' })
      }
    )
  }

  // Helper function to get CSRF cookie
  async getCsrfCookie() {
    try {
      await axios.get(`${this.baseURL}/sanctum/csrf-cookie`, {
        withCredentials: true
      })
      console.log('CSRF cookie refreshed')
    } catch (error) {
      console.error('Failed to get CSRF cookie:', error)
    }
  }

  // Helper function to get cookie value
  getCookie(name) {
    const value = `; ${document.cookie}`
    const parts = value.split(`; ${name}=`)
    if (parts.length === 2) {
      return parts.pop().split(';').shift()
    }
    return null
  }



  // Products
  async getProducts(params = {}) {
    try {
      const response = await this.client.get('/api/products', { params })
      return response
    } catch (error) {
      throw error
    }
  }

  async getProduct(id) {
    try {
      const response = await this.client.get(`/api/products/${id}`)
      return response
    } catch (error) {
      throw error
    }
  }

  // Categories
  async getCategories() {
    try {
      const response = await this.client.get('/api/categories')
      return response
    } catch (error) {
      throw error
    }
  }

  // Auth - Enhanced with CSRF handling
  async login(credentials) {
    try {
      // Always get CSRF cookie before login
      await this.getCsrfCookie()
      
      const response = await this.client.post('/api/auth/login', credentials)
      return response
    } catch (error) {
      throw error
    }
  }

  async register(userData) {
    try {
      await this.getCsrfCookie()
      const response = await this.client.post('/api/auth/register', userData)
      return response
    } catch (error) {
      throw error
    }
  }

  async logout() {
    try {
      const response = await this.client.post('/api/auth/logout')
      return response
    } catch (error) {
      throw error
    }
  }

  async checkAuth() {
    try {
      // Since backend doesn't have user endpoint, we'll try to get profile
      // If this fails, we assume user is not authenticated
      const response = await this.client.get('/api/profile')
      return response
    } catch (error) {
      throw error
    }
  }

  // Cart
  async getCart() {
    try {
      const response = await this.client.get('/api/cart')
      return response
    } catch (error) {
      throw error
    }
  }

  async addToCart(productId, quantity = 1) {
    try {
      const response = await this.client.post('/api/cart', {
        product_id: productId,
        quantity
      })
      return response
    } catch (error) {
      throw error
    }
  }

  async updateCartItem(itemId, quantity) {
    try {
      const response = await this.client.put(`/api/cart/${itemId}`, {
        quantity
      })
      return response
    } catch (error) {
      throw error
    }
  }

  async removeFromCart(itemId) {
    try {
      const response = await this.client.delete(`/api/cart/${itemId}`)
      return response
    } catch (error) {
      throw error
    }
  }

  async clearCart() {
    try {
      const response = await this.client.delete('/api/cart')
      return response
    } catch (error) {
      throw error
    }
  }

  // Orders & Checkout
  async checkout(orderData) {
    try {
      const response = await this.client.post('/api/orders', orderData)
      return response
    } catch (error) {
      throw error
    }
  }

  async getOrders(params = {}) {
    try {
      const response = await this.client.get('/api/orders', { params })
      return response
    } catch (error) {
      throw error
    }
  }

  async getOrder(id) {
    try {
      const response = await this.client.get(`/api/orders/${id}`)
      return response
    } catch (error) {
      throw error
    }
  }

  async updateOrderStatus(id, status) {
    try {
      const response = await this.client.put(`/api/orders/${id}/status`, {
        status
      })
      return response
    } catch (error) {
      throw error
    }
  }

  // Payment
  async processPayment(orderId, paymentData) {
    try {
      const response = await this.client.post(`/api/orders/${orderId}/payment`, paymentData)
      return response
    } catch (error) {
      throw error
    }
  }

  // User Profile and Auth Check
  async getProfile() {
    try {
      const response = await this.client.get('/api/user/profile')
      return response
    } catch (error) {
      throw error
    }
  }

  async checkAuth() {
    try {
      const response = await this.client.get('/api/auth/check')
      return response
    } catch (error) {
      throw error
    }
  }

  async getMe() {
    try {
      const response = await this.client.get('/api/auth/me')
      return response
    } catch (error) {
      throw error
    }
  }

  async updateProfile(profileData) {
    try {
      const response = await this.client.put('/api/profile', profileData)
      return response
    } catch (error) {
      throw error
    }
  }

  // Admin endpoints
  get admin() {
    return {
      // Stats
      getStats: async () => {
        try {
          const response = await this.client.get('/api/admin/stats')
          return response
        } catch (error) {
          throw error
        }
      },

      // Users
      getUsers: async (params = {}) => {
        try {
          const response = await this.client.get('/api/admin/users', { params })
          return response
        } catch (error) {
          throw error
        }
      },

      createUser: async (userData) => {
        try {
          const response = await this.client.post('/api/admin/users', userData)
          return response
        } catch (error) {
          throw error
        }
      },

      updateUser: async (userId, userData) => {
        try {
          const response = await this.client.put(`/api/admin/users/${userId}`, userData)
          return response
        } catch (error) {
          throw error
        }
      },

      deleteUser: async (userId) => {
        try {
          const response = await this.client.delete(`/api/admin/users/${userId}`)
          return response
        } catch (error) {
          throw error
        }
      },

      // Categories
      getCategories: async (params = {}) => {
        try {
          const response = await this.client.get('/api/admin/categories', { params })
          return response
        } catch (error) {
          throw error
        }
      },

      createCategory: async (categoryData) => {
        try {
          const response = await this.client.post('/api/admin/categories', categoryData)
          return response
        } catch (error) {
          throw error
        }
      },

      updateCategory: async (categoryId, categoryData) => {
        try {
          const response = await this.client.put(`/api/admin/categories/${categoryId}`, categoryData)
          return response
        } catch (error) {
          throw error
        }
      },

      deleteCategory: async (categoryId) => {
        try {
          const response = await this.client.delete(`/api/admin/categories/${categoryId}`)
          return response
        } catch (error) {
          throw error
        }
      },

      // Products
      getProducts: async (params = {}) => {
        try {
          const response = await this.client.get('/api/admin/products', { params })
          return response
        } catch (error) {
          throw error
        }
      },

      createProduct: async (productData) => {
        try {
          const response = await this.client.post('/api/admin/products', productData)
          return response
        } catch (error) {
          throw error
        }
      },

      updateProduct: async (productId, productData) => {
        try {
          const response = await this.client.put(`/api/admin/products/${productId}`, productData)
          return response
        } catch (error) {
          throw error
        }
      },

      deleteProduct: async (productId) => {
        try {
          const response = await this.client.delete(`/api/admin/products/${productId}`)
          return response
        } catch (error) {
          throw error
        }
      },

      // Orders
      getOrders: async (params = {}) => {
        try {
          const response = await this.client.get('/api/admin/orders', { params })
          return response
        } catch (error) {
          throw error
        }
      },

      getOrder: async (orderId) => {
        try {
          const response = await this.client.get(`/api/admin/orders/${orderId}`)
          return response
        } catch (error) {
          throw error
        }
      },

      updateOrderStatus: async (orderId, statusData) => {
        try {
          const response = await this.client.put(`/api/admin/orders/${orderId}/status`, statusData)
          return response
        } catch (error) {
          throw error
        }
      }
    }
  }
}

export default new ApiService()
