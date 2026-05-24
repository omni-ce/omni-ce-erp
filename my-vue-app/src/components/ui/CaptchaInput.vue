<script setup lang="ts">
import { ref } from "vue";

const props = withDefaults(
  defineProps<{
    value?: string;
    disabled?: boolean;
  }>(),
  {
    value: "",
    disabled: false,
  },
);

const emit = defineEmits<{
  (e: "change", val: string): void;
}>();

const input = ref("");

function handleInput(event: Event) {
  input.value = (event.target as HTMLInputElement).value;
  emit("change", input.value);
}
</script>

<template>
  <input
    type="text"
    :value="props.value"
    :disabled="props.disabled"
    placeholder="Enter captcha..."
    class="w-full px-4 py-2.5 bg-dark-900 border border-dark-600 rounded-lg text-foreground placeholder-dark-400 focus:outline-none focus:border-accent-500 focus:ring-1 focus:ring-accent-500/30 transition-all text-sm"
    @input="handleInput"
  >
</template>
