import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    let cancelled = false;
    void import("virtual:pwa-register").then(({ registerSW }) => {
      if (!cancelled) registerSW({ immediate: true });
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return null;
}
