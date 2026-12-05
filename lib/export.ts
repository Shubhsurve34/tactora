/**
 * Turning the live SVG board into an image or a video.
 *
 * Video is encoded frame by frame at a fixed 30 fps with WebCodecs and
 * muxed into an MP4, so it plays smoothly however long each frame takes to
 * draw. Browsers without WebCodecs fall back to real-time MediaRecorder.
 */

import { ArrayBufferTarget, Muxer } from "mp4-muxer";

/** How long one step takes to play, at 1× speed. */
export const MOVE_MS = 1100;
export const HOLD_MS = 450;
export const END_HOLD_MS = 800;
const FPS = 30;

export function timelineLength(steps: number, speed: number): number {
  if (steps < 2) return 0;
  return ((steps - 1) * (MOVE_MS + HOLD_MS) + END_HOLD_MS) / speed;
}

/** Timeline position (0 … steps - 1) after `ms` of playback. */
export function timelineAt(ms: number, steps: number, speed: number): number {
  const scaled = ms * speed;
  const seg = MOVE_MS + HOLD_MS;
  const i = Math.floor(scaled / seg);
  if (i >= steps - 1) return steps - 1;
  const into = scaled - i * seg;
  return into < HOLD_MS ? i : i + (into - HOLD_MS) / MOVE_MS;
}

type Layer = "all" | "bg" | "fg";

/**
 * Renders the SVG to an image. "bg" keeps only the grass, "fg" drops the
 * grass, so the expensive texture can be drawn once and reused.
 */
export async function svgToImage(svg: SVGSVGElement, width: number, height: number, layer: Layer = "all"): Promise<HTMLImageElement> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("width", String(width));
  clone.setAttribute("height", String(height));
  clone.querySelectorAll("[data-ui]").forEach((n) => n.remove());
  if (layer === "fg") clone.querySelectorAll("[data-bg]").forEach((n) => n.remove());
  if (layer === "bg") {
    const field = clone.querySelector("[data-field]");
    field?.querySelectorAll(":scope > :not([data-bg])").forEach((n) => n.remove());
  }
  const xml = new XMLSerializer().serializeToString(clone);
  const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    img.decoding = "sync";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("render failed"));
      img.src = url;
    });
    return img;
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}

/** Title strip along the bottom of exported images and videos. */
export function drawCaption(ctx: CanvasRenderingContext2D, width: number, height: number, title: string, right: string) {
  const bar = Math.round(height * 0.072);
  const grad = ctx.createLinearGradient(0, height - bar * 1.8, 0, height);
  grad.addColorStop(0, "rgba(9,22,14,0)");
  grad.addColorStop(0.45, "rgba(9,22,14,0.82)");
  grad.addColorStop(1, "rgba(9,22,14,0.92)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, height - bar * 1.8, width, bar * 1.8);
  const size = Math.round(bar * 0.4);
  const pad = Math.round(bar * 0.5);
  const mid = height - bar / 2;
  ctx.textBaseline = "middle";

  // Brand chip
  ctx.font = `800 ${size}px Arial, Helvetica, sans-serif`;
  const brand = "Tactora";
  const bw = ctx.measureText(brand).width + size * 1.1;
  const bh = size * 1.7;
  ctx.fillStyle = "#ffc531";
  roundRect(ctx, pad, mid - bh / 2, bw, bh, bh / 2);
  ctx.fill();
  ctx.fillStyle = "#111a35";
  ctx.textAlign = "center";
  ctx.fillText(brand, pad + bw / 2, mid + 1);

  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 ${size * 1.05}px Arial, Helvetica, sans-serif`;
  if (title) ctx.fillText(title, pad + bw + pad * 0.7, mid + 1);

  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(255,255,255,0.72)";
  ctx.font = `600 ${size}px Arial, Helvetica, sans-serif`;
  ctx.fillText(right, width - pad, mid + 1);
}

/** Splits text into lines that fit `max` pixels wide in the current font. */
function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > max) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** A step's caption as a lower third, just above the title strip. */
export function drawNote(ctx: CanvasRenderingContext2D, width: number, height: number, note: string) {
  if (!note) return;
  const bar = Math.round(height * 0.072);
  const size = Math.round(bar * 0.46);
  ctx.font = `700 ${size}px Arial, Helvetica, sans-serif`;
  const lines = wrap(ctx, note, width * 0.62).slice(0, 3);
  const lineH = size * 1.32;
  const padX = size * 0.9;
  const padY = size * 0.62;
  const boxW = Math.max(...lines.map((l) => ctx.measureText(l).width)) + padX * 2 + size * 0.4;
  const boxH = lines.length * lineH + padY * 2;
  const x = Math.round(bar * 0.5);
  const y = height - bar * 1.25 - boxH;
  ctx.fillStyle = "rgba(9,22,14,0.86)";
  roundRect(ctx, x, y, boxW, boxH, size * 0.5);
  ctx.fill();
  ctx.fillStyle = "#2547e0";
  roundRect(ctx, x, y, size * 0.32, boxH, size * 0.16);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  lines.forEach((l, i) => ctx.fillText(l, x + padX + size * 0.2, y + padY + lineH * (i + 0.5)));
}

/** Size of a 9:16 reel and the box the upright pitch sits in. */
export const REEL = { width: 1080, height: 1920, pitch: { x: 60, y: 210, w: 960, h: 1426 } };

type Box = { x: number; y: number; w: number; h: number };

/** Where a pitch of this aspect (width / height) sits in a reel: as wide as fits, from the top of the pitch area. */
export function reelBox(aspect: number): Box {
  const P = REEL.pitch;
  let w = P.w;
  let h = w / aspect;
  if (h > P.h) {
    h = P.h;
    w = h * aspect;
  }
  w = Math.round(w);
  h = Math.round(h);
  return { x: Math.round(P.x + (P.w - w) / 2), y: P.y, w, h };
}

/**
 * Lays out one reel frame: brand and title on top, the upright pitch in the
 * middle, the step caption and progress underneath.
 */
function paintReel(
  ctx: CanvasRenderingContext2D,
  bg: CanvasImageSource,
  fg: CanvasImageSource,
  P: Box,
  title: string,
  note: string,
  step: number,
  steps: number,
) {
  const { width: W, height: H } = REEL;
  ctx.fillStyle = "#0b1510";
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 0, 0, W / 2, 0, W);
  glow.addColorStop(0, "rgba(255,250,220,0.16)");
  glow.addColorStop(1, "rgba(255,250,220,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Header: brand chip and title
  ctx.textBaseline = "middle";
  ctx.font = "800 34px Arial, Helvetica, sans-serif";
  const bw = ctx.measureText("Tactora").width + 40;
  ctx.fillStyle = "#ffc531";
  roundRect(ctx, 60, 70, bw, 58, 29);
  ctx.fill();
  ctx.fillStyle = "#111a35";
  ctx.textAlign = "center";
  ctx.fillText("Tactora", 60 + bw / 2, 100);
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(255,255,255,0.72)";
  ctx.font = "700 32px Arial, Helvetica, sans-serif";
  ctx.fillText(`Step ${step + 1} of ${steps}`, W - 60, 100);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 44px Arial, Helvetica, sans-serif";
  if (title) ctx.fillText(wrap(ctx, title, W - 120)[0] ?? "", 60, 172);

  // Pitch
  ctx.save();
  roundRect(ctx, P.x, P.y, P.w, P.h, 28);
  ctx.clip();
  ctx.drawImage(bg, P.x, P.y, P.w, P.h);
  ctx.drawImage(fg, P.x, P.y, P.w, P.h);
  ctx.restore();

  // Progress dots
  const dotsY = P.y + P.h + 44;
  const gap = Math.min(64, (W - 120) / Math.max(1, steps));
  const startX = W / 2 - (gap * (steps - 1)) / 2;
  for (let i = 0; i < steps; i++) {
    ctx.beginPath();
    ctx.arc(startX + i * gap, dotsY, i === step ? 11 : 7, 0, Math.PI * 2);
    ctx.fillStyle = i === step ? "#2547e0" : i < step ? "#ffffff" : "rgba(255,255,255,0.28)";
    ctx.fill();
  }

  // Caption
  if (note) {
    ctx.font = "700 46px Arial, Helvetica, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    wrap(ctx, note, W - 140)
      .slice(0, 3)
      .forEach((l, i) => ctx.fillText(l, W / 2, dotsY + 76 + i * 60));
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export function slug(title: string): string {
  return (title || "tactora-board").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "tactora-board";
}

/** Real-time fallback format. MP4 first, so it plays everywhere. */
function recorderFormat(): { mime: string; ext: string } | null {
  if (typeof MediaRecorder === "undefined") return null;
  const options = [
    { mime: "video/mp4;codecs=avc1.42E01E", ext: "mp4" },
    { mime: "video/mp4", ext: "mp4" },
    { mime: "video/webm;codecs=vp9", ext: "webm" },
    { mime: "video/webm", ext: "webm" },
  ];
  return options.find((o) => MediaRecorder.isTypeSupported(o.mime)) ?? null;
}

export function canRecordVideo(): boolean {
  return typeof VideoEncoder !== "undefined" || recorderFormat() !== null;
}

/** First H.264 profile this browser can encode at this size. */
async function pickAvc(width: number, height: number): Promise<VideoEncoderConfig | null> {
  if (typeof VideoEncoder === "undefined") return null;
  for (const codec of ["avc1.640033", "avc1.640032", "avc1.4d0033", "avc1.42e033", "avc1.42003e"]) {
    const config: VideoEncoderConfig = { codec, width, height, bitrate: 9_000_000, framerate: FPS };
    try {
      const { supported } = await VideoEncoder.isConfigSupported(config);
      if (supported) return config;
    } catch {
      // try the next one
    }
  }
  return null;
}

type RecordOpts = {
  svg: () => SVGSVGElement | null;
  /** "board" is the pitch as drawn; "reel" is a 9:16 frame around an upright pitch. */
  format?: "board" | "reel";
  /** Caption for each step. */
  notes?: string[];
  width: number;
  height: number;
  steps: number;
  speed: number;
  title: string;
  show: (t: number) => void;
  onProgress: (fraction: number) => void;
};

/** Plays the timeline through `show(t)` and turns the SVG into a video. `show` must update the SVG synchronously. */
export async function recordVideo(opts: RecordOpts): Promise<{ blob: Blob; ext: string }> {
  const reel = opts.format === "reel";
  const first = opts.svg();
  if (!first) throw new Error("Nothing to record.");
  // The canvas is the video frame; the SVG is drawn at its own size inside it.
  const vb = first.viewBox.baseVal;
  const box = reelBox(vb && vb.height ? vb.width / vb.height : REEL.pitch.w / REEL.pitch.h);
  const outW = reel ? REEL.width : opts.width;
  const outH = reel ? REEL.height : opts.height;
  const svgW = reel ? box.w : opts.width;
  const svgH = reel ? box.h : opts.height;
  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No canvas.");

  const bg = await svgToImage(first, svgW, svgH, "bg");
  const noteAt = (t: number) => opts.notes?.[Math.max(0, Math.min(opts.steps - 1, Math.ceil(t - 1e-6)))] ?? "";

  const paint = async (t: number) => {
    opts.show(t);
    const svg = opts.svg();
    if (!svg) return;
    const fg = await svgToImage(svg, svgW, svgH, "fg");
    const shown = Math.min(opts.steps - 1, Math.floor(t + 0.001));
    if (reel) {
      // Counter, dots and caption all follow the step the move is heading into.
      paintReel(ctx, bg, fg, box, opts.title, noteAt(t), Math.max(0, Math.min(opts.steps - 1, Math.ceil(t - 1e-6))), opts.steps);
      return;
    }
    ctx.drawImage(bg, 0, 0, outW, outH);
    ctx.drawImage(fg, 0, 0, outW, outH);
    drawNote(ctx, outW, outH, noteAt(t));
    drawCaption(ctx, outW, outH, opts.title, `Step ${shown + 1} of ${opts.steps}`);
  };

  // Reels hold longer on each step so captions can be read on a phone.
  const speed = reel ? Math.min(opts.speed, 0.8) : opts.speed;
  const total = timelineLength(opts.steps, speed) + (reel ? 1200 : 500);
  const config = await pickAvc(outW, outH);

  if (config) {
    const target = new ArrayBufferTarget();
    const muxer = new Muxer({
      target,
      video: { codec: "avc", width: outW, height: outH, frameRate: FPS },
      fastStart: "in-memory",
    });
    let failure: unknown = null;
    const encoder = new VideoEncoder({
      output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
      error: (e) => {
        failure = e;
      },
    });
    encoder.configure(config);

    const frames = Math.ceil((total / 1000) * FPS);
    for (let i = 0; i < frames; i++) {
      if (failure) break;
      await paint(Math.min(opts.steps - 1, timelineAt((i * 1000) / FPS, opts.steps, speed)));
      const frame = new VideoFrame(canvas, { timestamp: Math.round((i * 1_000_000) / FPS), duration: Math.round(1_000_000 / FPS) });
      encoder.encode(frame, { keyFrame: i % (FPS * 2) === 0 });
      frame.close();
      // Don't let the encoder queue grow without bound on slow machines.
      while (encoder.encodeQueueSize > 4) await new Promise((r) => setTimeout(r, 4));
      opts.onProgress((i + 1) / frames);
    }
    await encoder.flush();
    encoder.close();
    if (failure) throw failure instanceof Error ? failure : new Error("Video encoding failed.");
    muxer.finalize();
    return { blob: new Blob([target.buffer], { type: "video/mp4" }), ext: "mp4" };
  }

  // Fallback: record in real time.
  const format = recorderFormat();
  if (!format) throw new Error("This browser can't record video.");
  const stream = canvas.captureStream(FPS);
  const recorder = new MediaRecorder(stream, { mimeType: format.mime, videoBitsPerSecond: 8_000_000 });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const stopped = new Promise<void>((r) => (recorder.onstop = () => r()));
  await paint(0);
  recorder.start(250);
  const start = performance.now();
  for (;;) {
    const elapsed = performance.now() - start;
    if (elapsed >= total) break;
    await paint(timelineAt(elapsed, opts.steps, speed));
    opts.onProgress(Math.min(1, elapsed / total));
    await new Promise((r) => requestAnimationFrame(r));
  }
  await paint(opts.steps - 1);
  await new Promise((r) => setTimeout(r, 120));
  recorder.stop();
  stream.getTracks().forEach((t) => t.stop());
  await stopped;
  return { blob: new Blob(chunks, { type: format.mime.split(";")[0] }), ext: format.ext };
}
