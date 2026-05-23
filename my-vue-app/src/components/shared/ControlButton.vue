<script setup lang="ts">
import { useThemeStore } from "@/stores/themeStore";
import { useLanguageStore } from "@/stores/languageStore";
import { IconComponent } from "@/components/ui/IconSelector.vue";
import LanguageSelector from "@/components/ui/LanguageSelector.vue";

const themeStore = useThemeStore();
const languageStore = useLanguageStore();
</script>

<template>
  <!-- Language toggle -->
  <LanguageSelector />

  <!-- Dark mode toggle -->
  <button
    type="button"
    class="p-2 rounded-lg text-dark-400 hover:text-foreground hover:bg-dark-800 transition-all cursor-pointer"
    :title="
      themeStore.isDarkMode
        ? languageStore.language({ id: 'Mode terang', en: 'Switch to light mode' })
        : languageStore.language({ id: 'Mode gelap', en: 'Switch to dark mode' })
    "
    @click="themeStore.toggleTheme"
  >
    <IconComponent
      v-if="themeStore.isDarkMode"
      icon-name="Ri/RiSunLine"
      class-name="w-4 h-4"
    />
    <IconComponent
      v-else
      icon-name="Ri/RiMoonLine"
      class-name="w-4 h-4"
    />
  </button>
</template>
