<script lang="ts">
import { defineComponent, h } from "vue";
import { cn } from "@/lib/utils";

export const Table = defineComponent({
  name: "UiTable",
  props: { class: { type: String, default: "" } },
  setup(props, { slots }) {
    return () =>
      h("div", { class: "overflow-x-auto" }, [
        h(
          "table",
          { class: cn("w-full text-sm text-left", props.class) },
          slots.default?.(),
        ),
      ]);
  },
});

export const TableHeader = defineComponent({
  name: "TableHeader",
  props: { class: { type: String, default: "" } },
  setup(props, { slots }) {
    return () =>
      h(
        "thead",
        {
          class: cn(
            "border-b border-dark-600/60 text-xs text-dark-400 uppercase tracking-wider font-medium bg-dark-800",
            props.class,
          ),
        },
        slots.default?.(),
      );
  },
});

export const TableBody = defineComponent({
  name: "TableBody",
  props: { class: { type: String, default: "" } },
  setup(props, { slots }) {
    return () => h("tbody", { class: cn("", props.class) }, slots.default?.());
  },
});

export const TableRow = defineComponent({
  name: "TableRow",
  props: { class: { type: String, default: "" } },
  setup(props, { slots }) {
    return () =>
      h(
        "tr",
        {
          class: cn(
            "border-b border-dark-600/30 hover:bg-dark-800/50 transition-colors",
            props.class,
          ),
        },
        slots.default?.(),
      );
  },
});

export const TableHead = defineComponent({
  name: "TableHead",
  props: { class: { type: String, default: "" } },
  setup(props, { slots }) {
    return () =>
      h(
        "th",
        {
          class: cn("px-4 py-3 font-medium whitespace-nowrap", props.class),
        },
        slots.default?.(),
      );
  },
});

export const TableCell = defineComponent({
  name: "TableCell",
  props: {
    class: { type: String, default: "" },
    colspan: { type: Number, default: undefined },
  },
  setup(props, { slots }) {
    return () =>
      h(
        "td",
        {
          class: cn("px-4 py-3 text-foreground", props.class),
          colspan: props.colspan,
        },
        slots.default?.(),
      );
  },
});
</script>

<script setup lang="ts">
// Exports Table components via the <script lang="ts"> block above.
</script>

<template>
  <div />
</template>
