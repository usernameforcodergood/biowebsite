import {
  AdditiveBlending,
  BackSide,
  CanvasTexture,
  Color,
  CustomBlending,
  FrontSide,
  LinearMipmapLinearFilter,
  type Material,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  OneFactor,
  OneMinusSrcAlphaFactor,
  RepeatWrapping,
  type Side,
  SpriteMaterial,
  SRGBColorSpace,
  type Texture,
} from "three";
import type { PartId } from "./parts";

export interface Quality {
  /** Curve resolution: 1 on desktop, lower on phones. */
  detail: number;
  /** Brushed metal that stretches its highlights, and shadows. Desktop only. */
  fine: boolean;
  anisotropy: number;
}

export type MetalKind = "titanium" | "chrome" | "aluminium" | "bronze" | "platform";

const METAL: Record<MetalKind, { color: number; roughness: number; metalness?: number }> = {
  titanium: { color: 0x68676a, roughness: 0.33 },
  chrome: { color: 0x48474a, roughness: 0.16 },
  aluminium: { color: 0xa3a19e, roughness: 0.3 },
  bronze: { color: 0xb57c4c, roughness: 0.27 },
  // Blackened, so it shows the pool of light and the shadow rather than reflections.
  platform: { color: 0x2f2d2c, roughness: 0.42, metalness: 0.45 },
};

/** The light inside the core: the colour of a warm filament. */
export const LAMP_COLOR = 0xffa65c;

function canvas2d(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext("2d")! };
}

function randomFrom(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Fine lines along the band, as left by a brushing wheel. */
function brushedTexture(anisotropy: number): Texture {
  const [w, h] = [1024, 128];
  const { canvas, ctx } = canvas2d(w, h);
  const random = randomFrom(5);
  ctx.fillStyle = "rgb(168 168 168)";
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) {
    const v = Math.round(110 + random() * 145);
    ctx.fillStyle = `rgb(${v} ${v} ${v} / ${0.12 + random() * 0.3})`;
    const length = 60 + random() * 460;
    const x = random() * w;
    const y = random() * h;
    const thick = 0.5 + random() * 0.9;
    // Drawn twice so the lines carry on across the seam.
    ctx.fillRect(x, y, length, thick);
    ctx.fillRect(x - w, y, length, thick);
  }
  const t = new CanvasTexture(canvas);
  t.wrapS = RepeatWrapping;
  t.repeat.set(6, 1);
  t.anisotropy = anisotropy;
  t.minFilter = LinearMipmapLinearFilter;
  return t;
}

/** The scale on a gimbal ring: one line for every degree, a number every fifteen. */
function scaleTexture(width: number, fontFamily: string, base: string, anisotropy: number, numbered: boolean): Texture {
  const height = 64;
  const { canvas, ctx } = canvas2d(width, height);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);
  const degree = width / 360;
  ctx.fillStyle = "#d8cfbf";
  for (let i = 0; i < 360; i++) {
    const long = i % 15 === 0;
    const middle = i % 5 === 0;
    if (!numbered && !middle) continue;
    ctx.globalAlpha = long ? 0.85 : middle ? 0.6 : 0.34;
    const w = long ? 2.4 : 1.5;
    ctx.fillRect(i * degree - w / 2, 0, w, height * (long ? 0.36 : middle ? 0.24 : 0.14));
  }
  if (numbered) {
    ctx.globalAlpha = 0.8;
    ctx.font = `600 21px ${fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 15; i < 360; i += 15) ctx.fillText(String(i), i * degree, height * 0.64);
  }
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = RepeatWrapping;
  t.anisotropy = anisotropy;
  t.minFilter = LinearMipmapLinearFilter;
  return t;
}

/** A soft round falloff, for the light that hangs in the glass. */
function glowTexture(): Texture {
  const { canvas, ctx } = canvas2d(128, 128);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgb(255 255 255 / 1)");
  g.addColorStop(0.25, "rgb(255 255 255 / 0.42)");
  g.addColorStop(0.6, "rgb(255 255 255 / 0.09)");
  g.addColorStop(1, "rgb(255 255 255 / 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new CanvasTexture(canvas);
}

type Lit = MeshStandardMaterial | MeshPhysicalMaterial | MeshBasicMaterial | SpriteMaterial;

/**
 * The materials, one set per part, so a part can be lit while the others are
 * dimmed. Copies share their shader program and textures; only the colour
 * differs, which costs nothing.
 */
export class MaterialSet {
  private readonly made = new Map<string, Lit>();
  private readonly dimmed: Array<{ part: PartId; material: Lit; color: Color }> = [];
  private readonly textures: Texture[] = [];
  private readonly brushed: Texture;
  private readonly scales: Record<"outer" | "middle" | "inner", Texture>;
  private readonly glow: Texture;

  constructor(
    private readonly quality: Quality,
    fontFamily: string,
  ) {
    const { anisotropy, fine } = quality;
    this.brushed = brushedTexture(anisotropy);
    const width = fine ? 4096 : 2048;
    this.scales = {
      outer: scaleTexture(width, fontFamily, "#4d4c4f", anisotropy, true),
      middle: scaleTexture(2048, fontFamily, "#454447", anisotropy, false),
      inner: scaleTexture(2048, fontFamily, "#4a494c", anisotropy, false),
    };
    this.glow = glowTexture();
    this.textures.push(this.brushed, this.glow, ...Object.values(this.scales));
  }

  private keep<T extends Lit>(key: string, part: PartId | null, make: () => T): T {
    const known = this.made.get(key);
    if (known) return known as T;
    const material = make();
    this.made.set(key, material);
    if (part) this.dimmed.push({ part, material, color: material.color.clone() });
    return material;
  }

  metal(part: PartId | null, kind: MetalKind) {
    return this.keep(`${part}/${kind}`, part, () => new MeshStandardMaterial({ metalness: 1, ...METAL[kind] }));
  }

  /** Brushed along the band, with the scale engraved in it. */
  face(part: "outer" | "middle" | "inner") {
    return this.keep(`${part}/face`, part, () => this.brush({ map: this.scales[part], roughness: 0.5 }));
  }

  /** The inside of a ring: the same finish in a warmer metal, which catches the light of the core. */
  liner(part: "outer" | "middle" | "inner") {
    return this.keep(`${part}/liner`, part, () => this.brush({ color: 0x4f4741, roughness: 0.48 }));
  }

  private brush(look: { map?: Texture; color?: number; roughness: number }) {
    const shared = { ...look, metalness: 1, roughnessMap: this.brushed, bumpMap: this.brushed, bumpScale: 0.12 };
    return this.quality.fine
      ? new MeshPhysicalMaterial({ ...shared, anisotropy: 0.32, anisotropyRotation: Math.PI / 2 })
      : new MeshStandardMaterial(shared);
  }

  /**
   * Smoked glass without the cost of real refraction, which a thin shell
   * doesn't show anyway: what is behind is darkened, more so towards the edge
   * where one looks through more glass, and reflections are added on top.
   */
  glass(side: "near" | "far") {
    return this.keep(`core/glass-${side}`, "core", () => {
      const material = new MeshPhysicalMaterial({
        color: 0x050505,
        roughness: 0.035,
        metalness: 0,
        ior: 2,
        side: (side === "near" ? FrontSide : BackSide) as Side,
        transparent: true,
        depthWrite: false,
        blending: CustomBlending,
        blendSrc: OneFactor,
        blendDst: OneMinusSrcAlphaFactor,
        blendSrcAlpha: OneFactor,
        blendDstAlpha: OneMinusSrcAlphaFactor,
      });
      const [clear, edge] = side === "near" ? ["0.12", "0.62"] : ["0.1", "0.3"];
      material.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `float facing = saturate( abs( dot( normal, normalize( vViewPosition ) ) ) );
           diffuseColor.a = mix( ${clear}, ${edge}, pow( 1.0 - facing, 2.6 ) );
           #include <opaque_fragment>`,
        );
      };
      material.customProgramCacheKey = () => `smoked-${side}`;
      return material;
    });
  }

  /** Surfaces that shine by themselves. `power` above 1 burns out to white in the middle. */
  light(part: PartId | null, power: number) {
    return this.keep(`${part}/light-${power}`, part, () => {
      return new MeshBasicMaterial({ color: new Color(LAMP_COLOR).multiplyScalar(power) });
    });
  }

  halo() {
    return this.keep("core/halo", "core", () => {
      return new SpriteMaterial({
        map: this.glow,
        color: new Color(LAMP_COLOR).multiplyScalar(0.5),
        blending: AdditiveBlending,
        transparent: true,
        depthWrite: false,
      });
    });
  }

  /** Dims or lifts whole parts: 1 is as made. */
  setLevels(levels: Record<PartId, number>) {
    for (const { part, material, color } of this.dimmed) {
      material.color.copy(color).multiplyScalar(levels[part]);
      if (material instanceof MeshPhysicalMaterial && material.transparent) material.specularIntensity = Math.min(1, levels[part]);
    }
  }

  dispose() {
    for (const material of this.made.values() as Iterable<Material>) material.dispose();
    for (const texture of this.textures) texture.dispose();
  }
}
