<script setup lang="ts">
import { ref, computed, watch, onUnmounted, nextTick } from "vue";
import { cn } from "@/lib/utils";
import { countries } from "@/lib/world";
import { IconComponent } from "@/components/shared/IconSelector.vue";

const props = withDefaults(
  defineProps<{
    value?: string;
    disabled?: boolean;
    placeholder?: string;
    class?: string;
  }>(),
  {
    value: "",
    disabled: false,
    placeholder: "Select country...",
    class: "",
  },
);

const emit = defineEmits<{
  (e: "change", val: string): void;
}>();

const isOpen = ref(false);
const search = ref("");
const containerRef = ref<HTMLDivElement | null>(null);
const buttonRef = ref<HTMLButtonElement | null>(null);
const dropdownPos = ref({ top: 0, left: 0, width: 0 });

watch(isOpen, async (val) => {
  if (val && buttonRef.value) {
    await nextTick();
    const rect = buttonRef.value.getBoundingClientRect();
    dropdownPos.value = {
      top: rect.bottom + window.scrollY + 4,
      left: rect.left + window.scrollX,
      width: rect.width,
    };
  }
  if (!val) search.value = "";
});

function handleOutsideClick(event: MouseEvent) {
  if (containerRef.value?.contains(event.target as Node)) return;
  const portal = document.getElementById("country-selector-portal");
  if (portal?.contains(event.target as Node)) return;
  isOpen.value = false;
}

watch(isOpen, (val) => {
  if (val) {
    document.addEventListener("mousedown", handleOutsideClick);
  } else {
    document.removeEventListener("mousedown", handleOutsideClick);
  }
});

onUnmounted(() => {
  document.removeEventListener("mousedown", handleOutsideClick);
});

const filteredCountries = computed(() => {
  if (!search.value) return countries;
  const s = search.value.toLowerCase();
  return countries.filter(
    (c) =>
      c.name.toLowerCase().includes(s) ||
      c.code.toLowerCase().includes(s),
  );
});

const selectedCountry = computed(() =>
  countries.find((c) => c.code === props.value),
);
</script>

<template>
  <div
    ref="containerRef"
    :class="cn('relative w-full', props.class)"
  >
    <button
      ref="buttonRef"
      type="button"
      :disabled="props.disabled"
      :class="
        cn(
          'w-full bg-dark-900 border border-dark-600 rounded-lg px-4 py-2.5 text-sm flex items-center justify-between text-left transition-all',
          !selectedCountry && 'text-dark-400',
        )
      "
      @click="isOpen = !isOpen"
    >
      <span class="truncate">
        {{ selectedCountry ? selectedCountry.name : props.placeholder }}
      </span>
      <IconComponent
        icon-name="Hi/HiChevronDown"
        class="w-4 h-4 text-dark-400 shrink-0"
      />
    </button>

    <Teleport to="body">
      <div
        v-if="isOpen"
        id="country-selector-portal"
        class="absolute z-1000 bg-dark-900 border border-dark-600 rounded-xl shadow-lg overflow-hidden flex flex-col max-h-60"
        :style="{
          top: `${dropdownPos.top}px`,
          left: `${dropdownPos.left}px`,
          width: `${dropdownPos.width}px`,
        }"
      >
        <div class="p-2 border-b border-dark-600 bg-dark-800">
          <input
            v-model="search"
            type="text"
            placeholder="Search country..."
            class="w-full bg-transparent border-none text-sm text-foreground focus:outline-none placeholder:text-dark-400"
            autofocus
          >
        </div>
        <div class="overflow-y-auto p-1 flex-1">
          <button
            v-for="c in filteredCountries"
            :key="c.code"
            type="button"
            :class="
              cn(
                'w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-dark-800 transition-colors',
                props.value === c.code
                  ? 'bg-accent-500/20 text-accent-500'
                  : 'text-foreground',
              )
            "
            @click="
              emit('change', c.code);
              isOpen = false;
            "
          >
            {{ c.name }} ({{ c.code }})
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>
