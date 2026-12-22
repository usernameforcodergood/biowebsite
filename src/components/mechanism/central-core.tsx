import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { type Group, type InstancedMesh, type Matrix4, type Mesh, Quaternion, type Sprite, Vector3 } from "three";
import { useMechanism } from "./context";
import { wheelAngle, WHEEL_DISTANCE } from "./gears";
import { CORE_SCALE, coreBlocks } from "./geometry";
import { LAMP_COLOR } from "./materials";

const FORWARD = new Vector3(0, 0, 0.52);

/** Where the two small wheels stand around the axle. */
const WHEELS = [0.5, 0.5 + Math.PI];

/** Many copies of one shape in a single draw call. They never move on their own. */
function Copies({ matrices, ...mesh }: { matrices: Matrix4[] } & Pick<React.ComponentProps<"mesh">, "geometry" | "material">) {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    matrices.forEach((matrix, i) => ref.current?.setMatrixAt(i, matrix));
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, [matrices]);
  return <instancedMesh ref={ref} args={[undefined, undefined, matrices.length]} {...mesh} />;
}

/** One half of the glass with its frame. Seen through, so the far side is drawn first. */
function GlassHalf({ side }: { side: 1 | -1 }) {
  const { controller, geometry, materials, shadows } = useMechanism();
  const ref = useRef<Group>(null);
  useFrame(() => {
    if (ref.current) ref.current.position.z = (side * controller.frame.glass) / CORE_SCALE;
  });
  return (
    <group ref={ref} rotation-x={side === 1 ? 0 : Math.PI}>
      <mesh geometry={geometry.glassFrame} material={materials.metal("core", "chrome")} castShadow={shadows} />
      <mesh geometry={geometry.glass} material={materials.glass("far")} renderOrder={1} />
      <mesh geometry={geometry.glass} material={materials.glass("near")} renderOrder={3} />
    </group>
  );
}

/** The flywheel and the gears it drives through the axle. */
function RunningGear() {
  const { controller, geometry, materials, shadows } = useMechanism();
  const turning = useRef<Group>(null);
  const wheels = useRef<Array<Mesh | null>>([]);

  useFrame(() => {
    const { rotor } = controller.frame;
    if (turning.current) turning.current.rotation.z = rotor;
    wheels.current.forEach((wheel, i) => {
      if (wheel) wheel.rotation.z = wheelAngle(rotor, WHEELS[i]);
    });
  });

  return (
    <>
      <group ref={turning}>
        <mesh geometry={geometry.rotor} material={materials.metal("core", "aluminium")} castShadow={shadows} />
        <mesh geometry={geometry.rotorWeights} material={materials.metal("core", "bronze")} />
        <mesh geometry={geometry.pinion} material={materials.metal("core", "aluminium")} />
      </group>
      {WHEELS.map((at, i) => (
        <group key={at} position={[WHEEL_DISTANCE * Math.cos(at), WHEEL_DISTANCE * Math.sin(at), 0]}>
          <mesh
            ref={(wheel) => {
              wheels.current[i] = wheel;
            }}
            geometry={geometry.wheel}
            material={materials.metal("core", "bronze")}
          />
          <mesh geometry={geometry.wheelPost} material={materials.metal("core", "aluminium")} />
        </group>
      ))}
    </>
  );
}

/** The axle runs through everything. Closed, only its two ends show at the poles. */
function Axle() {
  const { controller, geometry, materials } = useMechanism();
  const rod = useRef<Mesh>(null);
  const tips = useRef<Array<Mesh | null>>([]);
  useFrame(() => {
    const axle = controller.frame.axle / CORE_SCALE;
    if (rod.current) rod.current.scale.z = axle * 2;
    tips.current.forEach((tip, i) => {
      if (tip) tip.position.z = i === 0 ? axle : -axle;
    });
  });
  return (
    <>
      <mesh ref={rod} geometry={geometry.axle} material={materials.metal("axle", "aluminium")} />
      {[0, 1].map((i) => (
        <mesh
          key={i}
          ref={(tip) => {
            tips.current[i] = tip;
          }}
          rotation-x={i * Math.PI}
          geometry={geometry.axleTip}
          material={materials.metal("axle", "bronze")}
        />
      ))}
    </>
  );
}

/** The light that hangs in the glass. Kept on the visitor's side of the decks, whichever way the core faces. */
function Halo() {
  const { controller, materials } = useMechanism();
  const ref = useRef<Sprite>(null);
  const [toCore] = useState(() => new Quaternion());
  useFrame(() => {
    toCore.copy(controller.quaternion).multiply(controller.frame.core.quaternion).invert();
    ref.current?.position.copy(FORWARD).applyQuaternion(toCore);
  });
  return <sprite ref={ref} material={materials.halo()} scale={1.35} renderOrder={2} />;
}

/**
 * The heart of the object: a smoked glass sphere around decks of blocks, a
 * flywheel with a small gear train, and the lamp that lights it all, and the
 * rings around it, from the inside.
 */
export function CentralCore() {
  const { controller, geometry, materials, shadows } = useMechanism();
  const ref = useRef<Group>(null);
  const { blocks, slots } = useMemo(() => coreBlocks(), []);

  useFrame(() => {
    ref.current?.quaternion.copy(controller.frame.core.quaternion);
  });

  return (
    <group ref={ref} scale={CORE_SCALE}>
      <mesh geometry={geometry.belt} material={materials.metal("core", "titanium")} castShadow={shadows} receiveShadow={shadows} />
      <mesh geometry={geometry.decks} material={materials.metal("core", "titanium")} />
      <Copies matrices={blocks} geometry={geometry.block} material={materials.metal("core", "chrome")} />
      <Copies matrices={slots} geometry={geometry.block} material={materials.light("core", 1.5)} />
      <mesh geometry={geometry.lamp} material={materials.light("core", 3.2)} />
      <mesh geometry={geometry.filament} material={materials.light("core", 2.6)} />
      <RunningGear />
      <Axle />
      <Halo />
      <pointLight color={LAMP_COLOR} intensity={shadows ? 1.7 : 3} distance={5} decay={2} />
      <GlassHalf side={1} />
      <GlassHalf side={-1} />
    </group>
  );
}
