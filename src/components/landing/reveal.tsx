"use client";

import { useEffect, useRef, type ComponentProps } from "react";

import { cn } from "@/lib/utils";
import s from "./reveal.module.css";

/** Class names for an entrance that plays on load rather than on scroll-in:
 *  put `stagger` and `data-shown` on the parent, `item` and `--i` on each child. */
export const revealClasses = { stagger: s.stagger, item: s.item };

/** Marks the element shown the first time it scrolls into view, numbering any
 *  `.item` inside it so the CSS can cascade them. */
function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.querySelectorAll<HTMLElement>(`.${s.item}`).forEach((item, i) =>
          item.style.setProperty("--i", String(i)),
        );
        el.dataset.shown = "";
        io.disconnect();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

/** Single element that reveals once when scrolled into view. `delay` is in seconds. */
export function Reveal({
  delay = 0,
  className,
  style,
  ...rest
}: ComponentProps<"div"> & { delay?: number }) {
  const ref = useReveal();
  return (
    <div
      ref={ref}
      className={cn(s.reveal, className)}
      style={{ "--delay": `${delay}s`, ...style } as React.CSSProperties}
      {...rest}
    />
  );
}

/** Container that triggers a staggered cascade of its <RevealItem> children. */
export function RevealStagger({ className, ...rest }: ComponentProps<"div">) {
  const ref = useReveal();
  return <div ref={ref} className={cn(s.stagger, className)} {...rest} />;
}

/** Child of <RevealStagger>. */
export function RevealItem({ className, ...rest }: ComponentProps<"div">) {
  return <div className={cn(s.item, className)} {...rest} />;
}
