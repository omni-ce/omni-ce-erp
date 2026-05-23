<script setup lang="ts">
import { watch, onMounted } from "vue";
import PWABadge from "@/components/PWABadge.vue";
import { useThemeStore } from "@/stores/themeStore";

const themeStore = useThemeStore();

const syncTheme = (isDark: boolean) => {
  const root = document.documentElement;
  if (isDark) {
    root.removeAttribute("data-theme");
  } else {
    root.setAttribute("data-theme", "light");
  }
};

onMounted(() => {
  syncTheme(themeStore.isDarkMode);
});

watch(
  () => themeStore.isDarkMode,
  (newVal) => {
    syncTheme(newVal);
  },
);
</script>

<template>
  <RouterView />
  <PWABadge />
</template>
