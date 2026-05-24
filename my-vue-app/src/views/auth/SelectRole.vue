<script setup lang="ts">
import { onMounted, watch } from "vue";
import { useRouter } from "vue-router";
import { useLanguageStore } from "@/stores/languageStore";
import { useAuthStore } from "@/stores/authStore";
import { useRuleStore } from "@/stores/ruleStore";
import { useSettingStore } from "@/stores/settingStore";
import { IconComponent } from "@/components/shared/IconSelector.vue";
import ControlButton from "@/components/shared/ControlButton.vue";

const router = useRouter();
const { language } = useLanguageStore();
const authStore = useAuthStore();
const ruleStore = useRuleStore();
const settingStore = useSettingStore();

const appName = settingStore.getSetting("app_name", "Base Project");
const isForceLogin = settingStore.getBooleanSetting("is_force_login", false);

// Check auth
onMounted(async () => {
  const { isValid, rules } = await authStore.validateToken();
  if (!isValid) {
    router.replace(isForceLogin ? "/" : "/login");
    return;
  }
  if (rules) {
    ruleStore.setRules(rules);
  }
});

// If su, skip this page
watch(
  () => [authStore.isLoading, authStore.user],
  () => {
    if (!authStore.isLoading && authStore.user) {
      if (authStore.user.role === "su") {
        router.replace("/app/dashboard");
      }
    }
  },
  { immediate: true },
);

// If already has role_selected, redirect
watch(
  () => [authStore.isLoading, ruleStore.role_selected],
  () => {
    if (!authStore.isLoading && ruleStore.role_selected) {
      router.replace("/app/dashboard");
    }
  },
  { immediate: true },
);

// TODO: Replace with RoleStepper component when available
const mockDivisions = [
  { id: "div-1", name: "Engineering" },
  { id: "div-2", name: "Operations" },
];

const handleSelectRole = (divisionId: string, roleId: string) => {
  ruleStore.setRoleSelected({ division_id: divisionId, role_id: roleId });
  router.replace("/app/dashboard");
};
</script>

<template>
  <div
    class="relative min-h-screen flex items-center justify-center bg-dark-900 overflow-hidden"
  >
    <!-- top right -->
    <div class="absolute top-5 right-5 z-20 flex items-center gap-3">
      <ControlButton />
    </div>

    <!-- Background grid -->
    <div
      class="absolute inset-0 opacity-[0.03]"
      :style="{
        backgroundImage:
          'linear-gradient(rgba(99,102,241,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.3) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
      }"
    />

    <!-- Gradient orbs -->
    <div
      class="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-accent-500/10 rounded-full blur-[120px]"
    />
    <div
      class="absolute bottom-[-20%] right-[-10%] w-[400px] h-[400px] bg-neon-cyan/8 rounded-full blur-[100px]"
    />

    <div
      class="relative z-10 w-full flex flex-col items-center px-4 animate-fade-in py-10"
    >
      <!-- Logo -->
      <div class="flex items-center gap-3 mb-8">
        <svg
          width="48"
          height="48"
          viewBox="0 0 28 28"
          fill="none"
          class="w-12 h-12"
        >
          <path
            d="M14 2L26 8v12l-12 6L2 20V8l12-6z"
            fill="#0fff87"
            stroke="#0fff87"
            stroke-width="1.5"
            stroke-linejoin="round"
          />
          <path
            d="M14 8v12M8 14h12"
            stroke="#0b132b"
            stroke-width="2"
            stroke-linecap="round"
          />
        </svg>
        <div>
          <h1 class="text-2xl font-bold text-foreground tracking-tight">
            {{ appName }}
          </h1>
          <p class="text-xs text-dark-400">
            {{ language("auth_select_role") }}
          </p>
        </div>
      </div>

      <!-- Card -->
      <div class="w-full max-w-md">
        <div
          class="bg-dark-800 backdrop-blur-xl border border-dark-600 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/20"
        >
          <!-- Header -->
          <div class="flex items-center justify-center gap-2 mb-6">
            <IconComponent
              icon-name="Ri/RiShieldCheckLine"
              class-name="w-5 h-5 text-dark-300"
            />
            <span class="text-sm text-dark-400">
              {{ language("auth_select_division_and_role") }}
            </span>
          </div>

          <!-- Welcome -->
          <div
            v-if="authStore.user"
            class="mb-8 p-4 bg-dark-900 rounded-xl border border-dark-600/30 text-center"
          >
            <p class="text-sm text-dark-300">
              {{ language("auth_welcome") }}
            </p>
            <p class="text-lg font-semibold text-foreground">
              {{ authStore.user.name }}
            </p>
          </div>

          <!-- Role Selection (simplified - full RoleStepper to be added) -->
          <div class="space-y-3">
            <button
              v-for="division in mockDivisions"
              :key="division.id"
              class="w-full p-4 bg-dark-900 hover:bg-dark-800 border border-dark-600/30 hover:border-accent-500/30 rounded-xl text-left transition-all duration-200 group cursor-pointer"
              @click="handleSelectRole(division.id, 'role-default')"
            >
              <div class="flex items-center justify-between">
                <div>
                  <p
                    class="text-sm font-medium text-foreground group-hover:text-accent-500 transition-colors"
                  >
                    {{ division.name }}
                  </p>
                </div>
                <IconComponent
                  icon-name="Hi/HiOutlineArrowRight"
                  class-name="w-4 h-4 text-dark-400 group-hover:text-accent-500 transition-colors"
                />
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
