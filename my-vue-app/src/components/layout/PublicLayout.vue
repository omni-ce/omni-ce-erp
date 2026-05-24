<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from "vue";
import { useRouter, useRoute, RouterView } from "vue-router";
import { useLanguageStore } from "@/stores/languageStore";
import { useAuthStore } from "@/stores/authStore";
import { useThemeStore } from "@/stores/themeStore";
import { useSettingStore } from "@/stores/settingStore";
import ControlButton from "@/components/shared/ControlButton.vue";
import { IconComponent } from "@/components/shared/IconSelector.vue";
import version from "@/version";

const router = useRouter();
const route = useRoute();

const languageStore = useLanguageStore();
const authStore = useAuthStore();
const themeStore = useThemeStore();
const settingStore = useSettingStore();

const scrollY = ref(0);

const handleScroll = () => {
  scrollY.value = window.scrollY;
};

onMounted(() => {
  authStore.validateToken();
  window.addEventListener("scroll", handleScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
});

const isLandingPage = computed(() => route.path === "/");
const isForceLogin = computed(() =>
  settingStore.getBooleanSetting("is_force_login", false),
);

const handleLoginNavigate = () => {
  router.push(isForceLogin.value ? "/" : "/login");
};

const handleDashboardNavigate = () => {
  router.push("/app/dashboard");
};
</script>

<template>
  <div class="min-h-screen bg-dark-900 text-foreground flex flex-col">
    <!-- ─── Navbar ─────────────────────────────────────────────────── -->
    <nav
      class="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      :class="
        scrollY > 20
          ? 'bg-dark-800/90 backdrop-blur-xl border-b border-dark-600/30 shadow-lg shadow-black/10'
          : isLandingPage
            ? 'bg-transparent'
            : 'bg-dark-800 border-b border-dark-600/30'
      "
    >
      <div
        class="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between"
      >
        <div class="flex items-center gap-3">
          <svg
            width="32"
            height="32"
            viewBox="0 0 28 28"
            fill="none"
            class="w-8 h-8"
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
          <span class="font-bold text-foreground tracking-tight"> Vue-Go </span>
          <span class="text-[10px] text-dark-400 ml-1">v{{ version }}</span>
        </div>

        <div class="flex items-center gap-3">
          <!-- GitHub Link -->
          <a
            href="https://github.com/omni-ce/omni-ce-vue-go"
            target="_blank"
            rel="noopener noreferrer"
            class="hidden sm:flex items-center gap-2 px-3 py-1.5 text-xs text-dark-400 hover:text-foreground transition-colors dark:text-dark-300 dark:hover:text-white"
          >
            <IconComponent
              icon-name="Hi/HiOutlineCode"
              size="14"
            />
            GitHub
          </a>

          <!-- ControlButton (Dark/Light and Language selectors) -->
          <div class="flex items-center gap-1">
            <ControlButton />
          </div>

          <!-- User Info / Auth buttons -->
          <div
            v-if="authStore.isAuthenticated && authStore.user"
            class="flex items-center gap-2 pl-3 border-l border-dark-600 ml-2"
          >
            <button
              class="flex items-center gap-3 group text-left cursor-pointer"
              @click="handleDashboardNavigate"
            >
              <div class="text-right hidden sm:block">
                <p
                  class="text-xs font-bold text-foreground leading-tight group-hover:text-accent-500 transition-colors"
                >
                  {{ authStore.user.name }}
                </p>
                <p class="text-[10px] text-dark-400">
                  @{{ authStore.user.username }}
                </p>
              </div>
              <div
                class="w-9 h-9 rounded-xl bg-accent-500/10 border border-accent-500/20 flex items-center justify-center overflow-hidden group-hover:border-accent-500/40 transition-all"
              >
                <img
                  v-if="authStore.user.avatar"
                  :src="authStore.user.avatar"
                  :alt="authStore.user.username"
                  class="w-full h-full object-cover"
                >
                <IconComponent
                  v-else
                  icon-name="Hi/HiOutlineUser"
                  class-name="w-5 h-5 text-accent-500"
                />
              </div>
            </button>

            <button
              class="p-2 text-dark-400 hover:text-neon-red hover:bg-neon-red/10 rounded-lg transition-all cursor-pointer"
              :title="languageStore.language('shared_logout')"
              @click="authStore.logout"
            >
              <IconComponent
                icon-name="Hi/HiOutlineLogout"
                size="18"
              />
            </button>
          </div>

          <button
            v-else
            class="px-4 py-2 text-sm font-semibold bg-accent-500 hover:bg-accent-600 text-white rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-accent-500/25 active:scale-[0.98] cursor-pointer"
            @click="handleLoginNavigate"
          >
            {{ languageStore.language("shared_login") }}
          </button>
        </div>
      </div>
    </nav>

    <!-- ─── Content ────────────────────────────────────────────────── -->
    <main class="flex-1">
      <RouterView />
    </main>

    <!-- ─── Footer ─────────────────────────────────────────────────── -->
    <footer class="py-8 px-6 border-t border-dark-600/20 bg-dark-950">
      <div
        class="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4"
      >
        <div class="flex items-center gap-2">
          <svg
            width="24"
            height="24"
            viewBox="0 0 28 28"
            fill="none"
            class="w-6 h-6"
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
          <span class="text-xs text-dark-400">Vue-Go v{{ version }}</span>
        </div>
        <div class="flex items-center gap-4 text-xs text-dark-400">
          <a
            href="https://github.com/jefripunza"
            target="_blank"
            rel="noopener noreferrer"
            class="hover:text-accent-500 transition-colors"
          >
            @jefripunza
          </a>
          <span class="text-dark-600">·</span>
          <span>Initiator of Open Source</span>
        </div>
      </div>
    </footer>
  </div>
</template>
