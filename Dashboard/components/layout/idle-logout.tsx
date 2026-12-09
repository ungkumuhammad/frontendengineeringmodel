"use client";

import { useEffect } from "react";
import { idleLogout } from "@/app/login/actions";

/** Sign out after this long without user activity. */
export const IDLE_TIMEOUT_MS = 5 * 60 * 60 * 1000;
const STORAGE_KEY = "fee:last-activity";
const EVENTS = ["mousedown", "keydown", "scroll", "touchstart", "pointermove"] as const;

/**
 * Tracks user activity (shared across tabs via localStorage) and, after 5 hours
 * idle, signs the user out and sends them to /login?reason=idle.
 */
export function IdleLogout() {
  useEffect(() => {
    let done = false;
    let lastWrite = 0;

    const read = () => Number(localStorage.getItem(STORAGE_KEY)) || Date.now();
    const touch = () => {
      const now = Date.now();
      if (now - lastWrite < 5000) return; // throttle writes
      lastWrite = now;
      localStorage.setItem(STORAGE_KEY, String(now));
    };

    const expire = () => {
      if (done) return;
      done = true;
      localStorage.removeItem(STORAGE_KEY);
      void idleLogout();
    };
    const check = () => {
      if (Date.now() - read() >= IDLE_TIMEOUT_MS) expire();
    };

    // A tab reopened after the limit counts as idle too.
    check();
    if (done) return;
    lastWrite = 0;
    touch();

    EVENTS.forEach((e) => window.addEventListener(e, touch, { passive: true }));
    document.addEventListener("visibilitychange", check);
    const timer = window.setInterval(check, 30_000);

    return () => {
      EVENTS.forEach((e) => window.removeEventListener(e, touch));
      document.removeEventListener("visibilitychange", check);
      window.clearInterval(timer);
    };
  }, []);

  return null;
}
