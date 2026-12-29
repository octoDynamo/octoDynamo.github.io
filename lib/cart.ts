"use client";

import { useSyncExternalStore } from "react";
import { codes, type Code } from "@/content/projects";

const KEY = "basket";
const EMPTY: Code[] = [];
let basket: Code[] | null = null;
const listeners = new Set<() => void>();

function read(): Code[] {
  if (basket) return basket;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    basket = Array.isArray(saved) ? codes.filter((c) => saved.includes(c)) : EMPTY;
  } catch {
    basket = EMPTY;
  }
  return basket;
}

function write(next: Code[]) {
  basket = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage can be blocked. The basket then lasts until the page closes.
  }
  listeners.forEach((l) => l());
}

export const cart = {
  add: (code: Code) => {
    if (!read().includes(code)) write([...read(), code]);
  },
  remove: (code: Code) => write(read().filter((c) => c !== code)),
  clear: () => write(EMPTY),
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);
