import { Fragment } from "react/jsx-runtime";

import { useRegisterSW } from "virtual:pwa-register/react";

import "@/PWABadge.css";

function PWABadge() {
  // check for updates every hour
  const period = 60 * 60 * 1000;

  const {
    offlineReady: [_offlineReady, _setOfflineReady],
    needRefresh: [needRefresh, _setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(swUrl, r) {
      if (period <= 0) return;
      const registration = r as unknown as ServiceWorkerRegistration;
      if (registration.active?.state === "activated") {
        registerPeriodicSync(period, swUrl, registration);
      } else if (registration.installing) {
        registration.installing.addEventListener("statechange", (e) => {
          const sw = e.target as ServiceWorker;
          if (sw.state === "activated")
            registerPeriodicSync(period, swUrl, registration);
        });
      }
    },
  });

  // function close() {
  //   setOfflineReady(false);
  //   setNeedRefresh(false);
  // }

  return (
    <div className="PWABadge" role="alert" aria-labelledby="toast-message">
      {needRefresh && (
        <div className="fixed inset-0 z-99999 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="flex flex-col items-center gap-5 p-8 bg-dark-900/90 border border-dark-800 rounded-2xl shadow-2xl backdrop-blur-md max-w-xs w-full text-center">
            {/* Logo Loader */}
            <div className="relative w-14 h-14 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-accent-500/20"></div>
              <div className="absolute inset-0 rounded-full border-4 border-t-accent-500 border-r-accent-500 animate-spin"></div>
              {/* Central glowing pulse dot */}
              <div className="w-3.5 h-3.5 rounded-full bg-accent-500 animate-pulse"></div>
            </div>

            <div className="flex flex-col gap-1.5 mt-2">
              <span
                id="toast-message"
                className="text-foreground font-bold text-base tracking-wide block"
              >
                Updating Application
                {(() => {
                  updateServiceWorker(true);
                  return <Fragment></Fragment>;
                })()}
              </span>
              <span className="text-dark-300 text-xs font-medium tracking-wider uppercase animate-pulse">
                Auto Refresh ...
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PWABadge;

/**
 * This function will register a periodic sync check every hour, you can modify the interval as needed.
 */
function registerPeriodicSync(
  period: number,
  swUrl: string,
  r: ServiceWorkerRegistration,
) {
  if (period <= 0) return;

  setInterval(async () => {
    if ("onLine" in navigator && !navigator.onLine) return;

    const resp = await fetch(swUrl, {
      cache: "no-store",
      headers: {
        cache: "no-store",
        "cache-control": "no-cache",
      },
    });

    if (resp.status === 200) await r.update();
  }, period);
}
