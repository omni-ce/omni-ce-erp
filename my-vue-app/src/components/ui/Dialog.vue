<script lang="ts">
import { defineComponent, h, onMounted, onUnmounted, type PropType, Teleport } from "vue";
import { cn } from "@/lib/utils";
import { IconComponent } from "@/components/shared/IconSelector.vue";
import ControlButton from "@/components/shared/ControlButton.vue";

export const Dialog = defineComponent({
  name: "UiDialog",
  props: {
    open: { type: Boolean, required: true },
    width: { type: String, default: "480px" },
    height: { type: String, default: "auto" },
    closeOnOverlayClick: { type: Boolean, default: true },
  },
  emits: ["close"],
  setup(props, { slots, emit }) {
    function onKeydown(e: KeyboardEvent) {
      if (e.key === "Escape") emit("close");
    }

    onMounted(() => document.addEventListener("keydown", onKeydown));
    onUnmounted(() => document.removeEventListener("keydown", onKeydown));

    return () => {
      if (!props.open) return null;
      return h(Teleport, { to: "body" }, [
        h("div", { class: "fixed inset-0 z-50 flex items-center justify-center" }, [
          // Overlay
          h("div", {
            class: "fixed inset-0 bg-black/40 backdrop-blur-sm animate-fade-in",
            onClick: () => props.closeOnOverlayClick && emit("close"),
          }),
          // Control Button
          h(
            "div",
            {
              class:
                "fixed top-4 right-4 z-60 animate-fade-in flex items-center gap-2 bg-dark-900/90 backdrop-blur-md rounded-lg p-2 shadow-sm border border-dark-600/40",
            },
            [h(ControlButton)],
          ),
          // Content wrapper
          h(
            "div",
            {
              class: "relative z-10 w-full mx-4 animate-fade-in",
              style: { maxWidth: props.width, height: props.height },
            },
            slots.default?.(),
          ),
        ]),
      ]);
    };
  },
});

export const DialogContent = defineComponent({
  name: "DialogContent",
  props: {
    class: { type: String, default: "" },
    showClose: { type: Boolean, default: true },
  },
  emits: ["close"],
  setup(props, { slots, emit }) {
    return () =>
      h(
        "div",
        {
          class: cn(
            "rounded-3xl border border-dark-600/40 bg-dark-900 backdrop-blur-xl p-6 shadow-[0_2px_48px_rgba(205,208,223,0.4)] space-y-5 max-h-[90vh] overflow-y-auto relative",
            props.class,
          ),
        },
        [
          slots.default?.(),
          props.showClose
            ? h(
                "button",
                {
                  type: "button",
                  class:
                    "absolute right-4 top-4 rounded-lg p-2 text-dark-400 hover:text-foreground hover:bg-dark-800 transition-all focus:outline-none",
                  onClick: () => emit("close"),
                },
                [
                  h(IconComponent, {
                    iconName: "Ri/RiCloseLine",
                    class: "h-4 w-4",
                  }),
                ],
              )
            : null,
        ],
      );
  },
});

export const DialogHeader = defineComponent({
  name: "DialogHeader",
  props: { class: { type: String, default: "" } },
  setup(props, { slots }) {
    return () =>
      h(
        "div",
        { class: cn("flex flex-col space-y-1.5", props.class) },
        slots.default?.(),
      );
  },
});

export const DialogFooter = defineComponent({
  name: "DialogFooter",
  props: { class: { type: String, default: "" } },
  setup(props, { slots }) {
    return () =>
      h(
        "div",
        {
          class: cn(
            "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-2",
            props.class,
          ),
        },
        slots.default?.(),
      );
  },
});

export const DialogTitle = defineComponent({
  name: "DialogTitle",
  props: { class: { type: String, default: "" } },
  setup(props, { slots }) {
    return () =>
      h(
        "h2",
        { class: cn("text-lg font-bold text-foreground", props.class) },
        slots.default?.(),
      );
  },
});
</script>

<script setup lang="ts">
// Exports Dialog components via the <script lang="ts"> block above.
</script>

<template>
  <div />
</template>
