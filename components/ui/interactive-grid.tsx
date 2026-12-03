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
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let dimensions = { columns: 0, rows: 0 };
    let frame = 0;
    let nextActive: number | null = null;
    const enabled = () => !reduced.matches && finePointer.matches;
    const reset = () => {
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
    const move = (event: PointerEvent) => {
      if (!enabled() || event.pointerType !== "mouse") return;
      const bounds = svg.getBoundingClientRect();
      const column = Math.floor((event.clientX - bounds.left) / side);
      const row = Math.floor((event.clientY - bounds.top) / side);
      nextActive =
        column >= 0 &&
        row >= 0 &&
        column < dimensions.columns &&
        row < dimensions.rows &&
        event.clientX < bounds.right &&
        event.clientY < bounds.bottom
          ? row * dimensions.columns + column
          : null;
      if (!frame)
        frame = requestAnimationFrame(() => {
          setActive(nextActive);
          frame = 0;
        });
    };
    parent.addEventListener("pointermove", move);
    parent.addEventListener("pointerleave", reset);
    reduced.addEventListener("change", measure);
    finePointer.addEventListener("change", measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      parent.removeEventListener("pointermove", move);
      parent.removeEventListener("pointerleave", reset);
      reduced.removeEventListener("change", measure);
      finePointer.removeEventListener("change", measure);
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
