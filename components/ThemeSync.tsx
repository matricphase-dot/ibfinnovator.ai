"use client";

import { useEffect } from "react";

export default function ThemeSync() {
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("ibf_theme");
      if (saved === "light" || saved === "warm" || saved === "dark") {
        document.documentElement.dataset.theme = saved;
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  return null;
}
