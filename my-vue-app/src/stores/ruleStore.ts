import { ref } from "vue";
import { defineStore } from "pinia";
import type { Rule } from "@/types/rule";

export type RuleType = "create" | "read" | "update" | "delete" | "set";

export interface RoleSelected {
  division_id: string;
  role_id: string;
}

export const useRuleStore = defineStore("rule", () => {
  const loadRoleSelected = (): RoleSelected | null => {
    try {
      const raw = localStorage.getItem("role_selected");
      if (raw) return JSON.parse(raw) as RoleSelected;
    } catch {
      // ignore
    }
    return null;
  };

  const role_selected = ref<RoleSelected | null>(loadRoleSelected());
  const rules = ref<Rule[]>([]);

  const setRoleSelected = (role: RoleSelected | null) => {
    if (role) {
      localStorage.setItem("role_selected", JSON.stringify(role));
    } else {
      localStorage.removeItem("role_selected");
    }
    role_selected.value = role;
  };

  const clearRoleSelected = () => {
    localStorage.removeItem("role_selected");
    role_selected.value = null;
  };

  const setRules = (newRules: Rule[]) => {
    rules.value = newRules;
  };

  return {
    role_selected,
    rules,
    setRoleSelected,
    clearRoleSelected,
    setRules,
  };
});
