import axios from "axios";

// Use relative URL for proxy in development, absolute URL for production
const isDevelopment = import.meta.env.MODE === 'development'
axios.defaults.baseURL = isDevelopment ? "" : "http://localhost:8000"; // backend Laravel
axios.defaults.withCredentials = true; // penting untuk kirim cookie

// Request interceptor untuk handle CSRF token
axios.interceptors.request.use(async (config) => {
  // Get CSRF token dari cookie
  const token = getCookie('XSRF-TOKEN')
  
  console.log('🔐 Axios request:', {
    url: config.url,
    method: config.method,
    hasXSRFToken: !!token,
    cookies: document.cookie,
    headers: config.headers
  })
  
  if (token) {
    config.headers['X-XSRF-TOKEN'] = decodeURIComponent(token)
  }
  
  return config
}, (error) => {
  return Promise.reject(error)
})

// Add development mode error handling
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    // In development, if backend is not available, log it but don't crash
    if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK') {
      console.warn('Backend server not available:', error.message);
      // Return a rejected promise with a user-friendly message
      return Promise.reject({
        ...error,
        message: 'Backend server is not available',
        isNetworkError: true
      });
    }
    return Promise.reject(error);
  }
);

// Helper function to get cookie value
function getCookie(name) {
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) {
    return parts.pop().split(';').shift()
  }
  return null
}

// Helper function to get CSRF cookie
async function getCsrfCookie() {
  try {
    await axios.get('/sanctum/csrf-cookie')
    console.log('✅ CSRF cookie obtained')
  } catch (error) {
    console.error('❌ Failed to get CSRF cookie:', error)
  }
}

// Auto-initialize CSRF cookie when module loads
getCsrfCookie()

export default axios;
