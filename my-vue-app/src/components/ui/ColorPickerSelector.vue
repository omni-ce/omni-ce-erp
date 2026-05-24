<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    value?: string;
    disabled?: boolean;
    class?: string;
  }>(),
  {
    value: "#4f46e5",
    disabled: false,
    class: "",
  },
);

const emit = defineEmits<{
  (e: "change", val: string): void;
}>();

function handleChange(event: Event) {
  emit("change", (event.target as HTMLInputElement).value);
}
</script>

<template>
  <div class="flex items-center gap-3">
    <input
      type="color"
      :value="props.value"
      :disabled="props.disabled"
      class="w-10 h-10 rounded-lg border border-dark-600 cursor-pointer bg-transparent"
      @input="handleChange"
    >
    <input
      type="text"
      :value="props.value"
      :disabled="props.disabled"
      class="flex-1 px-4 py-2.5 bg-dark-900 border border-dark-600 rounded-lg text-foreground text-sm"
      @change="handleChange"
    >
  </div>
</template>
