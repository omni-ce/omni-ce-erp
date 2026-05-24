<script setup lang="ts">
import type { ColValue } from "./types";
import { COL_BREAKPOINTS } from "./types";

const props = withDefaults(
  defineProps<{
    value?: ColValue;
    onChange: (val: ColValue) => void;
  }>(),
  { value: undefined },
);

const colVal: ColValue = {
  mobile: props.value?.mobile ?? 12,
  tablet: props.value?.tablet ?? 6,
  laptop: props.value?.laptop ?? 4,
  desktop: props.value?.desktop ?? 3,
};

function handleChange(key: keyof ColValue, v: number) {
  props.onChange({ ...colVal, [key]: v });
}
</script>

<template>
  <div class="grid grid-cols-1 gap-3 mt-1.5">
    <div
      v-for="bp in COL_BREAKPOINTS"
      :key="bp.key"
      class="bg-dark-800 border border-dark-600 rounded-xl p-3"
    >
      <div class="flex items-center justify-between mb-2">
        <div class="flex items-center gap-1.5">
          <span class="text-sm">{{ bp.icon }}</span>
          <span class="text-xs font-semibold text-dark-200">{{
            bp.label
          }}</span>
        </div>
        <span
          class="text-[10px] text-accent-500 bg-accent-500/10 px-1.5 py-0.5 rounded"
        >
          {{ colVal[bp.key] }}/12
        </span>
      </div>
      <input
        type="range"
        :min="1"
        :max="12"
        :step="1"
        :value="colVal[bp.key]"
        class="w-full h-1.5 bg-dark-600 rounded-lg appearance-none cursor-pointer accent-accent-500"
        @input="
          (e: Event) =>
            handleChange(bp.key, Number((e.target as HTMLInputElement).value))
        "
      >
      <div class="flex justify-between mt-1 text-[9px] text-dark-500">
        <span>1</span>
        <span>6</span>
        <span>12</span>
      </div>
      <p class="text-[9px] text-dark-500 mt-1 text-center">
        {{ bp.desc }}
      </p>
    </div>
  </div>
</template>
