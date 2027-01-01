"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { createSeed } from "./seed";
import type { AppState, DayLog } from "./types";
import { todayISO } from "./dates";

const DB_NAME = "year-of-becoming";
const STORE = "state";
const KEY = "current";

type StoreValue = {
  state: AppState;
  ready: boolean;
  savedAt: string | null;
  update: (recipe: (draft: AppState) => void) => void;
  replace: (next: AppState) => void;
  reset: () => void;
};

const StoreContext = createContext<StoreValue | null>(null);

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function readState(): Promise<AppState | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const request = tx.objectStore(STORE).get(KEY);
      request.onsuccess = () => resolve((request.result as AppState | undefined) ?? null);
      request.onerror = () => reject(request.error);
    });
  } catch {
    const raw = localStorage.getItem(DB_NAME);
    return raw ? (JSON.parse(raw) as AppState) : null;
  }
}

async function writeState(state: AppState) {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(state, KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    localStorage.setItem(DB_NAME, JSON.stringify(state));
  }
}

export function emptyDay(date: string): DayLog {
  return {
    date,
    priorities: ["", "", ""],
    notes: "",
    gratitude: "",
    scripture: "",
    prayer: "",
    water: 0,
    sleep: null,
    movement: false,
    eating: false,
    bible: false,
    prayed: false,
    devotional: false,
    hairRoutine: false,
    skincare: false,
  };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(createSeed);
  const [ready, setReady] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    readState()
      .then((saved) => {
        if (cancelled) return;
        if (saved && saved.version === 1) setState(saved);
        setReady(true);
      })
      .catch(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const handle = window.setTimeout(() => {
      writeState(state)
        .then(() => setSavedAt(new Date().toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" })))
        .catch(() => setSavedAt(null));
    }, 180);
    return () => window.clearTimeout(handle);
  }, [state, ready]);

  const value = useMemo<StoreValue>(
    () => ({
      state,
      ready,
      savedAt,
      update: (recipe) => {
        setState((prev) => {
          const next = structuredClone(prev);
          recipe(next);
          return next;
        });
      },
      replace: (next) => setState(next),
      reset: () => setState(createSeed()),
    }),
    [state, ready, savedAt],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useLife() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useLife must be used within StoreProvider");
  return value;
}

export function useDay(date = todayISO()) {
  const { state, update } = useLife();
  const day = state.days[date] ?? emptyDay(date);
  const setDay = (recipe: (draft: DayLog) => void) => {
    update((draft) => {
      const current = draft.days[date] ?? emptyDay(date);
      recipe(current);
      draft.days[date] = current;
    });
  };
  return { day, setDay };
}
