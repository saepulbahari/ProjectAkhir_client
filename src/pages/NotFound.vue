<template>
  <div
    class="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8"
  >
    <div class="max-w-md w-full text-center">
      <!-- 404 Illustration -->
      <div class="text-9xl font-bold text-blue-600 mb-6">404</div>

      <!-- Error Message -->
      <h1 class="text-3xl font-bold text-gray-900 mb-4">
        Halaman Tidak Ditemukan
      </h1>

      <p class="text-lg text-gray-600 mb-8">
        Maaf, halaman yang Anda cari tidak dapat ditemukan. Mungkin halaman
        tersebut telah dipindahkan atau tidak pernah ada.
      </p>

      <!-- Action Buttons -->
      <div class="space-y-4">
        <router-link
          to="/"
          class="w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors inline-block"
        >
          Kembali ke Beranda
        </router-link>

        <button
          @click="goBack"
          class="w-full bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
        >
          Kembali ke Halaman Sebelumnya
        </button>
      </div>

      <!-- Additional Help -->
      <div class="mt-8 text-sm text-gray-500">
        <p>
          Jika Anda yakin ini adalah kesalahan, silakan hubungi tim dukungan
          kami.
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from "vue-router";

const router = useRouter();

const goBack = () => {
  if (window.history.length > 1) {
    router.go(-1);
  } else {
    router.push("/");
  }
};
</script>
