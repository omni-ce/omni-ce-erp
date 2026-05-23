<script lang="ts">
import { defineComponent, h, ref, watch, onMounted, computed, onUnmounted, nextTick } from "vue";
import { cn } from "@/lib/utils";

// Cache for loaded icon libraries
const loadedLibraries: Record<string, Record<string, any>> = {};

export interface IOption {
  name: string;
  key: string;
  lib: () => Promise<unknown>;
}

// Lazy load icon libraries matching React Configuration
export const options: IOption[] = [
  { name: "Ant Design", key: "Ai", lib: () => import("vue-icons-plus/ai") },
  { name: "Bootstrap", key: "Bs", lib: () => import("vue-icons-plus/bs") },
  { name: "BoxIcons", key: "Bi", lib: () => import("vue-icons-plus/bi") },
  { name: "Circum Icons", key: "Ci", lib: () => import("vue-icons-plus/ci") },
  { name: "css.gg", key: "Cg", lib: () => import("vue-icons-plus/cg") },
  { name: "Devicons", key: "Di", lib: () => import("vue-icons-plus/di") },
  { name: "Feather", key: "Fi", lib: () => import("vue-icons-plus/fi") },
  {
    name: "Flat Color Icons",
    key: "Fc",
    lib: () => import("vue-icons-plus/fc"),
  },
  { name: "Font Awesome", key: "Fa", lib: () => import("vue-icons-plus/fa") },
  {
    name: "Font Awesome 6",
    key: "Fa6",
    lib: () => import("vue-icons-plus/fa6"),
  },
  { name: "Game Icons", key: "Gi", lib: () => import("vue-icons-plus/gi") },
  {
    name: "Github Octicons",
    key: "Go",
    lib: () => import("vue-icons-plus/go"),
  },
  { name: "Grommet Icons", key: "Gr", lib: () => import("vue-icons-plus/gr") },
  { name: "Heroicons", key: "Hi", lib: () => import("vue-icons-plus/hi") },
  { name: "Heroicons 2", key: "Hi2", lib: () => import("vue-icons-plus/hi2") },
  { name: "IcoMoon Free", key: "Im", lib: () => import("vue-icons-plus/im") },
  {
    name: "Icons8 Line Awesome",
    key: "Lia",
    lib: () => import("vue-icons-plus/lia"),
  },
  { name: "Ionicons 4", key: "Io", lib: () => import("vue-icons-plus/io") },
  { name: "Ionicons 5", key: "Io5", lib: () => import("vue-icons-plus/io5") },
  { name: "Lucide", key: "Lu", lib: () => import("vue-icons-plus/lu") },
  {
    name: "Material Design",
    key: "Md",
    lib: () => import("vue-icons-plus/md"),
  },
  { name: "Phosphor", key: "Pi", lib: () => import("vue-icons-plus/pi") },
  { name: "Radix UI", key: "Rx", lib: () => import("vue-icons-plus/rx") },
  { name: "Remix Icon", key: "Ri", lib: () => import("vue-icons-plus/ri") },
  { name: "Simple Icons", key: "Si", lib: () => import("vue-icons-plus/si") },
  {
    name: "Simple Line Icons",
    key: "Sl",
    lib: () => import("vue-icons-plus/sl"),
  },
  { name: "Tabler Icons", key: "Tb", lib: () => import("vue-icons-plus/tb") },
  {
    name: "Themify Icons",
    key: "Tfi",
    lib: () => import("vue-icons-plus/tfi"),
  },
  { name: "Typicons", key: "Ti", lib: () => import("vue-icons-plus/ti") },
  {
    name: "VS Code Icons",
    key: "Vsc",
    lib: () => import("vue-icons-plus/vsc"),
  },
  { name: "Weather Icons", key: "Wi", lib: () => import("vue-icons-plus/wi") },
];

// Helper function to load icon library
export async function loadIconLibrary(key: string) {
  if (key in loadedLibraries) return loadedLibraries[key];
  const lib = options.find((l) => l.key === key);
  if (!lib) return null;
  const library = (await lib.lib()) as Record<string, any>;
  loadedLibraries[key] = library;
  return library;
}

// IconComponent defined and exported from same file, matching React export
export const IconComponent = defineComponent({
  name: "IconComponent",
  props: {
    iconName: { type: String, required: true },
    size: { type: [Number, String], default: undefined },
    class: { type: String, default: "" },
  },
  setup(props, { attrs }) {
    const IconSelected = ref<any>(null);
    const isLoading = ref(true);

    watch(
      () => props.iconName,
      async (newVal) => {
        if (!newVal) {
          isLoading.value = false;
          return;
        }
        const parts = newVal.split("/");
        if (parts.length !== 2) {
          isLoading.value = false;
          return;
        }
        const [provider, code] = parts;
        if (!provider || !code) {
          isLoading.value = false;
          return;
        }
        try {
          const library = await loadIconLibrary(provider);
          if (library && code && code in library) {
            IconSelected.value = library[code];
          }
          isLoading.value = false;
        } catch (e) {
          isLoading.value = false;
        }
      },
      { immediate: true },
    );

    return () => {
      if (isLoading.value) {
        return h("div", {
          class: cn("animate-pulse rounded bg-dark-700", props.class),
          style: { width: "1em", height: "1em" },
        });
      }

      if (!IconSelected.value) {
        return h("div", {
          class: cn("rounded border border-dark-600", props.class),
          style: { width: "1em", height: "1em" },
        });
      }

      return h(IconSelected.value, {
        size: props.size,
        class: props.class,
        ...attrs,
      });
    };
  },
});
</script>

<script setup lang="ts">

interface Props {
  value: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: "Select an icon",
  disabled: false,
  className: "",
});

const emit = defineEmits<{
  (e: "update:value", val: string): void;
  (e: "change", val: string): void;
}>();

const isOpen = ref(false);
const search = ref("");
const selectedLibrary = ref("");
const loadedIcons = ref<Record<string, Record<string, any>>>({});
const isLoadingLibrary = ref(false);

const containerRef = ref<HTMLDivElement | null>(null);
const buttonRef = ref<HTMLButtonElement | null>(null);
const dropdownPos = ref({ top: 0, left: 0, width: 0 });

watch(isOpen, async (val) => {
  if (val) {
    await nextTick();
    if (buttonRef.value) {
      const rect = buttonRef.value.getBoundingClientRect();
      dropdownPos.value = {
        top: rect.bottom + window.scrollY + 8,
        left: rect.left + window.scrollX,
        width: rect.width,
      };
    }
  }
});

watch(isOpen, (val) => {
  if (val) {
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEsc);
  } else {
    document.removeEventListener("mousedown", handleOutsideClick);
    document.removeEventListener("keydown", handleEsc);
  }
});

function handleOutsideClick(event: MouseEvent) {
  if (containerRef.value?.contains(event.target as Node)) return;
  const portal = document.getElementById("icon-dropdown-portal");
  if (portal?.contains(event.target as Node)) return;
  isOpen.value = false;
}

function handleEsc(event: KeyboardEvent) {
  if (event.key === "Escape") isOpen.value = false;
}

onUnmounted(() => {
  document.removeEventListener("mousedown", handleOutsideClick);
  document.removeEventListener("keydown", handleEsc);
});

watch(selectedLibrary, async (lib) => {
  if (lib && !(lib in loadedIcons.value)) {
    isLoadingLibrary.value = true;
    try {
      const library = await loadIconLibrary(lib);
      if (library) {
        loadedIcons.value = {
          ...loadedIcons.value,
          [lib]: library,
        };
      }
    } catch (e) {
      // ignore
    } finally {
      isLoadingLibrary.value = false;
    }
  }
});

const filteredIcons = computed(() => {
  const lib = selectedLibrary.value;
  if (!lib || !(lib in loadedIcons.value)) return [];
  const library = loadedIcons.value[lib];
  if (!library) return [];
  const results: { key: string; name: string; component: any }[] = [];
  Object.keys(library).forEach((iconKey) => {
    if (
      search.value === "" ||
      iconKey.toLowerCase().includes(search.value.toLowerCase())
    ) {
      results.push({
        key: `${lib}/${iconKey}`,
        name: iconKey,
        component: library[iconKey],
      });
    }
  });
  return results;
});

function handleIconClick(iconKey: string) {
  emit("update:value", iconKey);
  emit("change", iconKey);
  isOpen.value = false;
}
</script>

<template>
  <div
    ref="containerRef"
    class="relative mt-1.5"
  >
    <button
      ref="buttonRef"
      type="button"
      :disabled="disabled"
      :class="
        cn(
          'flex w-full items-center justify-between rounded-xl border px-4 py-2.5 transition-all outline-none focus:ring-1 focus:ring-accent-500/30 disabled:opacity-50',
          isOpen
            ? 'border-accent-500/60 ring-1 ring-accent-500/30 bg-dark-800'
            : 'border-dark-600 bg-dark-900 hover:bg-dark-800',
          className,
        )
      "
      @click="isOpen = !isOpen"
    >
      <div
        v-if="value"
        class="flex items-center gap-2"
      >
        <!-- Render IconComponent -->
        <IconComponent
          :icon-name="value"
          class="text-xl text-foreground"
        />
        <span class="text-sm text-foreground">
          {{ value.split("/")[1] }}
        </span>
      </div>
      <span
        v-else
        class="text-sm text-dark-400"
      >{{ placeholder }}</span>

      <!-- ChevronDown SVG Icon -->
      <svg
        class="w-4 h-4 text-dark-400 transition-transform duration-200"
        :class="{ 'rotate-180': isOpen }"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M19 9l-7 7-7-7"
        />
      </svg>
    </button>

    <Teleport to="body">
      <div
        v-if="isOpen"
        id="icon-dropdown-portal"
        class="fixed z-1000 bg-dark-800 border border-dark-600 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-96"
        :style="{
          top: `${dropdownPos.top}px`,
          left: `${dropdownPos.left}px`,
          width: `${dropdownPos.width}px`,
        }"
      >
        <div class="p-3 space-y-2 bg-dark-900 border-b border-dark-600">
          <div class="relative">
            <select
              v-model="selectedLibrary"
              class="w-full appearance-none rounded-xl border border-dark-600 bg-dark-800 px-4 py-2 text-sm text-foreground outline-none transition-all focus:border-accent-500/60 focus:ring-1 focus:ring-accent-500/30 icon-selector-library-select"
              @change="search = ''"
            >
              <option
                value=""
                class="bg-dark-800"
              >
                Select Icon Library
              </option>
              <option
                v-for="opt in options"
                :key="opt.key"
                :value="opt.key"
                class="bg-dark-800"
              >
                {{ opt.name }}
              </option>
            </select>

            <div
              class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-dark-400"
            >
              <svg
                class="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>

          <div
            v-if="selectedLibrary"
            class="relative flex items-center gap-2"
          >
            <!-- Search Icon -->
            <div class="absolute left-4 text-xs text-dark-400">
              <svg
                class="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              v-model="search"
              type="text"
              placeholder="Search icons..."
              class="w-full rounded-xl border border-dark-600 bg-dark-800 pl-10 pr-4 py-2 text-sm text-foreground outline-none transition-all focus:border-accent-500/60 focus:ring-1 focus:ring-accent-500/30"
            >
          </div>
        </div>

        <div class="flex-1 overflow-y-auto p-2 min-h-25">
          <div
            v-if="!selectedLibrary"
            class="flex flex-col items-center justify-center py-8 opacity-50"
          >
            <div class="text-sm text-dark-400">
              Please select a library first
            </div>
          </div>

          <div
            v-else-if="isLoadingLibrary"
            class="flex flex-col items-center justify-center py-8"
          >
            <div
              class="h-5 w-5 animate-spin rounded-full border-2 border-accent-500 border-t-transparent"
            />
            <div class="mt-2 text-sm text-dark-400">
              Loading icons...
            </div>
          </div>

          <div
            v-else
            class="grid grid-cols-6 gap-2"
          >
            <button
              v-for="icon in filteredIcons"
              :key="icon.key"
              type="button"
              :class="
                cn(
                  'flex items-center justify-center rounded-lg p-2.5 transition-all hover:bg-accent-500/20 hover:scale-110',
                  value === icon.key
                    ? 'bg-accent-500 text-white shadow-lg shadow-accent-500/30'
                    : 'text-foreground',
                )
              "
              :title="icon.name"
              @click="handleIconClick(icon.key)"
            >
              <component
                :is="icon.component"
                class="text-2xl"
              />
            </button>

            <div
              v-if="filteredIcons.length === 0"
              class="col-span-6 py-8 text-center"
            >
              <p class="text-sm text-dark-400">
                No icons found
              </p>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
