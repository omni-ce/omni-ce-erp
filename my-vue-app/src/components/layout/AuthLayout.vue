<script setup lang="ts">
import { onMounted } from "vue";
import { RouterView, useRouter, useRoute } from "vue-router";
import { useAuthStore } from "@/stores/authStore";
import { useRuleStore } from "@/stores/ruleStore";
import ControlButton from "@/components/shared/ControlButton.vue";

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const { setRules } = useRuleStore();

onMounted(async () => {
  const { isValid, rules } = await authStore.validateToken();
  if (isValid) {
    if (!route.path.startsWith("/select-role")) {
      router.replace("/select-role");
    }
    if (rules) {
      setRules(rules);
    }
  }
});
</script>

<template>
  <div class="relative min-h-screen flex items-center justify-center bg-dark-900 overflow-hidden">
    <!-- top right controls -->
    <div class="absolute top-5 right-5 z-20 flex items-center gap-3">
      <ControlButton />
    </div>

    <!-- Background grid pattern -->
    <div
      class="absolute inset-0 opacity-[0.04]"
      :style="{
        backgroundImage:
          'linear-gradient(rgba(97,97,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(97,97,255,0.3) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
      }"
    />

    <!-- Gradient orbs -->
    <div class="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-accent-500/8 rounded-full blur-[120px]" />
    <div class="absolute bottom-[-20%] right-[-10%] w-[400px] h-[400px] bg-neon-cyan/8 rounded-full blur-[100px]" />

    <!-- Content -->
    <div class="relative z-10 w-full">
      <RouterView />
    </div>
  </div>
</template>
