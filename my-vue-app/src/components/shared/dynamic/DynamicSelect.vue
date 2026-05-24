<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { useLanguageStore } from "@/stores/languageStore";
import SearchableSelect from "@/components/ui/SearchableSelect.vue";
import satellite from "@/lib/satellite";
import type { Response } from "@/types/response";
import type { Option } from "@/types/option";
import type {
  DynamicFormField,
  DynamicFormFieldNormal,
  DynamicFormFieldOption,
} from "./types";
import { cn } from "@/lib/utils";

const props = defineProps<{
  field: DynamicFormField;
  formData: Record<string, string>;
  onChange: (val: string) => void;
}>();

const opts = ref<DynamicFormFieldOption[]>([]);
const disabled = ref(false);
const loading = ref(false);
const { languageCode, rawLanguageToString } = useLanguageStore();

const prevRefVal = ref<string | undefined>(undefined);

const f = computed(() => props.field as DynamicFormFieldNormal);

function fetchOptions() {
  let endpoint = "";
  if (f.value.selectOptions && typeof f.value.selectOptions === "string") {
    endpoint = f.value.selectOptions;
    if (f.value.ref) {
      const refs = Array.isArray(f.value.ref)
        ? (f.value.ref as string[])
        : [f.value.ref as string];

      let hasAllRefs = true;
      for (const r of refs) {
        const val = props.formData[r];
        if (!val) {
          hasAllRefs = false;
          break;
        }
        endpoint = endpoint.replace(`{${r}}`, val);
      }

      if (!hasAllRefs) {
        opts.value = [];
        disabled.value = true;
        return;
      }
      disabled.value = false;
    }
  } else {
    return;
  }

  loading.value = true;
  satellite
    .get<Response<Option[]>>(`/api/option/${endpoint}`)
    .then((res) => {
      const data = res.data.data;
      const format = f.value.selectFormat;
      const mapped = data.map((d) => {
        if (format) {
          const formatted = format(d);
          return {
            ...formatted,
            value: String(formatted.value),
            label: d.label ?? "",
            render: formatted.render,
          };
        }
        const item = d;
        return {
          value: String(item.value),
          label: item.label,
          icon: (item as unknown as { icon?: string }).icon,
          array: (item as unknown as { array?: string[] }).array,
        };
      });
      opts.value = mapped;
    })
    .catch(() => {
      opts.value = [];
    })
    .finally(() => {
      loading.value = false;
    });
}

// Watch for selectOptions/ref changes
watch(
  [
    () => f.value.selectOptions,
    () => f.value.ref,
    () => {
      if (f.value.ref) {
        const refs = Array.isArray(f.value.ref)
          ? (f.value.ref as string[])
          : [f.value.ref as string];
        return JSON.stringify(refs.map((r) => props.formData[r]));
      }
      return undefined;
    },
    () => props.formData[f.value.key],
  ],
  () => {
    if (Array.isArray(f.value.selectOptions)) {
      const format = f.value.selectFormat;
      const selectOpts = f.value.selectOptions;
      if (format) {
        opts.value = selectOpts.map((o) => {
          const formatted = format(o);
          return { ...formatted, value: String(formatted.value) };
        });
      } else {
        opts.value = selectOpts;
      }
      disabled.value = false;
      return;
    } else if (f.value.options) {
      const format = f.value.selectFormat;
      const selectOpts = f.value.options;
      if (format) {
        opts.value = selectOpts.map((o) => {
          const formatted = format(o);
          return { ...formatted, value: String(formatted.value) };
        });
      } else {
        opts.value = selectOpts;
      }
      disabled.value = false;
      return;
    }

    // Auto fetch if has value (Edit Mode)
    const val = props.formData[f.value.key];
    if (
      val &&
      typeof f.value.selectOptions === "string" &&
      opts.value.length === 0 &&
      !loading.value
    ) {
      fetchOptions();
    }

    if (f.value.ref) {
      const refs = Array.isArray(f.value.ref)
        ? (f.value.ref as string[])
        : [f.value.ref as string];

      const currentRefVals = refs.map((r) => props.formData[r]);
      const hasAnyEmpty = currentRefVals.some((v) => !v);

      if (hasAnyEmpty) {
        opts.value = [];
        disabled.value = true;
      } else {
        disabled.value = false;
      }

      if (prevRefVal.value !== undefined) {
        const prevVals = JSON.parse(prevRefVal.value) as (
          | string
          | undefined
        )[];
        const changed = currentRefVals.some((v, i) => v !== prevVals[i]);
        if (changed) {
          props.onChange("");
          opts.value = [];
        }
      }
      prevRefVal.value = JSON.stringify(currentRefVals);
    }
  },
  { immediate: true },
);

const translatedOpts = computed(() => {
  return opts.value.map((opt) => {
    const label = rawLanguageToString(opt.label);
    return { ...opt, label };
  });
});
</script>

<template>
  <SearchableSelect
    :id="`field-${field.key}`"
    :class="cn('mt-1.5', `field-${field.type}-${field.key}`)"
    :value="props.formData[(field as DynamicFormFieldNormal).key] ?? ''"
    :options="translatedOpts"
    placeholder="Pilih..."
    :disabled="disabled"
    :loading="loading"
    @change="(val: string) => props.onChange(val)"
    @open="fetchOptions"
  />
</template>
