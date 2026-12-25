"use client";

import * as React from "react";

const TOUCH_QUERY = "(hover: none), (pointer: coarse)";

type DeviceHints = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };

function isTapMode() {
  const nav = navigator as DeviceHints;
  const lowEnd =
    (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) || (nav.hardwareConcurrency ?? 8) <= 2 || nav.connection?.saveData === true;
  return window.matchMedia(TOUCH_QUERY).matches || lowEnd;
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia(TOUCH_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/**
 * True on phones, tablets and low-end devices (very little memory or CPU, or
 * data-saver on). There, room "lights on" effects wait for a tap instead of
 * playing by themselves. Always false while prerendering.
 */
export function useTapMode() {
  return React.useSyncExternalStore(subscribe, isTapMode, () => false);
}
