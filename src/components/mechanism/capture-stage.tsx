"use client";

import { useEffect, useRef } from "react";
import { POSES, type PoseName } from "./parts";
import { createMechanismScene } from "./scene";

/** One still frame of the mechanism filling the window (see /capture). */
export function CaptureStage({ pose }: { pose: PoseName }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    let cancelled = false;
    (async () => {
      const family = getComputedStyle(document.documentElement).getPropertyValue("--font-commissioner") || "sans-serif";
      await document.fonts.load(`600 40px ${family}`, "ΔΙΕΠΑΦΗ").catch(() => undefined);
      const scene = await createMechanismScene(canvas, { compact: false, fontFamily: family, maxPixelRatio: 2 });
      if (cancelled) return scene.dispose();
      const { innerWidth: w, innerHeight: h } = window;
      scene.resize(w, h);
      scene.setFrame({ x: (w - Math.min(w, h)) / 2, y: (h - Math.min(w, h)) / 2, size: Math.min(w, h) });
      scene.setPose(POSES[pose], true);
      scene.setVisible(true);
      Object.assign(window, { __mechanism: scene });
      setTimeout(() => (document.title = "ready"), 400);
    })();
    return () => {
      cancelled = true;
    };
  }, [pose]);

  return (
    <>
      <style>{"html,body{background:transparent!important}body>*:not(:has(canvas)){display:none!important}"}</style>
      <canvas ref={ref} className="fixed inset-0 z-50 h-dvh w-dvw" />
    </>
  );
}
