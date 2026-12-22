/**
 * Photographs the gyroscope for the still images: the first thing visitors
 * see, and all they see without WebGL or with reduced motion. Run it again
 * whenever the object, its lights or its poses change:
 *
 *   npm run dev        (in another terminal)
 *   npm run posters
 *
 * Needs Google Chrome; set CHROME_PATH if it isn't in the usual place.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import sharp from "sharp";

const base = process.argv[2] ?? "http://localhost:3000";
const out = "public/images/gyroscope";
const chrome = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((path) => path && existsSync(path));
if (!chrome) throw new Error("Chrome not found. Set CHROME_PATH.");

const profile = mkdtempSync(join(tmpdir(), "posters-"));
const browser = spawn(chrome, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"], {
  stdio: "ignore",
});

/** Waits until `check` returns something, or gives up. */
async function until(check, what, seconds = 40) {
  for (let i = 0; i < seconds * 5; i++) {
    const value = await check();
    if (value) return value;
    await sleep(200);
  }
  throw new Error(`Timed out waiting for ${what}`);
}

try {
  const portFile = join(profile, "DevToolsActivePort");
  const port = await until(() => existsSync(portFile) && readFileSync(portFile, "utf8").split("\n")[0], "Chrome");
  const [page] = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).filter((t) => t.type === "page");
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });
  let id = 0;
  const waiting = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    waiting.get(message.id)?.(message.result);
    waiting.delete(message.id);
  };
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      waiting.set(++id, resolve);
      socket.send(JSON.stringify({ id, method, params }));
    });

  await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
  mkdirSync(out, { recursive: true });

  for (const [pose, width, height] of [["hero", 1000, 1000], ["apart", 1000, 1000], ["study", 1200, 675]]) {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 2, mobile: false });
    await send("Page.navigate", { url: `${base}/capture/${pose}` });
    await until(
      async () => (await send("Runtime.evaluate", { expression: "document.title" })).result?.value === "ready",
      `the ${pose} pose`,
    );
    await sleep(500);
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    const info = await sharp(Buffer.from(data, "base64"))
      .webp({ quality: 84, alphaQuality: 90, effort: 6 })
      .toFile(`${out}/${pose}.webp`);
    console.log(`${out}/${pose}.webp  ${info.width}×${info.height}  ${Math.round(info.size / 1024)} KB`);
    // The page's title stays "ready" until the next one loads.
    await send("Page.navigate", { url: "about:blank" });
    await sleep(300);
  }
  socket.close();
} finally {
  browser.kill();
  await sleep(500);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}
