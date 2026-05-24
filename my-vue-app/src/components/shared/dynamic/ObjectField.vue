<script setup lang="ts">
import { computed } from "vue";
import Label from "@/components/ui/Label.vue";
import Input from "@/components/ui/Input.vue";
import DynamicSelect from "./DynamicSelect.vue";
import DynamicAddress from "./DynamicAddress.vue";
import DynamicFile from "./DynamicFile.vue";
import type { DynamicFormField, DynamicFormFieldNormal } from "./types";
import { getColClass } from "./types";
import { ensureString } from "@/utils/data";

const props = defineProps<{
  field: DynamicFormField;
  value: Record<string, unknown> | string | undefined;
  onChange: (val: Record<string, unknown> | string) => void;
}>();

const parsedValue = computed(() => {
  if (!props.value) return {};
  if (typeof props.value === "object") {
    return props.value as Record<string, unknown>;
  }
  if (typeof props.value === "string") {
    try {
      return JSON.parse(props.value) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  return {};
});

function handleChildChange(childKey: string, childVal: unknown) {
  const next = { ...parsedValue.value, [childKey]: childVal };
  const objectOutput =
    (props.field as DynamicFormFieldNormal).objectOutput ?? "json";
  if (objectOutput === "string") {
    props.onChange(JSON.stringify(next));
  } else {
    props.onChange(next);
  }
}
</script>

<template>
  <div class="mt-2 p-4 border border-dark-600 rounded-xl bg-dark-800">
    <div class="grid grid-cols-12 gap-4">
      <div
        v-for="child in field.children"
        :key="child.key"
        :class="
          getColClass(child) + ` item-field-${field.key}-${child.key}`
        "
      >
        <Label
          :html-for="`field-${field.key}-${child.key}`"
          :required="(child as DynamicFormFieldNormal).required"
        >
          {{ child.label }}
        </Label>
        <DynamicSelect
          v-if="child.type === 'select'"
          :field="child"
          :form-data="(parsedValue as Record<string, string>)"
          :on-change="(val: string) => handleChildChange(child.key!, val)"
        />
        <DynamicAddress
          v-else-if="child.type === 'address'"
          :value="ensureString(parsedValue[child.key!])"
          :on-change="(val: string) => handleChildChange(child.key!, val)"
        />
        <DynamicFile
          v-else-if="child.type === 'file'"
          :field="child"
          :value="ensureString(parsedValue[child.key!])"
          :on-change="(val: string) => handleChildChange(child.key!, val)"
        />
        <textarea
          v-else-if="child.type === 'textarea'"
          :id="`field-${field.key}-${child.key}`"
          class="mt-1.5 w-full px-4 py-2.5 bg-dark-900 border border-dark-600 rounded-lg text-foreground placeholder-dark-400 focus:outline-none focus:border-accent-500 focus:ring-1 focus:ring-accent-500/30 transition-all text-sm disabled:opacity-50 min-h-20 resize-y"
          :value="ensureString(parsedValue[child.key!])"
          :min-length="child.minLength"
          :max-length="child.maxLength"
          :rows="(child as DynamicFormFieldNormal).textareaRows"
          @input="
            (e: Event) =>
              handleChildChange(
                child.key!,
                (e.target as HTMLTextAreaElement).value,
              )
          "
        />
        <Input
          v-else
          :id="`field-${field.key}-${child.key}`"
          :type="child.type"
          class="mt-1.5"
          :model-value="
            String(
              (parsedValue[(child as DynamicFormFieldNormal).key!] as
                | string
                | number
                | boolean
                | undefined) ?? '',
            )
          "
          :min-length="(child as DynamicFormFieldNormal).minLength"
          :max-length="(child as DynamicFormFieldNormal).maxLength"
          @update:model-value="
            (val: string) =>
              handleChildChange(
                (child as DynamicFormFieldNormal).key!,
                val,
              )
          "
        />
      </div>
    </div>
  </div>
</template>
