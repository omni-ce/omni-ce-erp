<script setup lang="ts">
import { ref, watch, computed } from "vue";
import { useLanguageStore } from "@/stores/languageStore";
import Input from "@/components/ui/Input.vue";
import satellite from "@/lib/satellite";
import type { DynamicFormField, DynamicFormFieldNormal } from "./types";
import { cn } from "@/lib/utils";

const props = defineProps<{
  field: DynamicFormField;
  formData: Record<string, string>;
  onChange: (val: string) => void;
  onError: (key: string, error: string | null) => void;
  initialValue?: string;
}>();

const { language } = useLanguageStore();
const f = computed(() => props.field as DynamicFormFieldNormal);
const value = computed(() => props.formData[f.value.key] ?? "");
const loading = ref(false);
const msg = ref<{ text: Record<string, string>; isError: boolean } | null>(
  null,
);

watch(
  [value, () => f.value.debounce, () => f.value.key, () => props.initialValue],
  ([val]) => {
    if (!f.value.debounce || !val || val === props.initialValue) {
      msg.value = null;
      props.onError(f.value.key, null);
      return;
    }

    msg.value = null;
    props.onError(f.value.key, "typing");

    const timer = setTimeout(() => {
      loading.value = true;
      satellite
        .post<{
          message: string;
          data: { available: boolean; message: Record<string, string> };
        }>(`/api/debounce/${f.value.debounce}`, { value: val })
        .then((res) => {
          const data = res.data.data;
          if (!data.available) {
            msg.value = { text: data.message, isError: true };
            props.onError(f.value.key, res.data.message);
          } else {
            msg.value = { text: data.message, isError: false };
            props.onError(f.value.key, null);
          }
        })
        .catch(() => {
          msg.value = {
            text: {
              id: "Terjadi kesalahan saat memeriksa ketersediaan",
              en: "Error checking availability",
            },
            isError: true,
          };
          props.onError(f.value.key, "Error");
        })
        .finally(() => {
          loading.value = false;
        });
    }, 1500);

    // Cleanup via onWatcherCleanup pattern not available; use returned value
    return () => clearTimeout(timer);
  },
  { immediate: true },
);
</script>

<template>
  <div class="relative mt-1.5">
    <Input
      :id="`field-${field.key}`"
      :type="field.type"
      :class="
        cn(
          `field-${field.key}`,
          `field-${field.type}-${field.key}`,
          `field-text-${field.key}`,
          loading ? 'pr-10' : '',
        )
      "
      :model-value="value"
      :min-length="f.minLength"
      :max-length="f.maxLength"
      :disabled="loading"
      @update:model-value="(val: string) => props.onChange(val)"
    />
    <div
      v-if="loading"
      class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none"
    >
      <svg
        class="h-4 w-4 animate-spin text-dark-400"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          class="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          stroke-width="4"
        />
        <path
          class="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    </div>
    <span
      v-if="!loading && msg"
      :class="[
        'text-xs mt-1 block',
        msg.isError ? 'text-neon-red' : 'text-neon-green',
      ]"
    >
      {{ language(msg.text) }}
    </span>
  </div>
</template>
