"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { type Board, frameAt, viewStart } from "@/lib/board";
import { dims, sportOf } from "@/lib/sports";
import { MOVE_MS } from "@/lib/export";
import { PAD, Pitch } from "./Pitch";
import { useAnalysis } from "./useAnalysis";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "./Icons";


/** Width / height of the surface as drawn, so it fits the screen in every sport and view. */
export function pitchAspect(board: Board, vertical: boolean): number {
  const { W: w, H: h } = dims(sportOf(board.sport));
  const W = w + PAD * 2;
  const H = h + PAD * 2;
  const x0 = viewStart(sportOf(board.sport), board.view) ?? 0;
  if (board.view !== "full" && x0 > 0) return H / (w - x0 + PAD);
  return vertical ? H / W : W / H;
}

type Props = {
  board: Board;
  startStep: number;
  vertical: boolean;
  onClose: (step: number) => void;
};

const noop = () => {};

/**
 * Full-screen team-talk view: one step per slide, its caption underneath,
 * and the players gliding to the next step when you move on.
 */
export function Presenter({ board, startStep, vertical, onClose }: Props) {
  const steps = board.frames.length;
  const [cur, setCur] = useState(Math.min(startStep, steps - 1));
  const [t, setT] = useState(Math.min(startStep, steps - 1));
  const [from, setFrom] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const fieldRef = useRef<SVGGElement>(null);
  const animRef = useRef(0);
  const curRef = useRef(cur);
  const enteredFullscreen = useRef(false);

  const frame = frameAt(board, t);
  const analysis = useAnalysis(board, frame);

  const go = useCallback(
    (to: number) => {
      const start = curRef.current;
      const target = Math.max(0, Math.min(steps - 1, to));
      if (target === start) return;
      cancelAnimationFrame(animRef.current);
      // Neighbouring steps glide; jumps further away cut straight there.
      if (Math.abs(target - start) > 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        curRef.current = target;
        setCur(target);
        setT(target);
        setFrom(null);
        return;
      }
      curRef.current = target;
      setCur(target);
      setFrom(start);
      const began = performance.now();
      const tick = (now: number) => {
        const k = Math.min(1, (now - began) / MOVE_MS);
        setT(start + (target - start) * k);
        if (k < 1) animRef.current = requestAnimationFrame(tick);
        else setFrom(null);
      };
      animRef.current = requestAnimationFrame(tick);
    },
    [steps],
  );

  const close = useCallback(() => onClose(curRef.current), [onClose]);

  useEffect(() => () => cancelAnimationFrame(animRef.current), []);

  // Go full screen where the browser allows it; leaving full screen closes the view.
  useEffect(() => {
    const el = rootRef.current;
    if (el?.requestFullscreen && !document.fullscreenElement) {
      el.requestFullscreen()
        .then(() => {
          enteredFullscreen.current = true;
        })
        .catch(() => {});
    }
    const onChange = () => {
      if (enteredFullscreen.current && !document.fullscreenElement) close();
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [close]);

  useEffect(() => {
    rootRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key;
      if (key === "ArrowRight" || key === "ArrowDown" || key === "PageDown" || key === " " || key === "Enter") {
        e.preventDefault();
        go(curRef.current + 1);
      } else if (key === "ArrowLeft" || key === "ArrowUp" || key === "PageUp" || key === "Backspace") {
        e.preventDefault();
        go(curRef.current - 1);
      } else if (key === "Home") {
        e.preventDefault();
        go(0);
      } else if (key === "End") {
        e.preventDefault();
        go(steps - 1);
      } else if (key === "Escape") {
        e.preventDefault();
        close();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, go, steps]);

  // Arrows for the step we're leaving stay up while the players move.
  const drawnStep = from ?? cur;
  const note = board.frames[cur]?.note ?? "";

  return (
    <div
      ref={rootRef}
      className={`present${vertical && board.view === "full" ? " is-vertical" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={`Presenting ${board.title || "this move"}`}
      tabIndex={-1}
    >
      <div className="present-top">
        <p className="present-title">{board.title || "Untitled move"}</p>
        <p className="present-count" aria-live="polite">
          Step {cur + 1} of {steps}
        </p>
        <button type="button" className="present-close" onClick={close} aria-label="Stop presenting (Esc)">
          <CloseIcon size={22} />
        </button>
      </div>

      <div className="present-stage">
        <div className="present-pitch" style={{ "--aspect": pitchAspect(board, vertical) } as React.CSSProperties}>
          <Pitch
            board={board}
            frame={frame}
            prevFrame={null}
            step={drawnStep}
            playing
            vertical={vertical}
            selected={null}
            draftLine={null}
            draftZone={null}
            draftMark={null}
            analysis={analysis}
            svgRef={svgRef}
            fieldRef={fieldRef}
            onPitchDown={noop}
            onPlayerDown={noop}
            onBallDown={noop}
            onErase={noop}
            onMove={noop}
            onUp={noop}
          />
        </div>
      </div>

      <div className="present-bottom">
        <p key={cur} className={`present-note${note ? "" : " is-empty"}`}>
          {note || (steps > 1 ? "No caption for this step." : "Add steps to present a move.")}
        </p>
        <div className="present-controls">
          <button type="button" className="present-nav" onClick={() => go(cur - 1)} disabled={cur === 0} aria-label="Previous step">
            <ChevronLeftIcon size={24} />
          </button>
          <div className="present-dots" role="tablist" aria-label="Steps">
            {board.frames.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === cur}
                aria-label={`Step ${i + 1}`}
                className={i < cur ? "is-past" : undefined}
                onClick={() => go(i)}
              />
            ))}
          </div>
          <button type="button" className="present-nav" onClick={() => go(cur + 1)} disabled={cur >= steps - 1} aria-label="Next step">
            <ChevronRightIcon size={24} />
          </button>
        </div>
        <p className="present-hint">Arrow keys or Space to move on · Esc to finish</p>
      </div>
    </div>
  );
}
