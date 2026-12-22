import { useSyncExternalStore } from "react";

/**
 * The little that the page and the mechanism need to know about each other.
 * Everything that changes with every frame stays out of it.
 */
interface MechanismState {
  /** This browser can show the live object. */
  available: boolean;
  /** The live object is being fetched and made. */
  building: boolean;
  /** The live object is on screen and the still image can go. */
  ready: boolean;
  /** The visitor has asked to see the object taken apart. */
  exploring: boolean;
}

const initial: MechanismState = { available: false, building: false, ready: false, exploring: false };
let current = initial;
const listeners = new Set<() => void>();

export const mechanismStore = {
  get: () => current,
  set(change: Partial<MechanismState>) {
    const keys = Object.keys(change) as Array<keyof MechanismState>;
    if (keys.every((key) => change[key] === current[key])) return;
    current = { ...current, ...change };
    for (const listener of listeners) listener();
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export const useMechanismState = () => useSyncExternalStore(mechanismStore.subscribe, mechanismStore.get, () => initial);
