import {
  Color,
  type DirectionalLight,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  type WebGLRenderer,
} from "three";
import { useMechanism } from "./context";

/**
 * The studio: a dark room with a few narrow lights, for the metal to reflect.
 * Polished metal shows nothing but its surroundings, so this is what gives
 * the rings their thin highlights and long dark gradients.
 */
export function buildStudio(renderer: WebGLRenderer) {
  const room = new Scene();
  room.background = new Color(0x0c0c0d);
  const light = (w: number, h: number, color: number, power: number, at: [number, number, number]) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }));
    m.position.set(...at);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  light(4.5, 1.6, 0xfff3e6, 5.2, [-3.2, 6.4, 3.2]); // key, above and to the left
  light(0.5, 9, 0xe4ebf2, 10, [6.8, 1.8, -1.2]); // cool strip, right edge
  light(0.45, 8, 0xffffff, 7, [-7, 0.4, -2.2]); // thin strip, left edge
  light(3, 5, 0xf1f1f4, 0.8, [-5, 1.5, 5.5]); // broad and faint, so faces are never quite black
  light(10, 6, 0xe9ecf0, 0.16, [0, 1.5, 9]); // the room behind the visitor: keeps flat edges from going black
  light(7, 0.4, 0xffb071, 6, [0, -4.6, 4.2]); // warm line from the platform
  light(9, 0.7, 0xeef2f5, 4, [0, 5, -6.5]); // rim, from behind
  light(3, 1.4, 0xffb67a, 2.2, [3.5, -4.5, -4]); // warm bounce at the back
  const generator = new PMREMGenerator(renderer);
  const target = generator.fromScene(room);
  generator.dispose();
  room.traverse((o) => {
    if (o instanceof Mesh) {
      o.geometry.dispose();
      (o.material as MeshBasicMaterial).dispose();
    }
  });
  return target;
}

/** Aims the shadow at the object and keeps its map only as large as the object. */
function setUpShadow(light: DirectionalLight | null) {
  if (!light) return;
  light.shadow.mapSize.setScalar(2048);
  Object.assign(light.shadow.camera, { left: -2.7, right: 2.7, top: 2.7, bottom: -2.7, near: 2, far: 14 });
  light.shadow.camera.updateProjectionMatrix();
  light.shadow.normalBias = 0.05;
  light.shadow.bias = -0.0004;
  light.shadow.radius = 3.5;
}

/** Key from above left, cool rim from behind right. The warm light comes from the core itself. */
export function LightingRig() {
  const { studio, shadows } = useMechanism();

  return (
    <>
      <primitive object={studio} attach="environment" />
      <directionalLight
        ref={shadows ? setUpShadow : undefined}
        color={0xfff0df}
        intensity={0.9}
        position={[-3, 6, 4.2]}
        castShadow={shadows}
      />
      <directionalLight color={0xd9e4f0} intensity={0.8} position={[4.5, 2.6, -5]} />
    </>
  );
}
