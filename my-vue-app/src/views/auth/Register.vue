<script setup lang="ts">
import { ref } from "vue";
import { RouterLink, useRouter } from "vue-router";
import { useLanguageStore } from "@/stores/languageStore";
import { useSettingStore } from "@/stores/settingStore";
import { IconComponent } from "@/components/shared/IconSelector.vue";

const router = useRouter();
const { language } = useLanguageStore();
const settingStore = useSettingStore();

const appName = ref(settingStore.getSetting("app_name", "Base Project"));

const formData = ref({
  name: "",
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
});
const isLoading = ref(false);
const error = ref<string | null>(null);

const handleSubmit = async () => {
  error.value = null;

  if (formData.value.password !== formData.value.confirmPassword) {
    error.value = "auth_password_mismatch";
    return;
  }

  isLoading.value = true;

  try {
    // TODO: Implement register API call
    // const response = await authService.register(formData.value);
    router.replace("/login");
  } catch {
    error.value = "error.server.unknownError";
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <div class="flex flex-col items-center px-4 animate-fade-in">
    <!-- Logo & Brand -->
    <RouterLink to="/">
      <div class="flex items-center gap-3 mb-8">
        <div class="relative">
          <svg
            width="48"
            height="48"
            viewBox="0 0 28 28"
            fill="none"
            class="w-12 h-12"
          >
            <path
              d="M14 2L26 8v12l-12 6L2 20V8l12-6z"
              fill="#0fff87"
              stroke="#0fff87"
              stroke-width="1.5"
              stroke-linejoin="round"
            />
            <path
              d="M14 8v12M8 14h12"
              stroke="#0b132b"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>
        </div>
        <div>
          <h1 class="text-2xl font-bold text-foreground tracking-tight">
            {{ appName }}
          </h1>
          <p class="text-xs text-dark-400">
            {{ language("auth_create_account") }}
          </p>
        </div>
      </div>
    </RouterLink>

    <!-- Register Card -->
    <div class="w-full max-w-md">
      <div
        class="bg-dark-900 border border-dark-600/40 rounded-3xl p-8 shadow-[0_2px_48px_rgba(205,208,223,0.05)]"
      >
        <!-- Header -->
        <div class="flex items-center gap-2 mb-6">
          <IconComponent
            icon-name="Ri/RiUserAddLine"
            class-name="w-4 h-4 text-dark-300"
          />
          <span class="text-sm text-dark-400">
            {{ language("auth_create_account") }}
          </span>
        </div>

        <!-- Error -->
        <div
          v-if="error"
          class="bg-neon-red/10 border border-neon-red/20 rounded-lg px-4 py-3 mb-4"
        >
          <p class="text-sm text-neon-red">
            {{ language(error) }}
          </p>
        </div>

        <form
          class="space-y-4"
          @submit.prevent="handleSubmit"
        >
          <!-- Full Name -->
          <div>
            <label class="block text-sm font-medium text-dark-300 mb-2">
              {{ language("auth_full_name") }}
            </label>
            <input
              v-model="formData.name"
              type="text"
              autocomplete="name"
              required
              :disabled="isLoading"
              class="w-full px-4 py-3 bg-dark-800 border border-dark-600/40 rounded-xl text-foreground placeholder-dark-400 focus:outline-none focus:border-accent-500/50 focus:ring-1 focus:ring-accent-500/20 transition-all disabled:opacity-50"
              :placeholder="language('auth_full_name')"
            >
          </div>

          <!-- Username -->
          <div>
            <label class="block text-sm font-medium text-dark-300 mb-2">
              {{ language("auth_username") }}
            </label>
            <input
              v-model="formData.username"
              type="text"
              autocomplete="username"
              required
              :disabled="isLoading"
              class="w-full px-4 py-3 bg-dark-800 border border-dark-600/40 rounded-xl text-foreground placeholder-dark-400 focus:outline-none focus:border-accent-500/50 focus:ring-1 focus:ring-accent-500/20 transition-all disabled:opacity-50"
              :placeholder="language('auth_username')"
            >
          </div>

          <!-- Email -->
          <div>
            <label class="block text-sm font-medium text-dark-300 mb-2">
              {{ language("auth_email") }}
            </label>
            <input
              v-model="formData.email"
              type="email"
              autocomplete="email"
              required
              :disabled="isLoading"
              class="w-full px-4 py-3 bg-dark-800 border border-dark-600/40 rounded-xl text-foreground placeholder-dark-400 focus:outline-none focus:border-accent-500/50 focus:ring-1 focus:ring-accent-500/20 transition-all disabled:opacity-50"
              :placeholder="language('auth_email')"
            >
          </div>

          <!-- Password -->
          <div>
            <label class="block text-sm font-medium text-dark-300 mb-2">
              {{ language("auth_password") }}
            </label>
            <input
              v-model="formData.password"
              type="password"
              autocomplete="new-password"
              required
              :disabled="isLoading"
              class="w-full px-4 py-3 bg-dark-800 border border-dark-600/40 rounded-xl text-foreground placeholder-dark-400 focus:outline-none focus:border-accent-500/50 focus:ring-1 focus:ring-accent-500/20 transition-all disabled:opacity-50"
              :placeholder="language('auth_password')"
            >
          </div>

          <!-- Confirm Password -->
          <div>
            <label class="block text-sm font-medium text-dark-300 mb-2">
              {{ language("auth_confirm_password") }}
            </label>
            <input
              v-model="formData.confirmPassword"
              type="password"
              autocomplete="new-password"
              required
              :disabled="isLoading"
              class="w-full px-4 py-3 bg-dark-800 border border-dark-600/40 rounded-xl text-foreground placeholder-dark-400 focus:outline-none focus:border-accent-500/50 focus:ring-1 focus:ring-accent-500/20 transition-all disabled:opacity-50"
              :placeholder="language('auth_confirm_password')"
            >
          </div>

          <!-- Submit -->
          <button
            type="submit"
            :disabled="isLoading"
            class="w-full py-3 px-4 bg-accent-500 hover:bg-accent-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-full transition-all duration-200 hover:shadow-lg hover:shadow-accent-500/25 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
          >
            <template v-if="isLoading">
              <div
                class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
              />
              <span>{{ language("auth_registering") }}</span>
            </template>
            <template v-else>
              <IconComponent
                icon-name="Ri/RiUserAddLine"
                class-name="w-4 h-4"
              />
              <span>{{ language("auth_register") }}</span>
            </template>
          </button>
        </form>

        <!-- Footer -->
        <div class="mt-6 pt-5 border-t border-dark-600/30">
          <p class="text-center text-xs text-dark-400">
            {{ language("auth_already_have_account") }}
            <RouterLink
              to="/login"
              class="text-accent-500 hover:text-accent-400 transition-colors font-medium"
            >
              {{ language("auth_sign_in") }}
            </RouterLink>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
