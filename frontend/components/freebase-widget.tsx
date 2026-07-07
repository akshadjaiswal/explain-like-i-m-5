"use client";

import { useEffect, useRef } from "react";

type FreebaseFn = ((...args: unknown[]) => void) & { q?: unknown[][] };

export function FreebaseWidget() {
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    if (!window.Freebase) {
      const fb: FreebaseFn = (...args: unknown[]) => {
        fb.q = fb.q ?? [];
        fb.q.push(args);
      };
      window.Freebase = fb;
    }

    window.Freebase("init", { org: "explain-like-i-am-5" });

    const script = document.createElement("script");
    script.src = "https://freebase.vercel.app/cdn/v1/sdk.js";
    script.async = true;
    document.head.appendChild(script);
  }, []);

  return null;
}
