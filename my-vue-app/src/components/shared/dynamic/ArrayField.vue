<script setup lang="ts">
import { useLanguageStore } from "@/stores/languageStore";
import { IconComponent } from "@/components/shared/IconSelector.vue";
import Label from "@/components/ui/Label.vue";
import Input from "@/components/ui/Input.vue";
import Button from "@/components/ui/Button.vue";
import DynamicSelect from "./DynamicSelect.vue";
import DynamicAddress from "./DynamicAddress.vue";
import DynamicFile from "./DynamicFile.vue";
import type { DynamicFormField, DynamicFormFieldNormal } from "./types";
import { getColClass } from "./types";
import { ensureString } from "@/utils/data";

const props = defineProps<{
  field: DynamicFormField;
  value: Record<string, unknown>[];
  onChange: (val: Record<string, unknown>[]) => void;
}>();

const { language } = useLanguageStore();

function handleAdd() {
  const newItem: Record<string, unknown> = {};
  if (props.field.children) {
    props.field.children.forEach((child) => {
      if (!child.key) return;
      if (
        child.type === "select" &&
        Array.isArray(child.selectOptions) &&
        child.selectOptions.length > 0
      ) {
        newItem[child.key] = child.selectOptions[0].value;
      } else {
        newItem[child.key] = "";
      }
    });
  }
  props.onChange([...props.value, newItem]);
}

function handleRemove(index: number) {
  const next = [...props.value];
  next.splice(index, 1);
  props.onChange(next);
}

function handleChildChange(
  index: number,
  childKey: string,
  childVal: unknown,
) {
  const next = [...props.value];
  next[index] = { ...next[index], [childKey]: childVal };
  props.onChange(next);
}
</script>

<template>
  <div class="mt-2 space-y-4">
    <div
      v-for="(item, index) in value"
      :key="index"
      class="relative p-4 border border-dark-600 rounded-xl bg-dark-800"
    >
      <button
        type="button"
        class="absolute top-2 right-2 p-1.5 rounded-lg text-dark-400 hover:text-neon-red hover:bg-neon-red/10 transition-colors"
        @click="handleRemove(index)"
      >
        <IconComponent
          icon-name="Hi/HiOutlineTrash"
          class="w-4 h-4"
        />
      </button>
      <div class="grid grid-cols-12 gap-4 mt-2">
        <div
          v-for="child in field.children"
          :key="child.key"
          :class="
            getColClass(child) +
              ` item-field-${field.key}-${index}-${child.key}`
          "
        >
          <Label
            :html-for="`field-${field.key}-${index}-${child.key}`"
            :required="(child as DynamicFormFieldNormal).required"
          >
            {{ child.label }}
          </Label>
          <DynamicSelect
            v-if="child.type === 'select'"
            :field="child"
            :form-data="(item as Record<string, string>)"
            :on-change="(val: string) => handleChildChange(index, child.key!, val)"
          />
          <DynamicAddress
            v-else-if="child.type === 'address'"
            :value="ensureString(item[child.key!])"
            :on-change="(val: string) => handleChildChange(index, child.key!, val)"
          />
          <DynamicFile
            v-else-if="child.type === 'file'"
            :field="child"
            :value="ensureString(item[child.key!])"
            :on-change="(val: string) => handleChildChange(index, child.key!, val)"
          />
          <textarea
            v-else-if="child.type === 'textarea'"
            :id="`field-${field.key}-${index}-${child.key}`"
            class="mt-1.5 w-full px-4 py-2.5 bg-dark-900 border border-dark-600 rounded-lg text-foreground placeholder-dark-400 focus:outline-none focus:border-accent-500 focus:ring-1 focus:ring-accent-500/30 transition-all text-sm disabled:opacity-50 min-h-20 resize-y"
            :value="ensureString(item[child.key!])"
            :min-length="child.minLength"
            :max-length="child.maxLength"
            :rows="(child as DynamicFormFieldNormal).textareaRows"
            @input="
              (e: Event) =>
                handleChildChange(
                  index,
                  child.key!,
                  (e.target as HTMLTextAreaElement).value,
                )
            "
          />
          <Input
            v-else
            :id="`field-${field.key}-${index}-${child.key}`"
            :type="child.type"
            class="mt-1.5"
            :model-value="
              String(
                (item[(child as DynamicFormFieldNormal).key!] as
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
                  index,
                  (child as DynamicFormFieldNormal).key!,
                  val,
                )
            "
          />
        </div>
      </div>
    </div>
    <Button
      type="button"
      variant="outline"
      size="sm"
      :class="`w-full flex items-center justify-center gap-2 border-dashed border-dark-500 text-dark-400 hover:text-foreground ${field.key}-array-button-add`"
      @click="handleAdd"
    >
      <IconComponent
        icon-name="Hi/HiOutlinePlus"
        class="w-4 h-4"
      />
      {{ language("shared_add") || "Tambah" }} {{ field.label }}
    </Button>
  </div>
</template>
