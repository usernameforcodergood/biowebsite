"use client";

import { useEffect, useRef } from "react";
import { BLEED, POSES, type PoseName } from "./parts";
import { createMechanismScene } from "./scene";

/** One still frame of the mechanism filling the window (see /capture). */
export function CaptureStage({ pose }: { pose: PoseName }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const holder = ref.current!;
    const canvas = document.createElement("canvas");
    let cancelled = false;
    (async () => {
      const family = getComputedStyle(document.documentElement).getPropertyValue("--font-commissioner") || "sans-serif";
      await document.fonts.load(`600 40px ${family}`).catch(() => undefined);
      if (cancelled) return;
      holder.append(canvas);
      const { innerWidth: width, innerHeight: height } = window;
      const scene = await createMechanismScene(canvas, {
        compact: false,
        calm: true,
        fontFamily: family,
        maxPixelRatio: 2,
        width,
        height,
      });
      if (cancelled) return scene.dispose();
      const size = width === height ? height / BLEED : height;
      scene.setFrame({ x: (width - size) / 2, y: (height - size) / 2, size });
      scene.setPose(POSES[pose], "snap");
      scene.setVisible(true);
      Object.assign(window, { __mechanism: scene });
      setTimeout(() => (document.title = "ready"), 400);
    })();
    return () => {
      cancelled = true;
      canvas.remove();
    };
  }, [pose]);

  return (
    <>
      <style>{"html,body{background:transparent!important}body>*:not(:has(.capture)){display:none!important}"}</style>
      <div ref={ref} className="capture fixed inset-0 z-50 h-dvh w-dvw" />
    </>
  );
}
