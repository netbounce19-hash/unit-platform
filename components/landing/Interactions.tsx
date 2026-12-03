"use client";
import { useEffect } from "react";
import { emitLandingEvent, type LandingEvent } from "@/lib/landing/analytics";
export function LandingEvents() {
  useEffect(() => {
    emitLandingEvent("landing_view");
    const click = (event: MouseEvent) => {
      const target = (event.target as Element).closest<HTMLElement>(
        "[data-landing-event]",
      );
      if (target) emitLandingEvent(target.dataset.landingEvent as LandingEvent);
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);
  return null;
}
