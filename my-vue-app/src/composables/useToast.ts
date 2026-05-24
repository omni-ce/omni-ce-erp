import { ref, type Ref } from "vue";

export interface ToastItem {
  id: number;
  message: string;
  type: "error" | "success" | "info";
}

const toasts: Ref<ToastItem[]> = ref([]);
let nextId = 0;

function addToast(message: string, type: ToastItem["type"] = "error") {
  const id = nextId++;
  toasts.value.push({ id, message, type });
  setTimeout(() => {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }, 4000);
}

export const toast = {
  error: (msg: string) => addToast(msg, "error"),
  success: (msg: string) => addToast(msg, "success"),
  info: (msg: string) => addToast(msg, "info"),
};

export function useToast() {
  return { toasts, toast };
}
