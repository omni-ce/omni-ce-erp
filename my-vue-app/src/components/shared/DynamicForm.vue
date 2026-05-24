<script setup lang="ts">
import { computed } from "vue";
import DynamicFieldRenderer from "./dynamic/DynamicFieldRenderer.vue";
import type { DynamicFormField } from "./dynamic/types";
export type { DynamicFormField, DynamicFormFieldOption, DynamicFormFieldNormal, DynamicFormFieldType, FileType, FileTypeGroup, ColValue } from "./dynamic/types";
export { isDynamicFormValid } from "./dynamic/types";

const props = withDefaults(
  defineProps<{
    fields: DynamicFormField[];
    formData: Record<string, unknown>;
    onChange: (key: string, value: unknown) => void;
    fieldErrors?: Record<string, string | null>;
    editingRow?: unknown;
    onError?: (key: string, err: string | null) => void;
    disabled?: boolean;
  }>(),
  {
    fieldErrors: () => ({}),
    editingRow: undefined,
    onError: undefined,
    disabled: false,
  },
);

const filteredFields = computed(() => {
  const isCreate = !props.editingRow;
  return props.fields.filter((field) => {
    if (field.only === "create" && !isCreate) return false;
    if (field.only === "update" && isCreate) return false;
    return true;
  });
});
</script>

<template>
  <div class="grid grid-cols-12 gap-4 mt-2">
    <DynamicFieldRenderer
      v-for="(field, idx) in filteredFields"
      :key="field.key ?? String(idx)"
      :field="field"
      :form-data="formData"
      :on-change="onChange"
      :on-error="onError as ((key: string, err: string) => void) | undefined"
      :editing-row="editingRow"
      :errors="(fieldErrors as Record<string, string>) ?? {}"
      :disabled="disabled"
    />
  </div>
</template>
