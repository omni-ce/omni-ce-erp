<script setup lang="ts">
import { computed } from "vue";
import { useLanguageStore } from "@/stores/languageStore";
import Label from "@/components/ui/Label.vue";
import Input from "@/components/ui/Input.vue";
import Switch from "@/components/ui/Switch.vue";
import { IconComponent } from "@/components/shared/IconSelector.vue";
import CameraSelector from "@/components/ui/CameraSelector.vue";
import CaptchaInput from "@/components/ui/CaptchaInput.vue";
import ColorPickerSelector from "@/components/ui/ColorPickerSelector.vue";
import CountrySelector from "@/components/ui/CountrySelector.vue";
import PhoneNumber from "@/components/ui/PhoneNumber.vue";
import IconSelector from "@/components/shared/IconSelector.vue";
import DynamicSelect from "./DynamicSelect.vue";
import DynamicAddress from "./DynamicAddress.vue";
import DynamicFile from "./DynamicFile.vue";
import ArrayField from "./ArrayField.vue";
import ObjectField from "./ObjectField.vue";
import DebouncedInput from "./DebouncedInput.vue";
import DynamicUsername from "./DynamicUsername.vue";
import DynamicPassword from "./DynamicPassword.vue";
import DynamicWeight from "./DynamicWeight.vue";
import DynamicCol from "./DynamicCol.vue";
import DynamicMapField from "./DynamicMapField.vue";
import DynamicGeolocationField from "./DynamicGeolocationField.vue";
import type {
  DynamicFormField,
  DynamicFormFieldNormal,
  ColValue,
} from "./types";
import { getColClass } from "./types";
import type { MapCoordinates } from "@/components/ui/MapPicker.vue";
import { cn } from "@/lib/utils";
import { ensureString } from "@/utils/data";

const props = withDefaults(
  defineProps<{
    field: DynamicFormField;
    formData: Record<string, unknown>;
    onChange: (key: string, val: unknown) => void;
    onError?: (key: string, err: string) => void;
    editingRow?: unknown;
    errors: Record<string, string>;
    disabled: boolean;
  }>(),
  {
    editingRow: undefined,
    onError: undefined,
  },
);

const { language, rawLanguageToString } = useLanguageStore();

const f = computed(() => props.field as DynamicFormFieldNormal);

function handleBlur(val: string) {
  if (!props.field.key || !props.onError) return;
  const fld = f.value;
  const trimmedVal = val.trim();

  if (fld.required && !trimmedVal) {
    props.onError(
      props.field.key,
      language({ id: "Field ini wajib diisi", en: "This field is required" }),
    );
    return;
  }

  if (!trimmedVal) {
    props.onError(props.field.key, "");
    return;
  }

  if (fld.type === "email") {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedVal)) {
      props.onError(
        props.field.key,
        language({
          id: "Format email tidak valid",
          en: "Invalid email format",
        }),
      );
      return;
    }
  }

  let checkVal = trimmedVal;
  if (fld.type === "phone") {
    const parts = trimmedVal.split(" ");
    checkVal = parts.length > 1 ? parts[1] : trimmedVal;
  }
  if (fld.minLength && checkVal.length < fld.minLength) {
    props.onError(
      props.field.key,
      language({
        id: `Minimal ${fld.minLength} karakter`,
        en: `Minimum ${fld.minLength} characters`,
      }),
    );
  } else {
    props.onError(props.field.key, "");
  }
}

const showOnTrue = computed(() => f.value.showOnTrue);
const isHidden = computed(() => {
  if (!showOnTrue.value) return false;
  const val = props.formData[showOnTrue.value];
  return val !== true && val !== "true" && val !== 1 && val !== "1";
});

const colClass = computed(() => getColClass(props.field));

// For multi-language text field
const priceFormatted = computed(() => {
  const val = ensureString(props.formData[props.field.key!]);
  if (val === "") return "";
  const num = Number(val);
  if (isNaN(num)) return val;
  return new Intl.NumberFormat("id-ID").format(num);
});

const mapValue = computed(() => {
  return (
    (props.formData[props.field.key!] as MapCoordinates | undefined) ??
    (props.formData.longitude !== undefined &&
    props.formData.latitude !== undefined &&
    props.formData.longitude !== null &&
    props.formData.latitude !== null
      ? {
          longitude: Number(props.formData.longitude),
          latitude: Number(props.formData.latitude),
        }
      : undefined)
  );
});
</script>

<template>
  <!-- Children-only field (no key) -->
  <div
    v-if="!field.key && field.children"
    :class="[
      colClass,
      'space-y-4 border border-dark-600 rounded-xl p-4 bg-dark-800 mt-2',
    ]"
  >
    <h3
      v-if="field.label"
      class="font-semibold text-sm text-foreground"
    >
      {{ field.label }}
    </h3>
    <div class="grid grid-cols-12 gap-4">
      <DynamicFieldRenderer
        v-for="(child, idx) in field.children"
        :key="child.key ?? String(idx)"
        :field="child"
        :form-data="formData"
        :on-change="onChange"
        :on-error="onError"
        :editing-row="editingRow"
        :errors="errors"
        :disabled="disabled"
      />
    </div>
  </div>

  <!-- No key = null -->
  <template v-else-if="!field.key" />

  <!-- Hidden by showOnTrue -->
  <template v-else-if="isHidden" />

  <!-- Normal field -->
  <div
    v-else
    :class="cn(colClass, `field-group-${field.type}-${field.key}`)"
  >
    <Label
      v-if="field.type !== 'checkbox'"
      :html-for="`field-${field.key}`"
      :required="field.required"
    >
      {{ field.label }}
    </Label>

    <!-- COL -->
    <DynamicCol
      v-if="field.type === 'col'"
      :value="
        (formData[field.key] as ColValue | undefined) ?? {
          mobile: 12,
          tablet: 6,
          laptop: 4,
          desktop: 3,
        }
      "
      :on-change="(val: ColValue) => onChange(field.key!, val)"
    />

    <!-- ARRAY -->
    <ArrayField
      v-else-if="field.type === 'array'"
      :field="field"
      :value="
        (formData[field.key] as Record<string, unknown>[] | undefined) ?? []
      "
      :on-change="(val: Record<string, unknown>[]) => onChange(field.key!, val)"
    />

    <!-- OBJECT -->
    <ObjectField
      v-else-if="field.type === 'object'"
      :field="field"
      :value="
        formData[field.key] as Record<string, unknown> | string | undefined
      "
      :on-change="
        (val: Record<string, unknown> | string) => onChange(field.key!, val)
      "
    />

    <!-- SELECT -->
    <DynamicSelect
      v-else-if="field.type === 'select'"
      :field="field"
      :form-data="(formData as Record<string, string>)"
      :on-change="(val: string) => onChange(field.key!, val)"
    />

    <!-- ADDRESS -->
    <DynamicAddress
      v-else-if="field.type === 'address'"
      :value="ensureString(formData[field.key])"
      :on-change="(val: string) => onChange(field.key!, val)"
      :class-name="`field-${field.type}-${field.key}`"
    />

    <!-- FILE -->
    <DynamicFile
      v-else-if="field.type === 'file'"
      :field="field"
      :value="ensureString(formData[field.key])"
      :on-change="(val: string) => onChange(field.key!, val)"
    />

    <!-- TEXTAREA (non-multilang) -->
    <textarea
      v-else-if="field.type === 'textarea' && !f.textMultiLanguage"
      :id="`field-${field.key}`"
      :class="
        cn(
          'mt-1.5 w-full px-4 py-2.5 bg-dark-900 border border-dark-600 rounded-lg text-foreground placeholder-dark-400 focus:outline-none focus:border-accent-500 focus:ring-1 focus:ring-accent-500/30 transition-all text-sm disabled:opacity-50 min-h-20 resize-y',
          `field-${field.type}-${field.key}`,
        )
      "
      :value="ensureString(formData[field.key])"
      :min-length="field.minLength"
      :max-length="field.maxLength"
      :placeholder="rawLanguageToString(f.placeholder)"
      :rows="f.textareaRows"
      @input="
        (e: Event) =>
          onChange(field.key!, (e.target as HTMLTextAreaElement).value)
      "
      @blur="(e: FocusEvent) => handleBlur((e.target as HTMLTextAreaElement).value)"
    />

    <!-- DEBOUNCED -->
    <DebouncedInput
      v-else-if="field.debounce"
      :field="field"
      :form-data="(formData as Record<string, string>)"
      :on-change="(val: string) => onChange(field.key!, val)"
      :on-error="
        (key: string, err: string | null) => {
          if (onError) onError(key, err ?? '');
        }
      "
      :initial-value="
        editingRow && typeof editingRow === 'object'
          ? ensureString((editingRow as Record<string, unknown>)[field.key!])
          : ''
      "
    />

    <!-- KEY -->
    <Input
      v-else-if="field.type === 'key'"
      :id="`field-${field.key}`"
      type="text"
      :class="cn(`field-${field.key}`, `field-${field.type}-${field.key}`, 'mt-1.5')"
      :model-value="ensureString(formData[field.key])"
      :min-length="field.minLength"
      :max-length="field.maxLength"
      @update:model-value="
        (val: string) =>
          onChange(field.key!, val.toLowerCase().replace(/[^a-z0-9_]/g, ''))
      "
    />

    <!-- USERNAME -->
    <DynamicUsername
      v-else-if="field.type === 'username'"
      :field="field"
      :value="ensureString(formData[field.key])"
      :on-change="(val: string) => onChange(field.key!, val)"
      :disabled="disabled"
    />

    <!-- PASSWORD -->
    <DynamicPassword
      v-else-if="field.type === 'password'"
      :field="field"
      :value="ensureString(formData[field.key])"
      :on-change="(val: string) => onChange(field.key!, val)"
      :disabled="disabled"
    />

    <!-- WEIGHT -->
    <DynamicWeight
      v-else-if="field.type === 'weight'"
      :field="field"
      :form-data="formData"
      :on-change="onChange"
      :disabled="disabled"
    />

    <!-- CAMERA -->
    <CameraSelector
      v-else-if="field.type === 'camera'"
      :value="ensureString(formData[field.key])"
      @change="(val: string) => onChange(field.key!, val)"
    />

    <!-- CAPTCHA -->
    <CaptchaInput
      v-else-if="field.type === 'captcha'"
      :value="ensureString(formData[field.key])"
      @change="(val: string) => onChange(field.key!, val)"
    />

    <!-- COLOR -->
    <ColorPickerSelector
      v-else-if="field.type === 'color'"
      :value="ensureString(formData[field.key])"
      @change="(val: string) => onChange(field.key!, val)"
    />

    <!-- COUNTRY -->
    <CountrySelector
      v-else-if="field.type === 'country'"
      :value="ensureString(formData[field.key])"
      @change="(val: string) => onChange(field.key!, val)"
    />

    <!-- ICON -->
    <IconSelector
      v-else-if="field.type === 'icon'"
      :value="ensureString(formData[field.key])"
      :class="`field-${field.type}-${field.key}`"
      @change="(val: string) => onChange(field.key!, val)"
    />

    <!-- PHONE -->
    <PhoneNumber
      v-else-if="field.type === 'phone'"
      :value="ensureString(formData[field.key])"
      @change="(val: string) => onChange(field.key!, val)"
    />

    <!-- PRICE -->
    <div
      v-else-if="field.type === 'price'"
      class="relative mt-1.5 flex items-center"
    >
      <div
        v-if="f.pricePrefix"
        class="absolute left-3 flex items-center pointer-events-none"
      >
        <span class="text-sm font-semibold text-dark-400">{{
          f.pricePrefix
        }}</span>
      </div>
      <Input
        :id="`field-${field.key}`"
        :class="cn(`field-${field.key}`, f.pricePrefix ? 'pl-10' : '')"
        :model-value="priceFormatted"
        :disabled="disabled"
        @update:model-value="
          (val: string) => {
            const rawValue = val.replace(/\./g, '');
            if (!isNaN(Number(rawValue)) || rawValue === '') {
              onChange(field.key!, rawValue);
            }
          }
        "
        @blur="
          (e: FocusEvent) =>
            handleBlur(
              (e.target as HTMLInputElement).value.replace(/\./g, ''),
            )
        "
      />
    </div>

    <!-- SWITCH -->
    <div
      v-else-if="field.type === 'switch'"
      class="mt-2"
    >
      <Switch
        :checked="
          formData[field.key!] === true ||
            formData[field.key!] === 'true' ||
            formData[field.key!] === '1' ||
            formData[field.key!] === 1
        "
        :disabled="disabled"
        :class="cn(`field-switch-${field.key}`)"
        @update:checked="(val: boolean) => onChange(field.key!, val)"
      />
    </div>

    <!-- CHECKBOX -->
    <div
      v-else-if="field.type === 'checkbox'"
      class="flex items-center gap-2 mt-2"
    >
      <input
        :id="`field-${field.key}`"
        type="checkbox"
        :class="
          cn(
            'h-4 w-4 rounded border-dark-600 bg-dark-900 text-accent-500 focus:ring-accent-500/30 cursor-pointer accent-accent-500 disabled:opacity-50',
            `field-${field.key}`,
            `field-${field.type}-${field.key}`,
          )
        "
        :checked="
          formData[field.key!] === true ||
            formData[field.key!] === 'true' ||
            formData[field.key!] === '1' ||
            formData[field.key!] === 1
        "
        :disabled="disabled"
        @change="
          (e: Event) =>
            onChange(field.key!, (e.target as HTMLInputElement).checked)
        "
      >
      <Label
        :html-for="`field-${field.key}`"
        class="cursor-pointer select-none text-sm text-foreground font-medium"
        :required="field.required"
      >
        {{ field.label }}
      </Label>
    </div>

    <!-- DATE -->
    <div
      v-else-if="field.type === 'date'"
      class="relative mt-1.5 flex items-center"
    >
      <div class="absolute left-4 pointer-events-none text-dark-400">
        <IconComponent
          icon-name="Hi/HiOutlineCalendar"
          class="w-5 h-5"
        />
      </div>
      <input
        :id="`field-${field.key}`"
        type="date"
        :class="
          cn(
            'w-full pl-12 pr-4 py-2.5 bg-dark-900 border border-dark-600 rounded-lg text-foreground placeholder-dark-400 focus:outline-none focus:border-accent-500 focus:ring-1 focus:ring-accent-500/30 transition-all text-sm disabled:opacity-50',
            `field-${field.type}-${field.key}`,
          )
        "
        :value="ensureString(formData[field.key])"
        :disabled="disabled"
        @input="
          (e: Event) =>
            onChange(field.key!, (e.target as HTMLInputElement).value)
        "
      >
    </div>

    <!-- MAP -->
    <DynamicMapField
      v-else-if="field.type === 'map'"
      :field="f"
      :value="mapValue"
      :on-change="(val: MapCoordinates) => onChange(field.key!, val)"
      :disabled="disabled"
    />

    <!-- GEOLOCATION -->
    <DynamicGeolocationField
      v-else-if="field.type === 'geolocation'"
      :field="f"
      :value="mapValue"
      :on-change="(val: MapCoordinates) => onChange(field.key!, val)"
      :disabled="disabled"
    />

    <!-- DEFAULT TEXT/NUMBER/EMAIL/etc. -->
    <div
      v-else
      class="relative mt-1.5 flex items-center"
    >
      <Input
        :id="`field-${field.key}`"
        :type="field.type"
        :class="
          cn(
            `field-${field.key}`,
            `field-${field.type}-${field.key}`,
            `field-text-${field.key}`,
            f.numberSuffix ? 'pr-12' : '',
          )
        "
        :model-value="ensureString(formData[field.key])"
        :min-length="f.minLength"
        :max-length="f.maxLength"
        :disabled="disabled"
        :placeholder="rawLanguageToString(f.placeholder)"
        @update:model-value="
          (val: string) => {
            let v = val;
            if (f.maxLength && v.length > f.maxLength) {
              v = v.slice(0, f.maxLength);
            }
            onChange(field.key!, v);
          }
        "
        @blur="(e: FocusEvent) => handleBlur((e.target as HTMLInputElement).value)"
      />
      <div
        v-if="f.numberSuffix"
        class="absolute right-3 flex items-center pointer-events-none"
      >
        <span
          class="text-sm font-semibold text-dark-400 uppercase tracking-wider"
        >
          {{ f.numberSuffix }}
        </span>
      </div>
    </div>

    <!-- Error message -->
    <p
      v-if="
        errors[field.key!] &&
          field.type !== 'phone' &&
          !field.debounce
      "
      class="mt-1 text-[11px] text-neon-red font-medium pl-1"
    >
      {{ errors[field.key!] }}
    </p>
  </div>
</template>

<script lang="ts">
// Self-reference for recursive component
import { defineComponent } from "vue";
const DynamicFieldRenderer = defineComponent({
  name: "DynamicFieldRenderer",
});
export default DynamicFieldRenderer;
</script>
