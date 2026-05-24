<script setup lang="ts">
import { ref } from "vue";
import { useLanguageStore } from "@/stores/languageStore";
import { IconComponent } from "@/components/shared/IconSelector.vue";
import type { MapCoordinates } from "@/components/ui/MapPicker.vue";
import type { DynamicFormFieldNormal } from "./types";

const props = withDefaults(
  defineProps<{
    field: DynamicFormFieldNormal;
    value: MapCoordinates | undefined;
    onChange: (val: MapCoordinates) => void;
    disabled?: boolean;
  }>(),
  { disabled: false, value: undefined },
);

const loading = ref(false);
const { language } = useLanguageStore();

function handleGetLocation() {
  if (!("geolocation" in navigator)) {
    alert("Geolocation is not supported by your browser");
    return;
  }

  loading.value = true;
  navigator.geolocation.getCurrentPosition(
    (position) => {
      props.onChange({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      loading.value = false;
    },
    (error) => {
      console.error("Error getting location:", error);
      loading.value = false;
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
  );
}
</script>

<template>
  <div class="mt-1.5">
    <div
      role="button"
      tabindex="0"
      :class="[
        'flex items-center gap-3 px-4 py-3 rounded-xl border transition-all cursor-pointer',
        value
          ? 'border-accent-500/50 bg-accent-500/5 hover:bg-accent-500/10'
          : 'border-dark-600 bg-dark-900 hover:bg-dark-800/50',
        disabled || loading ? 'opacity-50 cursor-not-allowed' : '',
      ]"
      @click="!disabled && !loading && handleGetLocation()"
      @keydown.enter.space.prevent="
        !disabled && !loading && handleGetLocation()
      "
    >
      <div
        :class="[
          'shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors',
          value ? 'bg-accent-500 text-white' : 'bg-dark-800 text-dark-400',
        ]"
      >
        <IconComponent
          v-if="loading"
          icon-name="Ri/RiLoader4Line"
          class="w-5 h-5 animate-spin"
        />
        <IconComponent
          v-else
          icon-name="Hi/HiOutlineLocationMarker"
          class="w-5 h-5"
        />
      </div>
      <div class="flex flex-col min-w-0 flex-1">
        <span
          :class="[
            'text-sm font-medium truncate',
            value && typeof value.latitude === 'number'
              ? 'text-accent-500'
              : 'text-foreground',
          ]"
        >
          {{
            loading
              ? language({
                id: "Mengambil Lokasi...",
                en: "Getting Location...",
              })
              : value && typeof value.latitude === "number"
                ? `${value.latitude.toFixed(6)}, ${value.longitude.toFixed(6)}`
                : language({
                  id: "Ambil Lokasi Saat Ini",
                  en: "Get Current Location",
                })
          }}
        </span>
        <span
          v-if="value && typeof value.latitude === 'number' && !loading"
          class="text-xs text-dark-400 mt-0.5"
        >
          {{
            language({
              id: "Lokasi berhasil diambil",
              en: "Location acquired",
            })
          }}
        </span>
      </div>
      <IconComponent
        v-if="!loading"
        icon-name="Hi/HiOutlineRefresh"
        class="w-4 h-4 text-dark-400 shrink-0"
      />
    </div>
  </div>
</template>
