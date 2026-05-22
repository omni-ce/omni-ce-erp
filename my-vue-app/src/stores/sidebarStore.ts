import { ref } from "vue";
import { defineStore } from "pinia";

export const useSidebarStore = defineStore("sidebar", () => {
  const getInitialCollapsed = (): boolean => {
    try {
      const saved = localStorage.getItem("app-sidebar");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.state && typeof parsed.state === "object" && "isCollapsed" in parsed.state) {
          return !!parsed.state.isCollapsed;
        }
      }
    } catch (e) {
      // ignore
    }
    return false;
  };

  const getInitialMobileOpen = (): boolean => {
    try {
      const saved = localStorage.getItem("app-sidebar");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.state && typeof parsed.state === "object" && "isMobileOpen" in parsed.state) {
          return !!parsed.state.isMobileOpen;
        }
      }
    } catch (e) {
      // ignore
    }
    return false;
  };

  const isCollapsed = ref<boolean>(getInitialCollapsed());
  const isMobileOpen = ref<boolean>(getInitialMobileOpen());

  const saveToStorage = () => {
    try {
      localStorage.setItem(
        "app-sidebar",
        JSON.stringify({
          state: {
            isCollapsed: isCollapsed.value,
            isMobileOpen: isMobileOpen.value,
          },
        }),
      );
    } catch (e) {
      // ignore
    }
  };

  const toggleCollapse = () => {
    isCollapsed.value = !isCollapsed.value;
    saveToStorage();
  };

  const setCollapsed = (collapsed: boolean) => {
    isCollapsed.value = collapsed;
    saveToStorage();
  };

  const setMobileOpen = (open: boolean) => {
    isMobileOpen.value = open;
    saveToStorage();
  };

  return {
    isCollapsed,
    isMobileOpen,
    toggleCollapse,
    setCollapsed,
    setMobileOpen,
  };
});
