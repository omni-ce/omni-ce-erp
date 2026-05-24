<script setup lang="ts">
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

function handleFile(event: Event) {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = (e) => {
      emit("change", e.target?.result as string);
    };
    reader.readAsDataURL(input.files[0]);
  }
}
</script>

<template>
  <div class="space-y-2">
    <div
      v-if="props.value"
      class="w-24 h-24 rounded-xl overflow-hidden border border-dark-600"
    >
      <img
        :src="props.value"
        alt="capture"
        class="w-full h-full object-cover"
      >
    </div>
    <input
      type="file"
      accept="image/*"
      capture="user"
      :disabled="props.disabled"
      class="w-full text-sm text-dark-400"
      @change="handleFile"
    >
  </div>
</template>
