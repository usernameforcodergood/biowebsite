import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { useMechanism } from "./context";
import { RingBearings } from "./mechanical-connectors";
import type { Joint } from "./motion";

/** Keeps a group where the gimbal says the ring is. */
function RingMount({ joint, children }: { joint: Joint; children: React.ReactNode }) {
  const { controller } = useMechanism();
  const ref = useRef<Group>(null);
  useFrame(() => {
    const { position, quaternion } = controller.frame[joint];
    ref.current?.position.copy(position);
    ref.current?.quaternion.copy(quaternion);
  });
  return <group ref={ref}>{children}</group>;
}

/**
 * A band in three layers: polished frame, engraved face, warm liner. The face
 * catches no shadows: light grazes along it, where shadow maps turn to dots.
 */
function Band({ ring }: { ring: "outer" | "middle" | "inner" }) {
  const { geometry, materials, shadows } = useMechanism();
  return (
    <>
      <mesh
        geometry={geometry[`${ring}Body`]}
        material={materials.metal(ring, "chrome")}
        castShadow={shadows}
        receiveShadow={shadows}
      />
      <mesh geometry={geometry[`${ring}Face`]} material={materials.face(ring)} />
      <mesh geometry={geometry[`${ring}Liner`]} material={materials.liner(ring)} receiveShadow={shadows} />
    </>
  );
}

/** Hangs from the cable and turns about it. Its bearings carry the middle ring. */
export function OuterRing() {
  return (
    <RingMount joint="outer">
      <Band ring="outer" />
      <RingBearings ring="outer" at="x" />
      <RingBearings ring="outer" at="y" />
    </RingMount>
  );
}

/** Tips in the outer ring's bearings; carries the inner ring at right angles to them. */
export function MiddleRing() {
  return (
    <RingMount joint="middle">
      <Band ring="middle" />
      <RingBearings ring="middle" at="y" />
    </RingMount>
  );
}

export function InnerRing() {
  return (
    <RingMount joint="inner">
      <Band ring="inner" />
      <RingBearings ring="inner" at="x" />
    </RingMount>
  );
}

/** The cage around the core. Its struts are what holds the glass. */
export function Cradle({ children }: { children: React.ReactNode }) {
  const { geometry, materials, shadows } = useMechanism();
  return (
    <RingMount joint="cradle">
      <mesh
        geometry={geometry.cradleBody}
        material={materials.metal("cradle", "titanium")}
        castShadow={shadows}
        receiveShadow={shadows}
      />
      {children}
    </RingMount>
  );
}
