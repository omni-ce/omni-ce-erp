<script setup lang="ts">
import { computed } from "vue";
import { useLanguageStore } from "@/stores/languageStore";
import Input from "@/components/ui/Input.vue";
import { IconComponent } from "@/components/shared/IconSelector.vue";
import type { DynamicFormField, DynamicFormFieldNormal } from "./types";
import { cn } from "@/lib/utils";

const props = withDefaults(
  defineProps<{
    field: DynamicFormField;
    value: string;
    onChange: (val: string) => void;
    disabled?: boolean;
  }>(),
  { disabled: false },
);

const { rawLanguageToString } = useLanguageStore();
const f = computed(() => props.field as DynamicFormFieldNormal);

const placeholder = computed(() => {
  let p = f.value.placeholder;
  if (!p && f.value.key === "username") {
    p = JSON.stringify({
      id: "Masukkan nama pengguna",
      en: "Enter username",
    });
  }
  return rawLanguageToString(p);
});
</script>

<template>
  <div class="relative mt-1.5 flex items-center">
    <Input
      :id="`field-${field.key}`"
      type="text"
      :class="cn(`field-${field.key}`, `field-${field.type}-${field.key}`, 'pl-11')"
      :model-value="value"
      :min-length="f.minLength"
      :max-length="f.maxLength"
      :disabled="disabled"
      :placeholder="placeholder"
      @update:model-value="(val: string) => onChange(val)"
    />
    <div
      class="absolute left-3.5 z-10 flex items-center justify-center pointer-events-none"
    >
      <IconComponent
        icon-name="Ri/RiUserLine"
        class="w-4 h-4 text-dark-400"
      />
    </div>
  </div>
</template>
