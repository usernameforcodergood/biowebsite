import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { useMechanism } from "./context";
import { RING } from "./geometry";

/** How far a bearing backs out before its ring is free to move. */
const BACK_OUT = 0.3;

/**
 * The pair of bearings on opposite sides of a ring. Their pins reach into the
 * next ring, so when the object is taken apart they are the first to move.
 */
export function RingBearings({ ring, at }: { ring: "outer" | "middle" | "inner"; at: "x" | "y" }) {
  const { controller, geometry, materials, shadows } = useMechanism();
  const pair = useRef<Array<Group | null>>([]);
  const { r } = RING[ring];

  useFrame(() => {
    for (const bearing of pair.current) if (bearing) bearing.position.y = r + BACK_OUT * controller.frame.release;
  });

  return [0, 1].map((side) => (
    <group key={side} rotation-z={(at === "x" ? -Math.PI / 2 : 0) + side * Math.PI}>
      <group
        ref={(bearing) => {
          pair.current[side] = bearing;
        }}
        position-y={r}
      >
        <mesh geometry={geometry[`${ring}Bearing`]} material={materials.metal(ring, "titanium")} castShadow={shadows} />
        <mesh geometry={geometry[`${ring}Bushing`]} material={materials.metal(ring, "bronze")} />
      </group>
    </group>
  ));
}

const STRUTS = Array.from({ length: 6 }, (_, k) => ((k + 0.5) / 6) * Math.PI * 2);

/** Six struts between cradle and core. They let go outwards. */
export function CradleStruts() {
  const { controller, geometry, materials, shadows } = useMechanism();
  const struts = useRef<Array<Group | null>>([]);

  useFrame(() => {
    for (const strut of struts.current) if (strut) strut.position.y = 0.14 * controller.frame.release;
  });

  return STRUTS.map((angle, i) => (
    <group key={angle} rotation-z={angle - Math.PI / 2}>
      <group
        ref={(strut) => {
          struts.current[i] = strut;
        }}
      >
        <mesh geometry={geometry.strut} material={materials.metal("cradle", "aluminium")} castShadow={shadows} />
        <mesh geometry={geometry.strutTrim} material={materials.metal("cradle", "bronze")} />
      </group>
    </group>
  ));
}

/** The cable the object hangs from and the spindle below it. Drawn up and away when apart. */
export function Suspension() {
  const { controller, geometry, materials, shadows } = useMechanism();
  const mount = useRef<Group>(null);
  const hanger = useRef<Group>(null);

  useFrame(() => {
    const { position, tilt, scale, setting, explode, frame } = controller;
    if (!mount.current || !hanger.current) return;
    mount.current.position.copy(position);
    mount.current.rotation.x = tilt;
    mount.current.scale.setScalar(scale);
    // Loosens with the bearings, then follows the setting out of the picture.
    hanger.current.position.y = 0.45 * frame.release + 7 * (1 - setting);
    hanger.current.visible = setting > 0.001 || explode === 0;
  });

  return (
    <group ref={mount}>
      <group ref={hanger}>
        <mesh geometry={geometry.hanger} material={materials.metal(null, "titanium")} castShadow={shadows} />
        <mesh geometry={geometry.hangerTrim} material={materials.metal(null, "bronze")} />
      </group>
    </group>
  );
}
