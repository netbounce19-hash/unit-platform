"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export interface InteractiveGridProps extends React.ComponentProps<"svg"> {
  /** Side of a cell, in pixels. */
  cellSize?: number;
}

/** Decorative pointer trail. The positioned parent's content remains clickable. */
export function InteractiveGrid({
  cellSize = 40,
  className,
  ...props
}: InteractiveGridProps) {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const [size, setSize] = React.useState({ columns: 0, rows: 0 });
  const [active, setActive] = React.useState<number | null>(null);
  const side = Number.isFinite(cellSize) && cellSize > 0 ? cellSize : 40;

  React.useEffect(() => {
    const svg = svgRef.current;
    const parent = svg?.parentElement;
    if (!svg || !parent) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dimensions = { columns: 0, rows: 0 };
    let frame = 0;
    let releaseTimer = 0;
    let nextActive: number | null = null;
    const enabled = () => !reduced.matches;
    const reset = () => {
      clearTimeout(releaseTimer);
      releaseTimer = 0;
      cancelAnimationFrame(frame);
      frame = 0;
      nextActive = null;
      setActive(null);
    };
    const measure = () => {
      const bounds = svg.getBoundingClientRect();
      dimensions = enabled()
        ? {
            columns: Math.ceil(bounds.width / side),
            rows: Math.ceil(bounds.height / side),
          }
        : { columns: 0, rows: 0 };
      setSize((previous) =>
        previous.columns === dimensions.columns &&
        previous.rows === dimensions.rows
          ? previous
          : dimensions,
      );
      reset();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(svg);
    const highlight = (clientX: number, clientY: number) => {
      if (!enabled()) return;
      clearTimeout(releaseTimer);
      const bounds = svg.getBoundingClientRect();
      const column = Math.floor((clientX - bounds.left) / side);
      const row = Math.floor((clientY - bounds.top) / side);
      nextActive =
        column >= 0 &&
        row >= 0 &&
        column < dimensions.columns &&
        row < dimensions.rows &&
        clientX < bounds.right &&
        clientY < bounds.bottom
          ? row * dimensions.columns + column
          : null;
      if (!frame)
        frame = requestAnimationFrame(() => {
          setActive(nextActive);
          frame = 0;
        });
    };
    const move = (event: PointerEvent) => {
      // Touch Events keep following the finger during native scrolling,
      // which can cancel the equivalent Pointer Events stream.
      if (event.pointerType !== "touch")
        highlight(event.clientX, event.clientY);
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType !== "touch") reset();
    };
    const touch = (event: TouchEvent) => {
      if (event.touches.length !== 1) {
        reset();
        return;
      }
      const finger = event.touches[0];
      highlight(finger.clientX, finger.clientY);
    };
    const release = () => {
      // Let even a quick tap paint before starting the existing fade-out.
      clearTimeout(releaseTimer);
      releaseTimer = window.setTimeout(reset, 120);
    };
    parent.addEventListener("pointerdown", move, { passive: true });
    parent.addEventListener("pointermove", move, { passive: true });
    parent.addEventListener("pointerleave", leave);
    parent.addEventListener("pointercancel", leave);
    parent.addEventListener("touchstart", touch, { passive: true });
    parent.addEventListener("touchmove", touch, { passive: true });
    parent.addEventListener("touchend", release, { passive: true });
    parent.addEventListener("touchcancel", reset, { passive: true });
    reduced.addEventListener("change", measure);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(releaseTimer);
      observer.disconnect();
      parent.removeEventListener("pointerdown", move);
      parent.removeEventListener("pointermove", move);
      parent.removeEventListener("pointerleave", leave);
      parent.removeEventListener("pointercancel", leave);
      parent.removeEventListener("touchstart", touch);
      parent.removeEventListener("touchmove", touch);
      parent.removeEventListener("touchend", release);
      parent.removeEventListener("touchcancel", reset);
      reduced.removeEventListener("change", measure);
    };
  }, [side]);

  return (
    <svg
      ref={svgRef}
      {...props}
      data-slot="interactive-grid"
      aria-hidden="true"
      focusable="false"
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full text-foreground",
        className,
      )}
    >
      {Array.from({ length: size.columns * size.rows }, (_, index) => (
        <rect
          key={index}
          x={(index % size.columns) * side}
          y={Math.floor(index / size.columns) * side}
          width={side}
          height={side}
          fill="currentColor"
          stroke="currentColor"
          strokeOpacity={0.1}
          data-active={index === active ? "true" : undefined}
          className={cn(
            "transition-[fill-opacity] ease-out motion-reduce:transition-none",
            index === active
              ? "duration-0 [fill-opacity:0.15]"
              : "duration-1000 [fill-opacity:0]",
          )}
        />
      ))}
    </svg>
  );
}
export default InteractiveGrid;
