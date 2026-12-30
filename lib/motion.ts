"use client";

import { useSyncExternalStore } from "react";

/**
 * Some devices ask websites for less movement: a setting for people who get dizzy, but also what Windows
 * does when "Animation effects" is off. The shop then stands still, unless the visitor asks for movement here.
 */

const KEY = "motion";
let wanted = false;
let loaded = false;
let query: MediaQueryList | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());

function load() {
  if (loaded) return;
  loaded = true;
  query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", tell);
  try {
    wanted = localStorage.getItem(KEY) === "on";
  } catch {
    // Storage can be blocked
  }
}

/** Whether the device asks for less movement, whatever the visitor chose here. */
const reduced = () => (load(), query!.matches);
/** Whether the shop should stand still. */
export const isCalm = () => reduced() && !wanted;

export function setMotion(to: boolean) {
  load();
  wanted = to;
  try {
    localStorage.setItem(KEY, to ? "on" : "off");
  } catch {
    // The choice then lasts until the page closes
  }
  tell();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useReduced = () => useSyncExternalStore(subscribe, reduced, () => false);
export const useCalm = () => useSyncExternalStore(subscribe, isCalm, () => false);
