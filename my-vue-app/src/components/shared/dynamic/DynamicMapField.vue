<script setup lang="ts">
import { ref } from "vue";
import { useLanguageStore } from "@/stores/languageStore";
import { IconComponent } from "@/components/shared/IconSelector.vue";
import MapPicker, { type MapCoordinates } from "@/components/ui/MapPicker.vue";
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

const isOpen = ref(false);
const { language } = useLanguageStore();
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
          : 'border-dark-600 bg-dark-900 hover:bg-dark-800',
        disabled ? 'opacity-50 cursor-not-allowed' : '',
      ]"
      @click="!disabled && (isOpen = true)"
      @keydown.enter.space.prevent="!disabled && (isOpen = true)"
    >
      <div
        :class="[
          'shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors',
          value ? 'bg-accent-500 text-white' : 'bg-dark-700 text-dark-400',
        ]"
      >
        <IconComponent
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
            value && typeof value.latitude === "number"
              ? `${value.latitude.toFixed(6)}, ${value.longitude.toFixed(6)}`
              : language({
                id: "Pilih Lokasi di Peta",
                en: "Pick Location on Map",
              })
          }}
        </span>
        <span
          v-if="value && typeof value.latitude === 'number'"
          class="text-xs text-dark-400 mt-0.5"
        >
          {{
            language({
              id: "Lokasi telah dipilih",
              en: "Location selected",
            })
          }}
        </span>
      </div>
      <IconComponent
        icon-name="Hi/HiChevronRight"
        class="w-4 h-4 text-dark-400 shrink-0"
      />
    </div>
  </div>
  <MapPicker
    :is-open="isOpen"
    :initial-coords="value"
    @close="isOpen = false"
    @select="onChange"
  />
</template>
