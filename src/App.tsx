import { useEffect, useMemo } from "react";
import { Fragment } from "react/jsx-runtime";
import { RouterProvider } from "react-router/dom";
import { createBrowserRouter } from "react-router";

import PWABadge from "@/PWABadge";

import { getRoutes } from "@/routers";
import { use_offline_app } from "@/constant";
import { useThemeStore } from "@/stores/themeStore";
import { useSettingStore } from "@/stores/settingStore";

export default function App() {
  const { isDarkMode } = useThemeStore();
  const fetchSettings = useSettingStore((state) => state.fetchSettings);
  const isLoading = useSettingStore((state) => state.isLoading);
  const isForceLogin = useSettingStore((state) =>
    state.getBooleanSetting("is_force_login", false),
  );

  // Fetch settings once at initial boot (all accesses: login/non-login)
  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.removeAttribute("data-theme");
    } else {
      root.setAttribute("data-theme", "light");
    }
  }, [isDarkMode]);

  const router = useMemo(() => {
    return createBrowserRouter(getRoutes(isForceLogin));
  }, [isForceLogin]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-dark-900 select-none">
        <div className="flex flex-col items-center gap-4">
          <div className="relative flex items-center justify-center">
            {/* Outer pulsing glow */}
            <div className="absolute h-14 w-14 animate-ping rounded-full bg-accent-500/20" />
            {/* Spinning gradient ring */}
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-accent-500 border-t-transparent" />
          </div>
          <p className="text-sm font-medium text-dark-300 animate-pulse tracking-wide mt-2">
            Loading configuration...
          </p>
        </div>
      </div>
    );
  }

  return (
    <Fragment>
      <RouterProvider router={router} />
      {(use_offline_app as unknown as boolean) && <PWABadge />}
    </Fragment>
  );
}
