import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'

// Public pages
import Home from '../pages/Home.vue'
import ProductDetail from '../pages/ProductDetail.vue'
import Login from '../pages/Login.vue'
import Register from '../pages/Register.vue'
import NotFound from '../pages/NotFound.vue'

// Protected pages
import UserDashboard from '../pages/UserDashboard.vue'
import Profile from '../pages/Profile.vue'
import MyOrders from '../pages/MyOrders.vue'
import Checkout from '../pages/Checkout.vue'
import Cart from '../pages/Cart.vue'

// Admin pages
import AdminDashboard from '../pages/AdminDashboard.vue'
import AdminUsers from '../pages/AdminUsers.vue'
import Orders from '../pages/Orders.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: { title: 'Home' }
  },
  {
    path: '/product/:id',
    name: 'ProductDetail',
    component: ProductDetail,
    meta: { title: 'Product Detail' }
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { title: 'Login' }
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: { title: 'Register' }
  },
  {
    path: '/cart',
    name: 'Cart',
    component: Cart,
    meta: {
      requiresAuth: true,
      title: 'Shopping Cart'
    }
  },
  {
    path: '/checkout',
    name: 'Checkout',
    component: Checkout,
    meta: {
      requiresAuth: true,
      title: 'Checkout'
    }
  },
  {
    path: '/dashboard',
    name: 'UserDashboard',
    component: UserDashboard,
    meta: {
      requiresAuth: true,
      title: 'Dashboard'
    }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: Profile,
    meta: {
      requiresAuth: true,
      title: 'Profile'
    }
  },
  {
    path: '/my-orders',
    name: 'MyOrders',
    component: MyOrders,
    meta: {
      requiresAuth: true,
      title: 'My Orders'
    }
  },
  // Admin routes
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: AdminDashboard,
    meta: {
      requiresAuth: true,
      requiresAdmin: true,
      title: 'Admin Dashboard'
    }
  },
  {
    path: '/admin/users',
    name: 'AdminUsers',
    component: AdminUsers,
    meta: {
      requiresAuth: true,
      requiresAdmin: true,
      title: 'User Management'
    }
  },
  {
    path: '/admin/orders',
    name: 'Orders',
    component: Orders,
    meta: {
      requiresAuth: true,
      requiresAdmin: true,
      title: 'Order Management'
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFound,
    meta: { title: 'Page Not Found' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Navigation guards
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  
  // Development mode bypass
  const isDev = import.meta.env.MODE === 'development'
  
  // Set page title
  document.title = to.meta.title || 'My App'
  
  console.log('🚀 Router navigation:', {
    to: to.path,
    requiresAuth: to.meta.requiresAuth,
    requiresAdmin: to.meta.requiresAdmin,
    isAuthenticated: authStore.isAuthenticated,
    isAdmin: authStore.isAdmin,
    currentUser: authStore.currentUser
  })
  
  // Check authentication
  if (to.meta.requiresAuth) {
    if (!authStore.isAuthenticated) {
      console.log('❌ Authentication required but user not authenticated')
      next({ name: 'Login' })
      return
    }
    
    // Check admin access
    if (to.meta.requiresAdmin) {
      if (!authStore.isAdmin) {
        console.log('❌ Admin access denied:', {
          userEmail: authStore.currentUser?.email,
          isAdmin: authStore.isAdmin,
          userRole: authStore.userRole
        })
        next({ name: 'Home' })
        return
      }
      console.log('✅ Admin access granted:', {
        userEmail: authStore.currentUser?.email,
        isAdmin: authStore.isAdmin,
        userRole: authStore.userRole
      })
    }
  }
  
  next()
})

export default router
