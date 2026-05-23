<script setup lang="ts">
import { computed } from "vue";
import { LanguageKey } from "@/types/world";

const props = defineProps<{
  code: LanguageKey | string;
}>();

const flagSrc = computed(() => {
  const codeStr = typeof props.code === "string" ? props.code : String(props.code);
  return `/flags/${codeStr.toUpperCase()}.svg`;
});
</script>

<template>
  <img
    :src="flagSrc"
    :alt="typeof code === 'string' ? code : ''"
    class="flag-icon"
  >
</template>
