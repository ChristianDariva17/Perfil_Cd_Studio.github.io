// Records short, muted scroll-through previews of the public demos.
// Output: assets/projects/<slug>/preview.mp4 (requires ffmpeg on PATH).
// Usage: node scripts/capture-previews.mjs [slug]
import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright";

const FPS = 20;
const SECONDS = 7;

const PROJECTS = [
  { slug: "pulso", url: "https://landing-pulso.vercel.app/", distance: 3200 },
  {
    slug: "canales-abiertos",
    url: "https://christiandariva17.github.io/canales-abiertos/",
    distance: 1500,
  },
  {
    slug: "ucayali-decide",
    url: "https://ucayali-voto-2026.vercel.app/",
    distance: 2200,
  },
  {
    slug: "flores-amarillas",
    url: "https://flores-amarillas-omega-virid.vercel.app/",
    distance: 0,
    enter: "Abrir mi regalo",
  },
];

const only = process.argv[2];
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

let browser;
try {
  browser = await chromium.launch({ channel: "msedge" });
} catch {
  browser = await chromium.launch();
}

try {
  for (const project of PROJECTS.filter((p) => !only || p.slug === only)) {
    const frames = await fs.mkdtemp(path.join(os.tmpdir(), "preview-"));
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    });
    await page.goto(project.url, { waitUntil: "load", timeout: 60000 });
    await page.waitForTimeout(3000);

    if (project.enter) {
      await page.getByText(project.enter).first().click();
      await page.waitForTimeout(6000);
    }

    const total = FPS * SECONDS;
    const limit = await page.evaluate(
      () => document.documentElement.scrollHeight - window.innerHeight,
    );
    const distance = Math.min(project.distance, limit);

    for (let i = 0; i < total; i++) {
      // Hold briefly at the top, then scroll down.
      const t = Math.max(0, (i / (total - 1) - 0.08) / 0.92);
      await page.evaluate(
        (y) => window.scrollTo({ top: y, behavior: "instant" }),
        Math.round(distance * ease(t)),
      );
      await page.screenshot({
        path: path.join(frames, `${String(i).padStart(4, "0")}.jpg`),
        type: "jpeg",
        quality: 90,
      });
    }
    await page.close();

    const output = path.join("assets/projects", project.slug, "preview.mp4");
    const result = spawnSync(
      "ffmpeg",
      [
        ...["-y", "-loglevel", "error", "-framerate", String(FPS)],
        ...["-i", path.join(frames, "%04d.jpg")],
        ...["-vf", "scale=960:-2:flags=lanczos", "-c:v", "libx264"],
        ...["-crf", "28", "-preset", "slow", "-pix_fmt", "yuv420p"],
        ...["-movflags", "+faststart", "-an", output],
      ],
      { stdio: "inherit" },
    );
    await fs.rm(frames, { recursive: true, force: true });
    if (result.status !== 0) throw new Error(`ffmpeg failed: ${project.slug}`);

    const { size } = await fs.stat(output);
    console.log(
      `${output} ${Math.round(size / 1024)} KB, scroll ${distance}px`,
    );
  }
} finally {
  await browser.close();
}
