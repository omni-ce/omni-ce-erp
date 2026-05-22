import { ref } from "vue";
import { defineStore } from "pinia";
import type { AxiosError } from "axios";

import { authService } from "@/services/auth.service";
import type { User } from "@/types/user";
import type { Rule } from "@/types/rule";

export const useAuthStore = defineStore("auth", () => {
  const user = ref<User | null>(null);
  const token = ref<string | null>(localStorage.getItem("token") ?? null);
  const isLoading = ref<boolean>(true);
  const isAuthenticated = ref<boolean>(false);

  const login = async (
    username: string,
    password: string,
  ): Promise<{ success: boolean; rules?: Rule[] }> => {
    try {
      const response = await authService.login(username, password);
      if (response.data.token) {
        const newToken = response.data.token;
        const loggedUser = response.data.user;
        const rules = response.data.rules;
        localStorage.setItem("token", newToken);
        token.value = newToken;
        user.value = loggedUser;
        isAuthenticated.value = true;
        return { success: true, rules };
      } else {
        return { success: false };
      }
    } catch (error) {
      console.error("Login failed:", error);
      return { success: false };
    }
  };

  const logout = async (): Promise<{ success: boolean; message: string | null }> => {
    try {
      await authService.logout();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      localStorage.removeItem("token");
      token.value = null;
      user.value = null;
      isAuthenticated.value = false;
    }
    return { success: true, message: null };
  };

  const setAuthenticated = (value: boolean) => {
    isAuthenticated.value = value;
  };

  const validateToken = async (
    retrigger = false,
  ): Promise<{ isValid: boolean; rules?: Rule[] }> => {
    if (!token.value) {
      isAuthenticated.value = false;
      isLoading.value = false;
      return { isValid: false };
    }
    if (isAuthenticated.value && !retrigger) return { isValid: true };
    try {
      const resp = await authService.validate();
      const validatedUser = resp.data.user;
      const rules = resp.data.rules;
      user.value = validatedUser;
      isAuthenticated.value = true;
      isLoading.value = false;
      return { isValid: true, rules };
    } catch (err) {
      const error = err as AxiosError;
      if (error.response?.status === 401) {
        isAuthenticated.value = false;
        token.value = null;
        isLoading.value = false;
      }
      return { isValid: false };
    }
  };

  return {
    user,
    token,
    isLoading,
    isAuthenticated,
    login,
    logout,
    setAuthenticated,
    validateToken,
  };
});
