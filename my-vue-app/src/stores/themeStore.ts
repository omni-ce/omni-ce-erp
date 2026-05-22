import { ref } from "vue";
import { defineStore } from "pinia";

export const useThemeStore = defineStore("theme", () => {
  const getInitialTheme = (): boolean => {
    try {
      const saved = localStorage.getItem("app-theme");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.state && typeof parsed.state === "object" && "isDarkMode" in parsed.state) {
          return !!parsed.state.isDarkMode;
        }
      }
    } catch (e) {
      // ignore
    }
    return false;
  };

  const isDarkMode = ref<boolean>(getInitialTheme());

  const toggleTheme = () => {
    isDarkMode.value = !isDarkMode.value;
    try {
      localStorage.setItem(
        "app-theme",
        JSON.stringify({ state: { isDarkMode: isDarkMode.value } }),
      );
    } catch (e) {
      // ignore
    }
  };

  return {
    isDarkMode,
    toggleTheme,
  };
});
