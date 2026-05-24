<script setup lang="ts">
import { cn } from "@/lib/utils";

const props = withDefaults(
  defineProps<{
    checked?: boolean;
    disabled?: boolean;
    class?: string;
  }>(),
  {
    checked: false,
    disabled: false,
    class: "",
  },
);

const emit = defineEmits<{
  (e: "update:checked", val: boolean): void;
}>();

function toggle() {
  if (!props.disabled) {
    emit("update:checked", !props.checked);
  }
}
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="props.checked"
    :disabled="props.disabled"
    :class="
      cn(
        'peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-transparent transition-colors focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
        props.checked ? 'bg-accent-500' : 'bg-dark-600',
        props.class,
      )
    "
    @click="toggle"
  >
    <span
      :class="
        cn(
          'pointer-events-none block h-4 w-4 rounded-full bg-white shadow-lg ring-0 transition-transform',
          props.checked ? 'translate-x-4' : 'translate-x-0',
        )
      "
    />
  </button>
</template>
