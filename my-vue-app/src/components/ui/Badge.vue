<script setup lang="ts">
import { cn } from "@/lib/utils";

const props = withDefaults(
  defineProps<{
    variant?: "default" | "secondary" | "destructive" | "outline";
    class?: string;
  }>(),
  {
    variant: "default",
    class: "",
  },
);

const base =
  "inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium tracking-wider transition-colors";

const variants: Record<string, string> = {
  default: "bg-badge-light-blue text-accent-500 border border-accent-500/20",
  secondary: "bg-dark-800 text-dark-400 border border-dark-600/40",
  destructive: "bg-neon-red/15 text-neon-red border border-neon-red/20",
  outline: "bg-transparent text-dark-400 border border-dark-600",
};
</script>

<template>
  <span :class="cn(base, variants[props.variant], props.class)">
    <slot />
  </span>
</template>
