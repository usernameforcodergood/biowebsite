import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";

export const alt = "Nikolaos Chantziaras — Technology. Exploration. Creation.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Share card: Stefani on Mount Olympus, the name, and the three pillars. */
/** File reads are cached so the card can be prerendered at build time. */
async function loadImages() {
  "use cache";
  const toSrc = (b: Buffer) => `data:image/jpeg;base64,${b.toString("base64")}`;
  const [still, portrait] = await Promise.all([
    readFile(join(process.cwd(), "public/images/photography/olympus-stefani.jpg")),
    readFile(join(process.cwd(), "public/images/portraits/nikolaos.jpg")),
  ]);
  return { still: toSrc(still), portrait: toSrc(portrait) };
}

export default async function OpengraphImage() {
  const { still, portrait } = await loadImages();

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#0f110f" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={still} alt="" width={1200} height={630} style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, objectFit: "cover", objectPosition: "50% 62%", opacity: 0.7 }} />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            display: "flex",
            backgroundImage: "linear-gradient(to top, rgba(15,17,15,0.85), rgba(15,17,15,0.1) 70%)",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 64,
            color: "#ece8df",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={portrait} alt="" width={64} height={64} style={{ borderRadius: 999 }} />
            <span style={{ fontSize: 26, letterSpacing: 3, textTransform: "uppercase", opacity: 0.8 }}>Field Journal — Vol. 01</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <span style={{ fontSize: 84, lineHeight: 1, letterSpacing: -2 }}>{site.name}</span>
            <span style={{ fontSize: 30, opacity: 0.8 }}>
              Applied Informatics · {site.pillars.join(" · ")}
            </span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
