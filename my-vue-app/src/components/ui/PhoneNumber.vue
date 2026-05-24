<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { countries } from "@/lib/world";

const props = withDefaults(
  defineProps<{
    value?: string;
    disabled?: boolean;
    class?: string;
  }>(),
  {
    value: "",
    disabled: false,
    class: "",
  },
);

const emit = defineEmits<{
  (e: "change", val: string): void;
}>();

// Parse value into country code + number
const countryCode = ref("62");
const phoneNumber = ref("");

watch(
  () => props.value,
  (val) => {
    if (val && val.startsWith("+")) {
      // Try to split: first 1-3 digits as country code
      const match = val.match(/^\+(\d{1,3})(\d*)$/);
      if (match) {
        countryCode.value = match[1] ?? "62";
        phoneNumber.value = match[2] ?? "";
      }
    }
  },
  { immediate: true },
);

const countryOptions = computed(() =>
  countries.map((c) => ({
    code: String(c.phoneCode),
    name: c.name,
    flag: c.code,
  })),
);

function emitValue() {
  emit("change", `+${countryCode.value}${phoneNumber.value}`);
}

function onCountryChange(event: Event) {
  countryCode.value = (event.target as HTMLSelectElement).value;
  emitValue();
}

function onPhoneInput(event: Event) {
  phoneNumber.value = (event.target as HTMLInputElement).value.replace(
    /\D/g,
    "",
  );
  emitValue();
}
</script>

<template>
  <div class="flex gap-2">
    <select
      :value="countryCode"
      :disabled="props.disabled"
      class="w-24 px-2 py-2.5 bg-dark-900 border border-dark-600 rounded-lg text-foreground text-sm appearance-none"
      @change="onCountryChange"
    >
      <option
        v-for="c in countryOptions"
        :key="c.code"
        :value="c.code"
      >
        +{{ c.code }}
      </option>
    </select>
    <input
      type="tel"
      :value="phoneNumber"
      :disabled="props.disabled"
      placeholder="Phone number"
      class="flex-1 px-4 py-2.5 bg-dark-900 border border-dark-600 rounded-lg text-foreground placeholder-dark-400 focus:outline-none focus:border-accent-500 focus:ring-1 focus:ring-accent-500/30 transition-all text-sm"
      @input="onPhoneInput"
    >
  </div>
</template>
