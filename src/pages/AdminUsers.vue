<template>
  <div class="min-h-screen bg-base-200">
    <!-- Admin Navbar -->
    <div class="navbar bg-primary text-primary-content shadow-lg">
      <div class="navbar-start">
        <router-link to="/admin/dashboard" class="btn btn-ghost text-xl"
          >Admin Panel</router-link
        >
      </div>

      <div class="navbar-center hidden lg:flex">
        <ul class="menu menu-horizontal px-1">
          <li>
            <router-link to="/admin/dashboard" class="text-white"
              >Dashboard</router-link
            >
          </li>
          <li>
            <router-link to="/admin/users" class="text-white font-bold"
              >Users</router-link
            >
          </li>
          <li>
            <router-link to="/admin/categories" class="text-white"
              >Categories</router-link
            >
          </li>
          <li>
            <router-link to="/admin/products" class="text-white"
              >Products</router-link
            >
          </li>
          <li>
            <router-link to="/admin/orders" class="text-white"
              >Orders</router-link
            >
          </li>
        </ul>
      </div>

      <div class="navbar-end">
        <div class="dropdown dropdown-end">
          <label tabindex="0" class="btn btn-ghost btn-circle avatar">
            <div class="w-10 rounded-full">
              <div
                class="bg-base-content bg-opacity-20 w-full h-full rounded-full flex items-center justify-center"
              >
                <span class="text-sm">{{ userInitial }}</span>
              </div>
            </div>
          </label>
          <ul
            tabindex="0"
            class="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52"
          >
            <li><a @click="viewMainSite">Lihat Website</a></li>
            <li><a @click="logout">Logout</a></li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Users Management Content -->
    <div class="container mx-auto px-4 py-8">
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-3xl font-bold text-base-content">User Management</h1>
          <p class="text-base-content/70 mt-2">
            Manage all users in the system
          </p>
        </div>
        <button @click="openCreateModal" class="btn btn-primary">
          <svg
            class="w-5 h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 6v6m0 0v6m0-6h6m-6 0H6"
            ></path>
          </svg>
          Add User
        </button>
      </div>

      <!-- Search and Filter -->
      <div class="card bg-base-100 shadow-lg mb-6">
        <div class="card-body">
          <div class="flex flex-col md:flex-row gap-4">
            <div class="form-control flex-1">
              <input
                v-model="searchTerm"
                type="text"
                placeholder="Search users..."
                class="input input-bordered"
                @input="searchUsers"
              />
            </div>
            <div class="form-control">
              <select
                v-model="filterRole"
                @change="loadUsers"
                class="select select-bordered"
              >
                <option value="">All Roles</option>
                <option value="admin">Admin</option>
                <option value="user">User</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Users Table -->
      <div class="card bg-base-100 shadow-lg">
        <div class="card-body">
          <div class="overflow-x-auto">
            <table class="table table-zebra w-full">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="loading">
                  <td colspan="6" class="text-center">
                    <span class="loading loading-spinner loading-md"></span>
                    Loading...
                  </td>
                </tr>
                <tr v-else-if="filteredUsers.length === 0">
                  <td colspan="6" class="text-center text-base-content/50">
                    No users found
                  </td>
                </tr>
                <tr v-else v-for="user in paginatedUsers" :key="user.id">
                  <td>{{ user.id }}</td>
                  <td>{{ user.name }}</td>
                  <td>{{ user.email }}</td>
                  <td>
                    <div
                      class="badge"
                      :class="
                        user.role === 'admin'
                          ? 'badge-primary'
                          : 'badge-secondary'
                      "
                    >
                      {{ user.role }}
                    </div>
                  </td>
                  <td>{{ formatDate(user.created_at) }}</td>
                  <td>
                    <div class="flex gap-2">
                      <button
                        @click="openEditModal(user)"
                        class="btn btn-sm btn-outline"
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
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          ></path>
                        </svg>
                      </button>
                      <button
                        @click="confirmDelete(user)"
                        class="btn btn-sm btn-error"
                        :disabled="user.role === 'admin'"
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
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          ></path>
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          <div class="flex justify-center mt-6" v-if="totalPages > 1">
            <div class="btn-group">
              <button
                class="btn"
                :class="{ 'btn-disabled': currentPage === 1 }"
                @click="changePage(currentPage - 1)"
              >
                «
              </button>
              <button
                v-for="page in visiblePages"
                :key="page"
                class="btn"
                :class="{ 'btn-active': page === currentPage }"
                @click="changePage(page)"
              >
                {{ page }}
              </button>
              <button
                class="btn"
                :class="{ 'btn-disabled': currentPage === totalPages }"
                @click="changePage(currentPage + 1)"
              >
                »
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Create/Edit User Modal -->
    <div class="modal" :class="{ 'modal-open': showModal }">
      <div class="modal-box w-11/12 max-w-2xl">
        <h3 class="font-bold text-lg mb-4">
          {{ isEditing ? "Edit User" : "Create New User" }}
        </h3>

        <form @submit.prevent="saveUser">
          <div class="form-control w-full mb-4">
            <label class="label">
              <span class="label-text">Name</span>
            </label>
            <input
              v-model="formData.name"
              type="text"
              placeholder="Enter name"
              class="input input-bordered w-full"
              :class="{ 'input-error': errors.name }"
              required
            />
            <label v-if="errors.name" class="label">
              <span class="label-text-alt text-error">{{
                errors.name[0]
              }}</span>
            </label>
          </div>

          <div class="form-control w-full mb-4">
            <label class="label">
              <span class="label-text">Email</span>
            </label>
            <input
              v-model="formData.email"
              type="email"
              placeholder="Enter email"
              class="input input-bordered w-full"
              :class="{ 'input-error': errors.email }"
              required
            />
            <label v-if="errors.email" class="label">
              <span class="label-text-alt text-error">{{
                errors.email[0]
              }}</span>
            </label>
          </div>

          <div class="form-control w-full mb-4" v-if="!isEditing">
            <label class="label">
              <span class="label-text">Password</span>
            </label>
            <input
              v-model="formData.password"
              type="password"
              placeholder="Enter password"
              class="input input-bordered w-full"
              :class="{ 'input-error': errors.password }"
              required
            />
            <label v-if="errors.password" class="label">
              <span class="label-text-alt text-error">{{
                errors.password[0]
              }}</span>
            </label>
          </div>

          <div class="form-control w-full mb-6">
            <label class="label">
              <span class="label-text">Role</span>
            </label>
            <select
              v-model="formData.role"
              class="select select-bordered w-full"
              :class="{ 'select-error': errors.role }"
              required
            >
              <option value="">Select role</option>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            <label v-if="errors.role" class="label">
              <span class="label-text-alt text-error">{{
                errors.role[0]
              }}</span>
            </label>
          </div>

          <div class="modal-action">
            <button type="button" @click="closeModal" class="btn">
              Cancel
            </button>
            <button
              type="submit"
              class="btn btn-primary"
              :class="{ loading: modalLoading }"
              :disabled="modalLoading"
            >
              {{ isEditing ? "Update" : "Create" }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div class="modal" :class="{ 'modal-open': showDeleteModal }">
      <div class="modal-box">
        <h3 class="font-bold text-lg">Confirm Delete</h3>
        <p class="py-4">
          Are you sure you want to delete user "{{ userToDelete?.name }}"? This
          action cannot be undone.
        </p>
        <div class="modal-action">
          <button @click="closeDeleteModal" class="btn">Cancel</button>
          <button
            @click="deleteUser"
            class="btn btn-error"
            :class="{ loading: deleteLoading }"
            :disabled="deleteLoading"
          >
            Delete
          </button>
        </div>
      </div>
    </div>

    <!-- Toast Notifications -->
    <div class="toast toast-end">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        :class="`alert alert-${toast.type}`"
      >
        <span>{{ toast.message }}</span>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth.js";
import axios from "../axios.js";

export default {
  name: "AdminUsers",
  setup() {
    const router = useRouter();
    const authStore = useAuthStore();
    const loading = ref(false);
    const modalLoading = ref(false);
    const deleteLoading = ref(false);
    const toasts = ref([]);
    const users = ref([]);
    const searchTerm = ref("");
    const filterRole = ref("");
    const showModal = ref(false);
    const showDeleteModal = ref(false);
    const isEditing = ref(false);
    const userToDelete = ref(null);
    const errors = ref({});
    const currentPage = ref(1);
    const itemsPerPage = 10;

    const userData = ref(null);

    const formData = ref({
      name: "",
      email: "",
      password: "",
      role: "",
    });

    const showToast = (message, type = "info") => {
      const id = Date.now();
      toasts.value.push({ id, message, type });
      setTimeout(() => {
        const index = toasts.value.findIndex((toast) => toast.id === id);
        if (index > -1) {
          toasts.value.splice(index, 1);
        }
      }, 3000);
    };

    const userInitial = computed(() => {
      return user.value?.name?.charAt(0).toUpperCase() || "A";
    });

    const filteredUsers = computed(() => {
      let filtered = users.value;

      if (searchTerm.value) {
        filtered = filtered.filter(
          (user) =>
            user.name.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.value.toLowerCase())
        );
      }

      if (filterRole.value) {
        filtered = filtered.filter((user) => user.role === filterRole.value);
      }

      return filtered;
    });

    const totalPages = computed(() => {
      return Math.ceil(filteredUsers.value.length / itemsPerPage);
    });

    const paginatedUsers = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage;
      const end = start + itemsPerPage;
      return filteredUsers.value.slice(start, end);
    });

    const visiblePages = computed(() => {
      const pages = [];
      const maxVisible = 5;
      let start = Math.max(1, currentPage.value - Math.floor(maxVisible / 2));
      let end = Math.min(totalPages.value, start + maxVisible - 1);

      if (end - start + 1 < maxVisible) {
        start = Math.max(1, end - maxVisible + 1);
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      return pages;
    });

    const formatDate = (date) => {
      return new Date(date).toLocaleDateString("id-ID");
    };

    const changePage = (page) => {
      if (page >= 1 && page <= totalPages.value) {
        currentPage.value = page;
      }
    };

    const searchUsers = () => {
      currentPage.value = 1;
    };

    const loadUsers = async () => {
      try {
        loading.value = true;
        console.log("🔄 Loading users data...");

        const response = await axios.get("/api/dashboard/users");

        console.log("👥 Users data:", response.data);

        if (response.data && response.data.success) {
          users.value = response.data.data || [];
          console.log(`✅ Loaded ${users.value.length} users`);
          showToast(`Berhasil memuat ${users.value.length} users`, "success");
        } else {
          throw new Error(response.data?.message || "Failed to load users");
        }
      } catch (error) {
        console.error("❌ Error loading users:", error);
        showToast("Gagal memuat data users", "error");

        // If unauthorized, redirect to login
        if (error.response?.status === 401) {
          router.push("/login");
        }
      } finally {
        loading.value = false;
      }
    };

    const openCreateModal = () => {
      isEditing.value = false;
      formData.value = {
        name: "",
        email: "",
        password: "",
        role: "",
      };
      errors.value = {};
      showModal.value = true;
    };

    const openEditModal = (user) => {
      isEditing.value = true;
      formData.value = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      };
      errors.value = {};
      showModal.value = true;
    };

    const closeModal = () => {
      showModal.value = false;
      formData.value = {
        name: "",
        email: "",
        password: "",
        role: "",
      };
      errors.value = {};
    };

    const saveUser = async () => {
      try {
        modalLoading.value = true;
        errors.value = {};
        console.log("💾 Saving user:", formData.value);

        if (isEditing.value) {
          // Update user role using new endpoint
          const response = await axios.put(
            `/api/dashboard/users/${formData.value.id}/role`,
            {
              role: formData.value.role,
            }
          );

          if (response && response.data && response.data.success) {
            console.log("✅ User role updated:", response.data);
            showToast("Role user berhasil diupdate", "success");
          } else {
            throw new Error("Failed to update user role");
          }
        } else {
          // For creating new users, we might need a different endpoint
          // For now, show a message that creation is not supported
          showToast(
            "Pembuatan user baru belum tersedia. Gunakan registrasi di frontend.",
            "info"
          );
          closeModal();
          return;
        }

        closeModal();
        loadUsers();
      } catch (error) {
        console.error("❌ Error saving user:", error);
        if (error.response?.status === 422) {
          errors.value = error.response.data.errors || {};
        } else {
          showToast("Gagal menyimpan data user", "error");
        }
      } finally {
        modalLoading.value = false;
      }
    };

    const confirmDelete = (user) => {
      userToDelete.value = user;
      showDeleteModal.value = true;
    };

    const closeDeleteModal = () => {
      showDeleteModal.value = false;
      userToDelete.value = null;
    };

    const deleteUser = async () => {
      try {
        deleteLoading.value = true;
        await api.delete(`/api/admin/users/${userToDelete.value.id}`);
        showToast("User deleted successfully", "success");
        closeDeleteModal();
        loadUsers();
      } catch (error) {
        console.error("Error deleting user:", error);
        showToast("Error deleting user", "error");
      } finally {
        deleteLoading.value = false;
      }
    };

    const viewMainSite = () => {
      router.push("/");
    };

    const logout = () => {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user_data");
      showToast("Logout berhasil", "success");
      setTimeout(() => {
        router.push("/login");
      }, 1000);
    };

    onMounted(async () => {
      console.log("🚀 AdminUsers mounted");

      // Check authentication and admin role using stateful auth
      try {
        // Ensure auth store is initialized
        if (!authStore.initialized) {
          await authStore.checkAuth();
        }

        if (!authStore.isAuthenticated) {
          console.log("❌ User not authenticated, redirecting to login");
          showToast("Silakan login terlebih dahulu", "warning");
          router.push("/login");
          return;
        }

        if (!authStore.isAdmin) {
          console.log("❌ User is not admin, redirecting to home");
          showToast("Akses ditolak. Hanya admin yang diizinkan.", "error");
          router.push("/");
          return;
        }

        console.log("✅ Admin access granted:", authStore.user?.name);

        // Load users data
        await loadUsers();
      } catch (error) {
        console.error("❌ Admin auth check failed:", error);
        showToast("Gagal memeriksa akses admin", "error");
        router.push("/login");
      }
    });

    return {
      loading,
      modalLoading,
      deleteLoading,
      users,
      filteredUsers,
      paginatedUsers,
      searchTerm,
      filterRole,
      showModal,
      showDeleteModal,
      isEditing,
      userToDelete,
      formData,
      errors,
      toasts,
      currentPage,
      totalPages,
      visiblePages,
      userInitial,
      showToast,
      formatDate,
      changePage,
      searchUsers,
      loadUsers,
      openCreateModal,
      openEditModal,
      closeModal,
      saveUser,
      confirmDelete,
      closeDeleteModal,
      deleteUser,
      viewMainSite,
      logout,
    };
  },
};
</script>
