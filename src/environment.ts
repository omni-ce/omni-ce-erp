export const env = import.meta.env as Record<string, string>;
export let HOST_API = env.VITE_HOST_API || "";
if (window.location.hostname.includes("devtunnels.ms")) {
  HOST_API = "https://t7wxxqtb-1234.asse.devtunnels.ms";
}
if (window.location.hostname.includes("localhost")) {
  HOST_API = "http://localhost:3000";
}
if (window.location.hostname.includes("192.168.")) {
  HOST_API = `${window.location.protocol}//${window.location.hostname}:3000`;
}

export const VITE_SECRET = env.VITE_SECRET || "-";

const isBoolean = (key: string) => {
  const value = env[key] || "false";
  return value === "true" || value === "1";
};

const getSetting = (key: string, fallback: string): string => {
  try {
    const cached = localStorage.getItem(`setting:${key}`);
    if (cached !== null) return cached;
  } catch (e) {
    // Ignore
  }
  return fallback;
};

const getBooleanSetting = (key: string, fallback: boolean): boolean => {
  const value = getSetting(key, fallback ? "true" : "false");
  return value === "true";
};

export const VITE_APP_NAME = getSetting("app_name", "Base Project");
export const VITE_FORCE_LOGIN = getBooleanSetting(
  "is_force_login",
  isBoolean("VITE_FORCE_LOGIN"),
);
export const VITE_HIDE_MAINTENANCE = getBooleanSetting(
  "is_hide_maintenance",
  !isBoolean("VITE_HIDE_MAINTENANCE"),
);
export const VITE_HIDE_DEV_INFO = getBooleanSetting(
  "is_hide_dev_info",
  !isBoolean("VITE_HIDE_DEV_INFO"),
);
export const VITE_HIDE_DOCUMENTATION = getBooleanSetting(
  "is_hide_documentation",
  !isBoolean("VITE_HIDE_DOCUMENTATION"),
);
