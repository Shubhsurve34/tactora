"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { type Board, DEFAULT_OVERLAYS, type XY, frameAt } from "@/lib/board";
import { dims, sportOf } from "@/lib/sports";
import { type QuizRef, type Verdict, grade } from "@/lib/quiz";
import { Pitch } from "./Pitch";
import { pitchAspect } from "./Presenter";
import { useAnalysis } from "./useAnalysis";
import { CloseIcon } from "./Icons";

type Props = {
  board: Board;
  quiz: QuizRef;
  vertical: boolean;
  onClose: (step: number) => void;
};

const noop = () => {};
const ANSWER = "#d9ff5c";

/**
 * A player's quiz: one step frozen, everyone else in place, and the player
 * drags themselves to where they think they should be.
 */
export function Quiz({ board, quiz, vertical, onClose }: Props) {
  const sport = sportOf(board.sport);
  const { W, H } = dims(sport);
  const player = board.players.find((p) => p.id === quiz.player)!;
  const target = frameAt(board, quiz.step);
  const before = frameAt(board, quiz.step - 1);
  const answer = target.pos[player.id] as XY;
  const start = (before.pos[player.id] ?? answer) as XY;

  const [guess, setGuess] = useState<XY>(start);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const dragging = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const fieldRef = useRef<SVGGElement>(null);

  // No overlays: they would give the answer away.
  const shown = useMemo(() => ({ ...board, overlays: { ...DEFAULT_OVERLAYS, rules: false } }), [board]);
  // The ball stays where it was a step ago, or it would point at the answer.
  const frame = useMemo(() => ({ ...target, ball: before.ball, pos: { ...target.pos, [player.id]: guess } }), [target, before.ball, player.id, guess]);
  const analysis = useAnalysis(shown, frame);

  useEffect(() => {
    rootRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose(quiz.step);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, quiz.step]);

  function point(e: React.PointerEvent): XY {
    const ctm = fieldRef.current?.getScreenCTM();
    if (!ctm) return guess;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return [Math.min(W + 2, Math.max(-2, p.x)), Math.min(H + 2, Math.max(-2, p.y))];
  }

  function onPlayerDown(e: React.PointerEvent, id: string) {
    if (verdict || id !== player.id) return;
    e.stopPropagation();
    svgRef.current?.setPointerCapture(e.pointerId);
    dragging.current = true;
  }

  // Tapping the pitch moves the player there: quicker on a phone.
  function onPitchDown(e: React.PointerEvent) {
    if (verdict) return;
    svgRef.current?.setPointerCapture(e.pointerId);
    dragging.current = true;
    setGuess(point(e));
  }

  function onMove(e: React.PointerEvent) {
    if (dragging.current) setGuess(point(e));
  }

  function onUp() {
    dragging.current = false;
  }

  function check() {
    const off = Math.hypot(guess[0] - answer[0], guess[1] - answer[1]) * sport.m;
    setVerdict(grade(off, sport.m));
  }

  function retry() {
    setVerdict(null);
    setGuess(start);
  }

  const who = player.name || `${board[player.team].name} ${player.num}`;
  const note = board.frames[quiz.step]?.note ?? "";

  const extra = verdict ? (
    <g pointerEvents="none">
      <line x1={guess[0]} y1={guess[1]} x2={answer[0]} y2={answer[1]} stroke={ANSWER} strokeWidth={0.3} strokeDasharray="0.7 0.5" strokeLinecap="round" />
      <circle cx={answer[0]} cy={answer[1]} r={2.5} fill="rgba(217,255,92,0.22)" stroke={ANSWER} strokeWidth={0.36} strokeDasharray="0.8 0.5" />
      <circle cx={answer[0]} cy={answer[1]} r={0.45} fill={ANSWER} />
    </g>
  ) : null;

  return createPortal(
    <div
      ref={rootRef}
      className={`present quiz${vertical && board.view === "full" ? " is-vertical" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={`Quiz: where should ${who} be?`}
      tabIndex={-1}
    >
      <div className="present-top">
        <p className="present-title">{board.title || "Tactics quiz"}</p>
        <p className="present-count">
          Quiz · step {quiz.step + 1} of {board.frames.length}
        </p>
        <button type="button" className="present-close" onClick={() => onClose(quiz.step)} aria-label="Leave the quiz (Esc)">
          <CloseIcon size={22} />
        </button>
      </div>

      <div className="present-stage">
        <div
          className="present-pitch"
          style={{ "--aspect": pitchAspect(board, vertical) } as React.CSSProperties}
        >
          <Pitch
            board={shown}
            frame={frame}
            prevFrame={null}
            step={-1}
            playing={false}
            vertical={vertical}
            selected={player.id}
            draftLine={null}
            draftZone={null}
            draftMark={null}
            analysis={analysis}
            svgRef={svgRef}
            fieldRef={fieldRef}
            onPitchDown={onPitchDown}
            onPlayerDown={onPlayerDown}
            onBallDown={noop}
            onErase={noop}
            onMove={onMove}
            onUp={onUp}
            extra={extra}
          />
        </div>
      </div>

      <div className="present-bottom quiz-bottom">
        {verdict ? (
          <p className={`quiz-verdict is-${verdict.grade}`} aria-live="polite">
            <strong>{verdict.title}.</strong> You were {verdict.metres} m from the spot. The green ring shows where {who} should be.
          </p>
        ) : (
          <p className="quiz-ask">
            {note && <span className="quiz-note">{note}</span>}
            <strong>Where should {who} be?</strong> Drag them, or tap the spot, then check.
          </p>
        )}
        <div className="quiz-actions">
          {verdict ? (
            <>
              <button type="button" className="btn btn-line" onClick={retry}>
                Try again
              </button>
              <button type="button" className="btn btn-accent" onClick={() => onClose(quiz.step)}>
                See the whole move
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-accent" onClick={check}>
              Check my answer
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
