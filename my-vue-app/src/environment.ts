export const env = import.meta.env as Record<string, string>;

export const VITE_SECRET = env.VITE_SECRET || "-";
