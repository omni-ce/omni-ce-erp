<script setup lang="ts">
import { watch } from "vue";
import PWABadge from "@/components/PWABadge.vue";
import { useThemeStore } from "@/stores/themeStore";

const themeStore = useThemeStore();

watch(
  () => themeStore.isDarkMode,
  (isDark) => {
    const root = document.documentElement;
    if (isDark) {
      root.removeAttribute("data-theme");
      root.classList.add("dark");
    } else {
      root.setAttribute("data-theme", "light");
      root.classList.remove("dark");
    }
  },
  { immediate: true },
);
</script>

<template>
  <RouterView />
  <PWABadge />
</template>
