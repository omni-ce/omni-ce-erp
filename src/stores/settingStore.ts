import { create } from "zustand";
import { settingService } from "@/services/setting.service";

interface SettingState {
  settings: Record<string, string>;
  isLoading: boolean;
  fetchSettings: () => Promise<Record<string, string>>;
  getSetting: (key: string, fallback: string) => string;
  getBooleanSetting: (key: string, fallback: boolean) => boolean;
  setSettingsState: (data: Record<string, string>) => Promise<void>;
}

export const useSettingStore = create<SettingState>()((set, get) => ({
  settings: {},
  isLoading: true,
  fetchSettings: async () => {
    const values = get().settings;
    // If settings are already loaded, return them immediately
    if (Object.keys(values).length > 0) {
      return values;
    }
    try {
      const data = await settingService.getAll();
      const settings: Record<string, string> = {};
      Object.entries(data).forEach(([key, val]) => {
        if (val !== undefined) {
          settings[key] = val;
        }
      });
      set({ settings, isLoading: false });
      return settings;
    } catch (error) {
      console.error("Failed to fetch settings:", error);
      set({ isLoading: false });
      return {};
    }
  },
  getSetting: (key: string, fallback: string): string => {
    const val = get().settings[key];
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    return val ?? fallback;
  },
  getBooleanSetting: (key: string, fallback: boolean): boolean => {
    const val = get().settings[key];
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (val === undefined) return fallback;
    return val === "true" || val === "1";
  },
  setSettingsState: async (data: Record<string, string>) => {
    try {
      await settingService.setSettings(data);
      const newData = await settingService.getAll();
      const settings: Record<string, string> = {};
      Object.entries(newData).forEach(([key, val]) => {
        if (val !== undefined) {
          settings[key] = val;
        }
      });
      set((state) => ({
        settings: { ...state.settings, ...settings },
      }));
    } catch (error) {
      console.error("Failed to save settings:", error);
      throw error;
    }
  },
}));
