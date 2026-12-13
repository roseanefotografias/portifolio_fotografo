"use client";

import { useEffect } from "react";

export function applyThemeColors(colors: {
  primaryColor?: string | null;
  secondaryColor?: string | null;
  accentColor?: string | null;
}) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (colors.primaryColor) {
    root.style.setProperty("--theme-primary", colors.primaryColor);
  }
  if (colors.secondaryColor) {
    root.style.setProperty("--theme-secondary", colors.secondaryColor);
  }
  if (colors.accentColor) {
    root.style.setProperty("--theme-accent", colors.accentColor);
  }
}

export function ThemeSync() {
  useEffect(() => {
    let active = true;

    const syncFromApi = () => {
      fetch("/api/settings", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!active || !data) return;
          applyThemeColors({
            primaryColor: data.primaryColor || "#000000",
            secondaryColor: data.secondaryColor || "#FFFFFF",
            accentColor: data.accentColor || "#EA580C",
          });
        })
        .catch(() => {
          // Mantém as cores padrão em caso de falha ou lentidão
        });
    };

    syncFromApi();

    const handleThemeUpdated = (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail) {
        applyThemeColors(customEvent.detail);
      } else {
        syncFromApi();
      }
    };

    window.addEventListener("theme-settings-updated", handleThemeUpdated);

    return () => {
      active = false;
      window.removeEventListener("theme-settings-updated", handleThemeUpdated);
    };
  }, []);

  return null;
}