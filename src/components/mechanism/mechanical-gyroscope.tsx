import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { CentralCore } from "./central-core";
import { useMechanism } from "./context";
import { LightingRig } from "./lighting-rig";
import { CradleStruts, Suspension } from "./mechanical-connectors";
import { Platform } from "./platform";
import { Cradle, InnerRing, MiddleRing, OuterRing } from "./rings";

/**
 * The whole instrument. The parts stand side by side rather than nested:
 * motion.ts works out where the gimbal puts each one, which is what lets them
 * separate cleanly and return to exactly the same place.
 */
export function MechanicalGyroscope() {
  const { controller, materials } = useMechanism();
  const object = useRef<Group>(null);

  // Before everything else in the frame, so all parts read the same moment.
  useFrame(() => {
    materials.setLevels(controller.levels);
    object.current?.position.copy(controller.position);
    object.current?.quaternion.copy(controller.quaternion);
    object.current?.scale.setScalar(controller.scale);
  }, -1);

  return (
    <>
      <LightingRig />
      <Suspension />
      <group ref={object}>
        <OuterRing />
        <MiddleRing />
        <InnerRing />
        <Cradle>
          <CradleStruts />
        </Cradle>
        <CentralCore />
      </group>
      <Platform />
    </>
  );
}
