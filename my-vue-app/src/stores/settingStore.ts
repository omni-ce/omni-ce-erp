import { ref } from "vue";
import { defineStore } from "pinia";
import { settingService } from "@/services/setting.service";

export const useSettingStore = defineStore("setting", () => {
  const settings = ref<Record<string, string>>({});
  const isLoading = ref<boolean>(true);

  const fetchSettings = async (): Promise<Record<string, string>> => {
    const values = settings.value;
    if (Object.keys(values).length > 0) {
      return values;
    }
    try {
      const data = await settingService.getAll();
      const settingsMap: Record<string, string> = {};
      Object.entries(data).forEach(([key, val]) => {
        if (val !== undefined) {
          settingsMap[key] = val;
        }
      });
      settings.value = settingsMap;
      isLoading.value = false;
      return settingsMap;
    } catch (error) {
      console.error("Failed to fetch settings:", error);
      isLoading.value = false;
      return {};
    }
  };

  const getSetting = (key: string, fallback: string): string => {
    const val = settings.value[key];
    return val ?? fallback;
  };

  const getBooleanSetting = (key: string, fallback: boolean): boolean => {
    const val = settings.value[key];
    if (val === undefined) return fallback;
    return val === "true" || val === "1";
  };

  const setSettingsState = async (data: Record<string, string>) => {
    try {
      await settingService.setSettings(data);
      const newData = await settingService.getAll();
      const settingsMap: Record<string, string> = {};
      Object.entries(newData).forEach(([key, val]) => {
        if (val !== undefined) {
          settingsMap[key] = val;
        }
      });
      settings.value = { ...settings.value, ...settingsMap };
    } catch (error) {
      console.error("Failed to save settings:", error);
      throw error;
    }
  };

  return {
    settings,
    isLoading,
    fetchSettings,
    getSetting,
    getBooleanSetting,
    setSettingsState,
  };
});
