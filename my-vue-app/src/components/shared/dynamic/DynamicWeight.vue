<script setup lang="ts">
import { computed } from "vue";
import { useLanguageStore } from "@/stores/languageStore";
import Input from "@/components/ui/Input.vue";
import DynamicSelect from "./DynamicSelect.vue";
import type { DynamicFormField } from "./types";
import { cn } from "@/lib/utils";

const props = withDefaults(
  defineProps<{
    field: DynamicFormField;
    formData: Record<string, unknown>;
    onChange: (key: string, val: unknown) => void;
    disabled?: boolean;
  }>(),
  { disabled: false },
);

const { language } = useLanguageStore();

const amount = computed(() =>
  props.field.key ? (props.formData[props.field.key] as string) : "",
);
const unitId = computed(() => {
  const unitVal = props.formData[`${props.field.key}_unit_id`];
  return unitVal !== undefined && unitVal !== null
    ? String(unitVal as number)
    : "";
});

const unitField = computed(
  () =>
    ({
      ...props.field,
      key: `${props.field.key}_unit_id`,
      label: "",
      type: `weight-unit-${props.field.key}`,
      selectOptions: "units",
    }) as unknown as DynamicFormField,
);
</script>

<template>
  <div class="flex items-center gap-2 mt-1.5">
    <Input
      type="number"
      :class="cn('flex-1', `field-weight-${field.key}`)"
      :model-value="amount"
      :disabled="disabled"
      :placeholder="language({ id: 'Berat', en: 'Weight' })"
      @update:model-value="
        (val: string) => field.key && onChange(field.key, val)
      "
    />
    <div class="w-32 sm:w-40">
      <DynamicSelect
        :field="unitField"
        :form-data="{ [`${field.key}_unit_id`]: unitId }"
        :on-change="(val: string) => onChange(`${field.key}_unit_id`, val)"
      />
    </div>
  </div>
</template>
