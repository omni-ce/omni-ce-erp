<script setup lang="ts">
import { cn } from "@/lib/utils";

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    class?: string;
    modelValue?: string | number;
  }>(),
  {
    class: "",
    modelValue: undefined,
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", val: string): void;
}>();

function onChange(event: Event) {
  emit("update:modelValue", (event.target as HTMLSelectElement).value);
}
</script>

<template>
  <select
    :value="props.modelValue"
    :class="
      cn(
        'w-full px-4 py-2.5 bg-dark-900 border border-dark-600 rounded-lg text-foreground focus:outline-none focus:border-accent-500 focus:ring-1 focus:ring-accent-500/30 transition-all text-sm disabled:opacity-50 appearance-none cursor-pointer',
        props.class,
      )
    "
    v-bind="$attrs"
    @change="onChange"
  >
    <slot />
  </select>
</template>
