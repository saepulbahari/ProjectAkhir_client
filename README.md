# E-Commerce Frontend Application

Aplikasi e-commerce frontend menggunakan Vue.js 3, Vue Router, Tailwind CSS, dan DaisyUI yang terhubung dengan Laravel API backend.

## 🚀 Fitur Utama

### 🏠 Homepage

- **Tampilan Produk**: Grid layout responsif untuk menampilkan produk
- **Pencarian Real-time**: Search dengan debounce untuk performa optimal
- **Filter Kategori**: Filter berdasarkan kategori produk dari API
- **Filter Harga**: Range harga minimum dan maksimum
- **Sorting**: Urutkan berdasarkan harga, nama, atau tanggal
- **Load More**: Pagination dengan tombol "Muat Lebih Banyak"

### 🛒 Keranjang Belanja

- **Add to Cart**: Tambah produk ke keranjang via Laravel API
- **Cart Management**: Lihat, edit, dan hapus item dari keranjang
- **API Integration**: Sinkronisasi dengan backend database
- **Local Storage Fallback**: Fallback jika API tidak tersedia

### 🔍 Detail Produk

- **Modal Detail**: Popup modal dengan informasi lengkap produk
- **Gallery**: Multiple gambar produk
- **Quantity Selector**: Pilih jumlah sebelum add to cart
- **Stock Information**: Informasi stok real-time dari database
- **Rating & Reviews**: Tampilan rating dan jumlah ulasan

### 🔐 Authentication

- **Login**: Form login dengan Laravel Sanctum
- **Register**: Form registrasi akun baru
- **Token Management**: Auto-handle JWT token
- **Session Management**: Persistent login state

## 🔗 API Integration

### Backend Requirements

Pastikan Laravel backend berjalan di `http://localhost:8000` dengan endpoints:

```
GET  /api/categories     - Kategori produk
GET  /api/products       - List produk dengan filter & pagination
POST /api/cart           - Tambah item ke keranjang
GET  /api/cart           - Ambil data keranjang user
DELETE /api/cart/{id}    - Hapus item dari keranjang
GET  /api/user           - Data user yang login
POST /api/login          - Login user
POST /api/register       - Register user baru
POST /api/logout         - Logout user
GET  /sanctum/csrf-cookie - CSRF token untuk Sanctum
```

### Data Flow

1. **Categories**: Dimuat dari `/api/categories` saat component mounted
2. **Products**: Dimuat dari `/api/products` dengan parameter filter
3. **Cart**: Sinkronisasi real-time dengan database via API
4. **Authentication**: Laravel Sanctum untuk secure API access

## 🛠️ Tech Stack

- **Vue.js 3** - Composition API
- **Vue Router** - SPA routing
- **Axios** - HTTP client dengan interceptors
- **Tailwind CSS** - Utility-first styling
- **DaisyUI** - Pre-built components
- **Vite** - Fast build tool

## 📦 Setup & Installation

1. **Install Dependencies**

   ```bash
   npm install
   ```

2. **Environment Configuration**

   ```bash
   # .env file:
   VITE_API_URL=http://localhost:8000
   ```

3. **Start Development Server**

   ```bash
   npm run dev
   ```

4. **Pastikan Laravel Backend Running**
   ```bash
   # Di direktori Laravel:
   php artisan serve --port=8000
   ```

## 🎯 Debugging Features

### Console Logging

Aplikasi menyediakan detailed logging:

```javascript
🚀 Home component mounted
🔗 API Base URL: http://localhost:8000
🔄 Loading categories from API...
✅ Categories loaded: 5
🔄 Loading products from API...
✅ Products loaded: 12 of 50
🛒 Adding to cart: Product Name
✅ Added to cart successfully
```

### Error Handling

- **Network Errors**: Auto-fallback ke demo data
- **API Errors**: Toast notifications dengan pesan user-friendly
- **Validation Errors**: Tampilan inline di form
- **Authentication Errors**: Auto-redirect ke login

## 📱 Responsive Design

- **Mobile**: 1 kolom grid, hamburger menu
- **Tablet**: 2 kolom grid
- **Desktop**: 3-4 kolom grid, full navigation
- **Search**: Adaptive input width

## 🔧 API Integration Details

### Request Interceptor

- Auto-attach Bearer token dari localStorage
- Add X-Requested-With header
- Debug logging untuk development

### Response Interceptor

- Handle 401 unauthorized
- Parse error responses
- Success logging

### Error Scenarios

1. **Backend Not Running**: Fallback ke demo data
2. **Network Issues**: Retry dengan exponential backoff
3. **Invalid Token**: Auto-redirect ke login
4. **Validation Errors**: Display form errors

## 🚨 Troubleshooting

### Common Issues

1. **"Network Error" di Console**

   - Check Laravel backend running di port 8000
   - Verify CORS configuration di `config/cors.php`

2. **"404 Not Found" untuk API**

   - Check routes di `routes/api.php`
   - Verify endpoint URLs match

3. **"Unauthenticated" Errors**

   - Clear localStorage: `localStorage.clear()`
   - Check Sanctum configuration

4. **CORS Errors**
   - Update `config/cors.php` di Laravel
   - Add frontend URL ke `paths` dan `allowed_origins`

### Debugging Steps

1. Open browser DevTools (F12)
2. Check Console untuk API logs
3. Check Network tab untuk request/response
4. Verify localStorage untuk auth token

## 🔮 Next Steps

Setelah aplikasi berjalan, Anda bisa:

1. Add more product filters
2. Implement checkout process
3. Add user profile management
4. Create admin dashboard
5. Add product reviews system

## 📞 Support

Check console logs dan network requests di DevTools untuk troubleshooting. Aplikasi menyediakan comprehensive logging untuk debugging.
