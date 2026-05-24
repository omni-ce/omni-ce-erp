<script setup lang="ts">
defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    src: string;
    alt: string;
    class?: string;
  }>(),
  {
    class: "",
  },
);

// In Vue app, the HOST_API is handled by the proxy or env
// For now, relative URLs are kept as-is since the API proxy handles it
</script>

<template>
  <img
    :src="props.src"
    :alt="props.alt"
    :class="props.class"
    v-bind="$attrs"
  >
</template>
