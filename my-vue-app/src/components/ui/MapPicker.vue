<script setup lang="ts">
import { ref } from "vue";
import { IconComponent } from "@/components/shared/IconSelector.vue";

export interface MapCoordinates {
  latitude: number;
  longitude: number;
}

const props = withDefaults(
  defineProps<{
    isOpen: boolean;
    initialCoords?: MapCoordinates;
  }>(),
  {
    initialCoords: undefined,
  },
);

const emit = defineEmits<{
  (e: "close"): void;
  (e: "select", coords: MapCoordinates): void;
}>();

const lat = ref(props.initialCoords?.latitude ?? -6.2);
const lng = ref(props.initialCoords?.longitude ?? 106.8);

function handleConfirm() {
  emit("select", { latitude: lat.value, longitude: lng.value });
  emit("close");
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="props.isOpen"
      class="fixed inset-0 z-50 flex items-center justify-center"
    >
      <div
        class="fixed inset-0 bg-black/40 backdrop-blur-sm"
        @click="emit('close')"
      />
      <div
        class="relative z-10 bg-dark-900 border border-dark-600/40 rounded-3xl p-6 w-full max-w-md mx-4 space-y-4"
      >
        <h3 class="text-lg font-bold text-foreground">
          Pick Location
        </h3>
        <div
          class="w-full h-48 bg-dark-800 border border-dark-600 rounded-xl flex items-center justify-center text-dark-400 text-sm"
        >
          <div class="text-center space-y-2">
            <IconComponent
              icon-name="Hi/HiOutlineLocationMarker"
              class="w-8 h-8 mx-auto"
            />
            <p>Map integration — coming soon</p>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="text-xs text-dark-400">Latitude</label>
            <input
              v-model.number="lat"
              type="number"
              step="0.000001"
              class="w-full px-3 py-2 bg-dark-800 border border-dark-600 rounded-lg text-foreground text-sm"
            >
          </div>
          <div>
            <label class="text-xs text-dark-400">Longitude</label>
            <input
              v-model.number="lng"
              type="number"
              step="0.000001"
              class="w-full px-3 py-2 bg-dark-800 border border-dark-600 rounded-lg text-foreground text-sm"
            >
          </div>
        </div>
        <div class="flex justify-end gap-2">
          <button
            type="button"
            class="px-4 py-2 text-sm text-dark-400 hover:text-foreground"
            @click="emit('close')"
          >
            Cancel
          </button>
          <button
            type="button"
            class="px-4 py-2 bg-accent-500 text-white rounded-full text-sm"
            @click="handleConfirm"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
