<script setup lang="ts">
import { useToast } from "@/composables/useToast";

const { toasts } = useToast();
</script>

<template>
  <Teleport to="body">
    <div class="fixed top-4 right-4 z-[9999] flex flex-col gap-2 max-w-sm">
      <TransitionGroup name="toast">
        <div
          v-for="t in toasts"
          :key="t.id"
          :class="[
            'px-4 py-3 rounded-xl shadow-lg text-sm font-medium backdrop-blur-md border animate-fade-in',
            t.type === 'error'
              ? 'bg-neon-red/90 text-white border-neon-red/50'
              : t.type === 'success'
                ? 'bg-accent-500/90 text-white border-accent-500/50'
                : 'bg-dark-800/90 text-foreground border-dark-600/50',
          ]"
        >
          {{ t.message }}
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-enter-active {
  transition: all 0.3s ease;
}
.toast-leave-active {
  transition: all 0.3s ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(100%);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>
