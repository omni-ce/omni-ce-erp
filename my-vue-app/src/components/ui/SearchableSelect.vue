<script setup lang="ts">
import { ref, computed, watch, onUnmounted, nextTick, type VNode } from "vue";
import { cn } from "@/lib/utils";
import { IconComponent } from "@/components/shared/IconSelector.vue";
import Badge from "@/components/ui/Badge.vue";

export interface SearchableSelectOption {
  value: string | number;
  label?: string;
  icon?: string;
  logo?: string;
  render?: VNode;
  array?: unknown[];
}

const props = withDefaults(
  defineProps<{
    id?: string;
    value: string;
    options: SearchableSelectOption[];
    placeholder?: string;
    disabled?: boolean;
    loading?: boolean;
    class?: string;
    size?: "sm" | "md";
  }>(),
  {
    id: undefined,
    placeholder: "Choose...",
    disabled: false,
    loading: false,
    class: "",
    size: "md",
  },
);

const emit = defineEmits<{
  (e: "change", val: string): void;
  (e: "open"): void;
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
  if (!val) {
    search.value = "";
  }
});

function handleOutsideClick(event: MouseEvent) {
  if (containerRef.value?.contains(event.target as Node)) return;
  const portal = document.getElementById("searchable-select-portal");
  if (portal?.contains(event.target as Node)) return;
  isOpen.value = false;
}

function handleEsc(event: KeyboardEvent) {
  if (event.key === "Escape") isOpen.value = false;
}

watch(isOpen, (val) => {
  if (val) {
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEsc);
  } else {
    document.removeEventListener("mousedown", handleOutsideClick);
    document.removeEventListener("keydown", handleEsc);
  }
});

onUnmounted(() => {
  document.removeEventListener("mousedown", handleOutsideClick);
  document.removeEventListener("keydown", handleEsc);
});

const filteredOptions = computed(() => {
  if (!search.value) return props.options;
  const lowerSearch = search.value.toLowerCase();
  return props.options.filter((opt) => {
    const labelStr = (opt.label ?? "").toLowerCase();
    const valueStr = (
      typeof opt.value === "number" ? String(opt.value) : opt.value
    ).toLowerCase();
    return labelStr.includes(lowerSearch) || valueStr.includes(lowerSearch);
  });
});

const selectedOption = computed(() =>
  props.options.find((opt) => String(opt.value) === String(props.value)),
);

function toggleOpen() {
  if (!isOpen.value) emit("open");
  isOpen.value = !isOpen.value;
}

function selectOption(val: string) {
  emit("change", val);
  isOpen.value = false;
}

function clearValue(e: Event) {
  e.stopPropagation();
  emit("change", "");
}
</script>

<template>
  <div
    ref="containerRef"
    :class="cn('relative w-full', props.class)"
  >
    <button
      :id="props.id"
      ref="buttonRef"
      type="button"
      :disabled="props.disabled || props.loading"
      :class="
        cn(
          'w-full bg-dark-900 border border-dark-600 text-foreground focus:outline-none focus:border-accent-500 focus:ring-1 focus:ring-accent-500/30 transition-all disabled:opacity-50 flex items-center justify-between text-left',
          props.size === 'sm'
            ? 'h-7 px-2 py-0 text-xs rounded-lg'
            : 'px-4 py-2.5 text-sm rounded-lg',
          !selectedOption && 'text-dark-400',
        )
      "
      @click="toggleOpen"
    >
      <span class="truncate w-full">
        <template v-if="props.loading">Loading...</template>
        <template v-else-if="selectedOption">
          <component
            :is="() => selectedOption!.render"
            v-if="selectedOption.render"
          />
          <template v-else>{{ selectedOption.label }}</template>
        </template>
        <template v-else>{{ props.placeholder }}</template>
      </span>
      <div
        v-if="props.value && props.value !== 'all' && !props.disabled && !props.loading"
        class="flex items-center gap-1 shrink-0"
      >
        <IconComponent
          icon-name="Hi/HiX"
          class="w-4 h-4 text-dark-400 hover:text-dark-100 cursor-pointer"
          @click="clearValue"
        />
        <IconComponent
          icon-name="Hi/HiChevronDown"
          class="w-4 h-4 text-dark-400"
        />
      </div>
      <IconComponent
        v-else
        icon-name="Hi/HiChevronDown"
        class="w-4 h-4 text-dark-400 shrink-0"
      />
    </button>

    <Teleport to="body">
      <div
        v-if="isOpen"
        id="searchable-select-portal"
        class="absolute z-1000 bg-dark-900 border border-dark-600 rounded-xl shadow-[0_2px_48px_rgba(205,208,223,0.4)] overflow-hidden flex flex-col max-h-60"
        :style="{
          top: `${dropdownPos.top}px`,
          left: `${dropdownPos.left}px`,
          width: `${dropdownPos.width}px`,
        }"
      >
        <div
          class="p-2 border-b border-dark-600 flex items-center gap-2 bg-dark-800"
        >
          <IconComponent
            icon-name="Hi/HiSearch"
            class="w-4 h-4 text-dark-400 shrink-0"
          />
          <input
            v-model="search"
            type="text"
            :class="`${props.id}-searchable-select-input w-full bg-transparent border-none text-sm text-foreground focus:outline-none placeholder:text-dark-400`"
            placeholder="Search..."
            autofocus
          >
        </div>
        <div class="overflow-y-auto p-1 flex-1">
          <div
            v-if="filteredOptions.length === 0"
            class="p-3 text-sm text-center text-dark-400"
          >
            No options found
          </div>
          <button
            v-for="opt in filteredOptions"
            :key="String(opt.value)"
            type="button"
            :class="
              cn(
                'w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-dark-800 transition-colors flex flex-col gap-1',
                String(props.value) === String(opt.value)
                  ? 'bg-accent-500/20 text-accent-500'
                  : 'text-foreground',
              )
            "
            @click="selectOption(String(opt.value))"
          >
            <div class="flex items-center gap-2.5 w-full">
              <IconComponent
                v-if="opt.icon"
                :icon-name="opt.icon"
                class="w-4 h-4 text-dark-400 shrink-0"
              />
              <div class="flex-1 truncate">
                <component
                  :is="() => opt.render"
                  v-if="opt.render"
                />
                <span
                  v-else
                  class="font-medium"
                >{{ opt.label }}</span>
              </div>
            </div>
            <div
              v-if="opt.array && (opt.array as unknown[]).length > 0"
              class="flex flex-wrap gap-1"
            >
              <Badge
                v-for="(item, idx) in (opt.array as unknown[])"
                :key="idx"
                variant="outline"
                class="text-[10px] py-0 px-1.5 bg-dark-900 border-dark-600 text-dark-300"
              >
                {{ String(item) }}
              </Badge>
            </div>
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>
