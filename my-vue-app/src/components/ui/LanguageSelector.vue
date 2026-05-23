<script setup lang="ts">
import { ref, computed } from "vue";
import { useThemeStore } from "@/stores/themeStore";
import { useLanguageStore, SUPPORTED_LANGUAGES } from "@/stores/languageStore";
import { IconComponent } from "./IconSelector.vue";
import Flag from "@/components/shared/Flag.vue";
import { arrayLanguages } from "@/lib/world";

interface Props {
  className?: string;
}

const props = withDefaults(defineProps<Props>(), {
  className: ""
});

const themeStore = useThemeStore();
const languageStore = useLanguageStore();

const showDropdown = ref(false);

const getCountryForLanguage = (langKey: string) => {
  return arrayLanguages.find((c) => c.key === langKey);
};

const currentCountry = computed(() => {
  return getCountryForLanguage(languageStore.languageCode);
});
</script>

<template>
  <!-- Layout for 2 or fewer languages -->
  <button
    v-if="SUPPORTED_LANGUAGES.length <= 2"
    type="button"
    class="flex items-center gap-1.5 px-3 py-1.5 text-xs text-dark-400 hover:text-foreground hover:bg-dark-800 rounded-lg transition-all"
    :class="className"
    :title="
      languageStore.language({
        id: 'Ganti bahasa',
        en: 'Switch language',
      })
    "
    @click="languageStore.toggleLanguage"
  >
    <Flag
      v-if="currentCountry"
      :code="currentCountry.flag"
      class="h-3.5 w-5 rounded-xs"
    />
    <IconComponent
      v-else
      icon-name="Ri/RiTranslate2"
      class-name="w-3.5 h-3.5"
    />
    <span class="uppercase font-medium text-xs">{{ languageStore.languageCode }}</span>
  </button>

  <!-- Dropdown layout for 3 or more languages -->
  <div
    v-else
    class="language-selector relative"
    :class="className"
    @mouseenter="showDropdown = true"
    @mouseleave="showDropdown = false"
  >
    <button
      type="button"
      class="flex items-center gap-2 rounded-lg border px-3 py-2 transition-colors"
      :class="
        themeStore.isDarkMode
          ? 'border-gray-600 bg-gray-800 text-gray-100 hover:bg-gray-700'
          : 'border-gray-300 bg-white text-gray-800 hover:bg-gray-50'
      "
    >
      <Flag
        v-if="currentCountry"
        :code="currentCountry.flag"
        class="h-4 w-6 rounded-xs"
      />
      <span
        v-else
        class="text-sm"
      >🌐</span>
      <span class="text-sm font-medium">
        {{ languageStore.languageCode.toUpperCase() }}
      </span>
    </button>

    <div
      v-if="showDropdown"
      class="absolute top-full right-0 z-50 min-w-40 rounded-lg border py-2 shadow-lg"
      :class="
        themeStore.isDarkMode
          ? 'border-gray-700 bg-gray-800'
          : 'border-gray-200 bg-white'
      "
    >
      <button
        v-for="langKey in SUPPORTED_LANGUAGES"
        :key="langKey"
        type="button"
        class="flex w-full items-center gap-3 px-4 py-2 text-left transition-colors"
        :class="
          languageStore.languageCode === langKey
            ? 'bg-blue-50 text-blue-700'
            : themeStore.isDarkMode
              ? 'text-white hover:bg-gray-700'
              : 'text-gray-800 hover:bg-gray-100'
        "
        @click="
          () => {
            languageStore.setLanguage(langKey);
            showDropdown = false;
          }
        "
      >
        <Flag
          v-if="getCountryForLanguage(langKey)"
          :code="getCountryForLanguage(langKey)!.flag"
          class="h-4 w-6 rounded-xs"
        />
        <span
          v-else
          class="text-sm"
        >🌐</span>

        <div class="flex flex-col">
          <span class="text-sm font-medium">
            {{ langKey.toUpperCase() }}
          </span>
          <span
            v-if="getCountryForLanguage(langKey)"
            class="text-xs"
            :class="themeStore.isDarkMode ? 'text-gray-400' : 'text-gray-500'"
          >
            {{ getCountryForLanguage(langKey)!.name }}
          </span>
        </div>
      </button>
    </div>
  </div>
</template>
