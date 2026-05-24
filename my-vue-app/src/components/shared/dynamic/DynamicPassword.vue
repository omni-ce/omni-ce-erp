<script setup lang="ts">
import { ref, computed } from "vue";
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
const show = ref(false);
const f = computed(() => props.field as DynamicFormFieldNormal);

const placeholder = computed(() => {
  let p = f.value.placeholder;
  if (!p && f.value.type === "password") {
    p = JSON.stringify({
      id: "Masukkan kata sandi",
      en: "Enter password",
    });
  }
  return rawLanguageToString(p);
});
</script>

<template>
  <div class="relative mt-1.5 flex items-center">
    <Input
      :id="`field-${field.key}`"
      :type="show ? 'text' : 'password'"
      :class="
        cn(
          `field-${field.key}`,
          `field-${field.type}-${field.key}`,
          `field-text-${field.key}`,
          'pl-11 pr-12',
        )
      "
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
        icon-name="Ri/RiLockLine"
        class="w-4 h-4 text-dark-400"
      />
    </div>
    <div class="absolute right-3 z-10 flex items-center justify-center">
      <button
        type="button"
        class="text-dark-400 hover:text-foreground focus:outline-none"
        tabindex="-1"
        @click="show = !show"
      >
        <IconComponent
          :icon-name="show ? 'Ri/RiEyeOffLine' : 'Ri/RiEyeLine'"
          class="w-4 h-4"
        />
      </button>
    </div>
  </div>
</template>
