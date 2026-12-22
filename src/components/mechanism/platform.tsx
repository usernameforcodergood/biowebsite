import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { useMechanism } from "./context";

/** How far below the object the platform stands. */
const DEPTH = -1.88;

/** The dark steel platform the object hangs over. It catches the shadow and the warm light. */
export function Platform() {
  const { controller, geometry, materials, shadows } = useMechanism();
  const ref = useRef<Group>(null);

  useFrame(() => {
    const { setting, tilt } = controller;
    if (!ref.current) return;
    ref.current.visible = setting > 0.001;
    ref.current.rotation.x = tilt * 0.5 - 0.11;
    ref.current.position.y = DEPTH - 2.4 * (1 - setting);
  });

  return (
    <group ref={ref}>
      <mesh geometry={geometry.platform} material={materials.metal(null, "platform")} receiveShadow={shadows} />
      <mesh geometry={geometry.platformLight} material={materials.light(null, 1.1)} />
    </group>
  );
}
