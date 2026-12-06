"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import s from "./marquee.module.css";

type MarqueeProps = {
  children: ReactNode;
  /** Pixels per second. */
  speed?: number;
  direction?: "left" | "right";
  pauseOnHover?: boolean;
  className?: string;
};

/**
 * Seamless marquee: renders children twice and slides the track by one copy's
 * width in a CSS loop, so it runs off the main thread. Reduced-motion renders a
 * static row.
 */
export function Marquee({
  children,
  speed = 40,
  direction = "left",
  pauseOnHover = true,
  className,
}: MarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const copy = copyRef.current;
    if (!track || !copy) return;
    const size = new ResizeObserver(() =>
      track.style.setProperty("--duration", `${copy.offsetWidth / speed}s`),
    );
    size.observe(copy);
    return () => size.disconnect();
  }, [speed]);

  return (
    <div className={cn("overflow-hidden", pauseOnHover && s.pausable, className)}>
      <div
        ref={trackRef}
        className={cn("flex w-max", s.track, direction === "right" && s.reverse)}
      >
        <div ref={copyRef} className="flex shrink-0 gap-5 pr-5">
          {children}
        </div>
        <div className="flex shrink-0 gap-5 pr-5" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
