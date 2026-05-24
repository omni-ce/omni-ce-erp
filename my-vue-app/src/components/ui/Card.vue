<script lang="ts">
import { defineComponent, h } from "vue";
import { cn } from "@/lib/utils";

export const Card = defineComponent({
  name: "Card",
  props: { class: { type: String, default: "" } },
  setup(props, { slots }) {
    return () =>
      h(
        "div",
        {
          class: cn(
            "bg-dark-900 border border-dark-600/40 rounded-3xl overflow-hidden shadow-[0_2px_24px_rgba(205,208,223,0.2)]",
            props.class,
          ),
        },
        slots.default?.(),
      );
  },
});

export const CardHeader = defineComponent({
  name: "CardHeader",
  props: { class: { type: String, default: "" } },
  setup(props, { slots }) {
    return () =>
      h(
        "div",
        { class: cn("px-6 py-4 border-b border-dark-600/40", props.class) },
        slots.default?.(),
      );
  },
});

export const CardTitle = defineComponent({
  name: "CardTitle",
  props: { class: { type: String, default: "" } },
  setup(props, { slots }) {
    return () =>
      h(
        "h3",
        { class: cn("text-sm font-semibold text-foreground", props.class) },
        slots.default?.(),
      );
  },
});

export const CardContent = defineComponent({
  name: "CardContent",
  props: { class: { type: String, default: "" } },
  setup(props, { slots }) {
    return () =>
      h("div", { class: cn("px-6 py-4", props.class) }, slots.default?.());
  },
});

export const CardFooter = defineComponent({
  name: "CardFooter",
  props: { class: { type: String, default: "" } },
  setup(props, { slots }) {
    return () =>
      h(
        "div",
        {
          class: cn("px-6 py-4 border-t border-dark-600/40", props.class),
        },
        slots.default?.(),
      );
  },
});
</script>

<script setup lang="ts">
// This file exports Card components via the <script lang="ts"> block above.
// Usage: import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/Card.vue"
</script>

<template>
  <div />
</template>
