"use client";

import { useEffect, useRef, useState } from "react";
import { Caveat } from "next/font/google";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const caveat = Caveat({ subsets: ["latin"], weight: "600" });

interface SignaturePadProps {
  /** Reflects the signer's name field; used to render the typed-name
   * alternative in a script font. */
  typedName: string;
  onChange: (dataUrl: string | null) => void;
}

type Point = { x: number; y: number };

const STROKE_COLOR = "#111827";
const CANVAS_HEIGHT = 160;

/**
 * Custom canvas signature pad, no external dependency. Pointer events
 * (not mouse/touch separately) so it works uniformly with finger,
 * stylus, and mouse. Handles high-DPI screens explicitly: the canvas's
 * pixel buffer is sized to the container's CSS width times
 * devicePixelRatio, so lines stay crisp on phones -- most signers here
 * are on a phone, not a laptop.
 *
 * Both modes ("draw" and "type") ultimately export the same artifact
 * shape: a PNG data URL from this canvas. Typed mode renders the name
 * onto the canvas in a script font rather than being a separate code
 * path, so the parent form only ever handles one kind of signature
 * image regardless of which mode was used.
 */
export function SignaturePad({ typedName, onChange }: SignaturePadProps) {
  const [mode, setMode] = useState<"draw" | "type">("draw");
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokesRef = useRef<Point[][]>([]);
  const currentStrokeRef = useRef<Point[]>([]);
  const isDrawingRef = useRef(false);

  function getContext() {
    return canvasRef.current?.getContext("2d") ?? null;
  }

  function redraw() {
    const canvas = canvasRef.current;
    const ctx = getContext();
    if (!canvas || !ctx) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    ctx.strokeStyle = STROKE_COLOR;
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const stroke of strokesRef.current) {
      if (stroke.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      for (const point of stroke.slice(1)) ctx.lineTo(point.x, point.y);
      ctx.stroke();
    }
  }

  function renderTypedName() {
    const canvas = canvasRef.current;
    const ctx = getContext();
    if (!canvas || !ctx) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    const name = typedName.trim();
    if (!name) return;
    ctx.fillStyle = STROKE_COLOR;
    ctx.font = `44px ${caveat.style.fontFamily}, cursive`;
    ctx.textBaseline = "middle";
    ctx.fillText(name, 16, CANVAS_HEIGHT / 2, (canvas.width / dpr) - 32);
  }

  function emitChange() {
    const canvas = canvasRef.current;
    if (!canvas) return onChange(null);
    const hasContent = mode === "draw" ? strokesRef.current.length > 0 : typedName.trim().length > 0;
    onChange(hasContent ? canvas.toDataURL("image/png") : null);
  }

  // Size the canvas buffer to the container's actual CSS width, scaled
  // for device pixel ratio. Re-runs on resize (e.g. orientation change).
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      const width = container!.clientWidth;
      canvas!.width = width * dpr;
      canvas!.height = CANVAS_HEIGHT * dpr;
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${CANVAS_HEIGHT}px`;
      const ctx = canvas!.getContext("2d");
      ctx?.scale(dpr, dpr);
      if (mode === "draw") redraw();
      else renderTypedName();
    }

    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  useEffect(() => {
    if (mode !== "type") return;
    renderTypedName();
    emitChange();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, typedName]);

  function getPoint(e: React.PointerEvent<HTMLCanvasElement>): Point {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (mode !== "draw") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    currentStrokeRef.current = [getPoint(e)];
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (mode !== "draw" || !isDrawingRef.current) return;
    currentStrokeRef.current.push(getPoint(e));
    const ctx = getContext();
    const pts = currentStrokeRef.current;
    if (ctx && pts.length >= 2) {
      ctx.strokeStyle = STROKE_COLOR;
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(pts[pts.length - 2].x, pts[pts.length - 2].y);
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      ctx.stroke();
    }
  }

  function handlePointerUp() {
    if (mode !== "draw" || !isDrawingRef.current) return;
    isDrawingRef.current = false;
    if (currentStrokeRef.current.length > 1) {
      strokesRef.current.push(currentStrokeRef.current);
    }
    currentStrokeRef.current = [];
    emitChange();
  }

  function handleClear() {
    strokesRef.current = [];
    redraw();
    onChange(null);
  }

  function handleUndo() {
    strokesRef.current.pop();
    redraw();
    emitChange();
  }

  function switchMode(next: "draw" | "type") {
    if (next === mode) return;
    strokesRef.current = [];
    setMode(next);
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-1 text-xs">
        <button
          type="button"
          onClick={() => switchMode("draw")}
          className={cn(
            "rounded-md px-3 py-1.5",
            mode === "draw" ? "bg-muted font-medium" : "text-muted-foreground",
          )}
        >
          Draw
        </button>
        <button
          type="button"
          onClick={() => switchMode("type")}
          className={cn(
            "rounded-md px-3 py-1.5",
            mode === "type" ? "bg-muted font-medium" : "text-muted-foreground",
          )}
        >
          Type
        </button>
      </div>
      <div ref={containerRef} className="w-full">
        <canvas
          ref={canvasRef}
          className="touch-none rounded-md border bg-white"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        />
      </div>
      {mode === "draw" ? (
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={handleUndo}>
            Undo
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={handleClear}>
            Clear
          </Button>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          Your typed name above will be used as your signature.
        </p>
      )}
    </div>
  );
}
