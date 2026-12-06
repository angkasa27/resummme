"use client";

import { useRef } from "react";

/** Wraps the landing page with a soft violet spotlight that follows a mouse
 *  pointer. Desktop and full-motion only: the media query hides it elsewhere. */
export function LandingBody({ children }: { children: React.ReactNode }) {
  const spotlightRef = useRef<HTMLDivElement>(null);

  return (
    <div
      className="relative"
      onPointerMove={(e) => {
        const spotlight = spotlightRef.current;
        if (e.pointerType !== "mouse" || !spotlight) return;
        const rect = e.currentTarget.getBoundingClientRect();
        spotlight.style.setProperty("--x", `${e.clientX - rect.left}px`);
        spotlight.style.setProperty("--y", `${e.clientY - rect.top}px`);
      }}
    >
      <div
        ref={spotlightRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 hidden bg-[radial-gradient(420px_420px_at_var(--x,-1px)_var(--y,-1px),rgba(139,92,246,0.10),transparent_70%)] motion-safe:md:block"
      />
      {children}
    </div>
  );
}
