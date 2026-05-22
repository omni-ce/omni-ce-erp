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

export const VITE_APP_NAME = env.VITE_APP_NAME || "Base Project";
export const VITE_FORCE_LOGIN = isBoolean("VITE_FORCE_LOGIN");
export const VITE_HIDE_MAINTENANCE = !isBoolean("VITE_HIDE_MAINTENANCE");
export const VITE_HIDE_DEV_INFO = !isBoolean("VITE_HIDE_DEV_INFO");
export const VITE_HIDE_DOCUMENTATION = !isBoolean("VITE_HIDE_DOCUMENTATION");
