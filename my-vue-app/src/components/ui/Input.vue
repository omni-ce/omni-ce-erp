<script setup lang="ts">
import { cn } from "@/lib/utils";

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    class?: string;
    type?: string;
    modelValue?: string | number;
  }>(),
  {
    class: "",
    type: "text",
    modelValue: undefined,
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", val: string): void;
}>();

function onInput(event: Event) {
  emit("update:modelValue", (event.target as HTMLInputElement).value);
}
</script>

<template>
  <input
    :type="props.type"
    :value="props.modelValue"
    :class="
      cn(
        'w-full px-4 py-2.5 bg-dark-900 border border-dark-600 rounded-lg text-foreground placeholder-dark-400 focus:outline-none focus:border-accent-500 focus:ring-1 focus:ring-accent-500/30 transition-all text-sm disabled:opacity-50',
        props.class,
      )
    "
    v-bind="$attrs"
    @input="onInput"
  >
</template>
