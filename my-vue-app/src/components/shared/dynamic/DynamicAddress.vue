<script setup lang="ts">
import { ref, watch, onMounted } from "vue";
import SearchableSelect from "@/components/ui/SearchableSelect.vue";
import satellite from "@/lib/satellite";
import type { Response } from "@/types/response";
import type { DynamicFormFieldOption } from "./types";
import { cn } from "@/lib/utils";

const props = withDefaults(
  defineProps<{
    value: string;
    onChange: (val: string) => void;
    disabled?: boolean;
    className?: string;
  }>(),
  {
    disabled: false,
    className: "",
  },
);

const provinceOptions = ref<DynamicFormFieldOption[]>([]);
const regencyOptions = ref<DynamicFormFieldOption[]>([]);
const districtOptions = ref<DynamicFormFieldOption[]>([]);
const villageOptions = ref<DynamicFormFieldOption[]>([]);

const isLoadingProvince = ref(false);
const isLoadingRegency = ref(false);
const isLoadingDistrict = ref(false);
const isLoadingVillage = ref(false);

const selectedProvince = ref("");
const selectedRegency = ref("");
const selectedDistrict = ref("");
const selectedVillage = ref("");

const hasFetchedProvince = ref(false);
const initDone = ref(false);

// Init from existing value
watch(
  () => props.value,
  (val) => {
    if (
      !initDone.value &&
      val &&
      typeof val === "string" &&
      val.includes(".")
    ) {
      const parts = val.split(".");
      if (parts.length === 4) {
        selectedProvince.value = parts[0] || "";
        selectedRegency.value = `${parts[0]}.${parts[1]}`;
        selectedDistrict.value = `${parts[0]}.${parts[1]}.${parts[2]}`;
        selectedVillage.value = val;
      }
      initDone.value = true;
    }
  },
  { immediate: true },
);

function fetchProvinces() {
  if (!hasFetchedProvince.value) {
    hasFetchedProvince.value = true;
    isLoadingProvince.value = true;
    satellite
      .get<Response<DynamicFormFieldOption[]>>("/api/address/provinces")
      .then((response) => {
        if (response.data.status === 200) {
          provinceOptions.value = response.data.data;
        }
      })
      .catch((error: unknown) =>
        console.error("Failed to fetch provinces:", error),
      )
      .finally(() => (isLoadingProvince.value = false));
  }
}

function fetchRegencies(provinceCode: string) {
  isLoadingRegency.value = true;
  satellite
    .get<Response<DynamicFormFieldOption[]>>(
      `/api/address/regencies/${provinceCode}`,
    )
    .then((response) => {
      if (response.data.status === 200) {
        regencyOptions.value = response.data.data;
      }
    })
    .catch((error: unknown) =>
      console.error("Failed to fetch regencies:", error),
    )
    .finally(() => (isLoadingRegency.value = false));
}

function fetchDistricts(regencyCode: string) {
  isLoadingDistrict.value = true;
  satellite
    .get<Response<DynamicFormFieldOption[]>>(
      `/api/address/districts/${regencyCode}`,
    )
    .then((response) => {
      if (response.data.status === 200) {
        districtOptions.value = response.data.data;
      }
    })
    .catch((error: unknown) =>
      console.error("Failed to fetch districts:", error),
    )
    .finally(() => (isLoadingDistrict.value = false));
}

function fetchVillages(districtCode: string) {
  isLoadingVillage.value = true;
  satellite
    .get<Response<DynamicFormFieldOption[]>>(
      `/api/address/villages/${districtCode}`,
    )
    .then((response) => {
      if (response.data.status === 200) {
        villageOptions.value = response.data.data;
      }
    })
    .catch((error: unknown) =>
      console.error("Failed to fetch villages:", error),
    )
    .finally(() => (isLoadingVillage.value = false));
}

onMounted(() => fetchProvinces());

watch(
  () => selectedProvince.value,
  (val) => {
    if (val) fetchRegencies(val);
    else regencyOptions.value = [];
  },
);

watch(
  () => selectedRegency.value,
  (val) => {
    if (val) fetchDistricts(val);
    else districtOptions.value = [];
  },
);

watch(
  () => selectedDistrict.value,
  (val) => {
    if (val) fetchVillages(val);
    else villageOptions.value = [];
  },
);
</script>

<template>
  <div
    :class="
      cn(
        'space-y-3 mt-1.5 p-3 rounded-xl border border-dark-600 bg-dark-800',
        props.className,
      )
    "
  >
    <SearchableSelect
      id="province"
      :options="provinceOptions"
      :value="selectedProvince"
      :disabled="props.disabled"
      :loading="isLoadingProvince"
      placeholder="Pilih Provinsi..."
      @change="
        (val: string) => {
          selectedProvince = val;
          selectedRegency = '';
          selectedDistrict = '';
          selectedVillage = '';
          props.onChange('');
        }
      "
    />
    <SearchableSelect
      id="regency"
      :options="regencyOptions"
      :value="selectedRegency"
      :disabled="Boolean(props.disabled) || selectedProvince === ''"
      :loading="isLoadingRegency"
      placeholder="Pilih Kabupaten/Kota..."
      @change="
        (val: string) => {
          selectedRegency = val;
          selectedDistrict = '';
          selectedVillage = '';
          props.onChange('');
        }
      "
    />
    <SearchableSelect
      id="district"
      :options="districtOptions"
      :value="selectedDistrict"
      :disabled="Boolean(props.disabled) || selectedRegency === ''"
      :loading="isLoadingDistrict"
      placeholder="Pilih Kecamatan..."
      @change="
        (val: string) => {
          selectedDistrict = val;
          selectedVillage = '';
          props.onChange('');
        }
      "
    />
    <SearchableSelect
      id="village"
      :options="villageOptions"
      :value="selectedVillage"
      :disabled="Boolean(props.disabled) || selectedDistrict === ''"
      :loading="isLoadingVillage"
      placeholder="Pilih Desa/Kelurahan..."
      @change="
        (val: string) => {
          selectedVillage = val;
          props.onChange(val);
        }
      "
    />
  </div>
</template>
