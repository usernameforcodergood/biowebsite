import { createContext, use } from "react";
import type { Texture } from "three";
import type { GeometrySet } from "./geometry";
import type { InteractionController } from "./interaction-controller";
import type { MaterialSet } from "./materials";

/** What every part of the scene needs. Set once; it never changes, so it never re-renders. */
export interface Mechanism {
  geometry: GeometrySet;
  materials: MaterialSet;
  controller: InteractionController;
  /** The room the metal reflects. */
  studio: Texture;
  /** Whether parts cast and catch shadows. */
  shadows: boolean;
}

export const MechanismContext = createContext<Mechanism | null>(null);

export function useMechanism() {
  const mechanism = use(MechanismContext);
  if (!mechanism) throw new Error("The parts of the mechanism only work inside MechanismContext.");
  return mechanism;
}
