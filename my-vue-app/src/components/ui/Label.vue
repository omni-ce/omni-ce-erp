<script setup lang="ts">
import { cn } from "@/lib/utils";

const props = withDefaults(
  defineProps<{
    class?: string;
    required?: boolean;
    htmlFor?: string;
  }>(),
  {
    class: "",
    required: false,
    htmlFor: undefined,
  },
);
</script>

<template>
  <label
    :for="props.htmlFor"
    :class="
      cn('block text-sm font-medium text-foreground mb-1.5', props.class)
    "
  >
    <slot />
    <span
      v-if="props.required"
      class="text-neon-red ml-1"
    >*</span>
  </label>
</template>
