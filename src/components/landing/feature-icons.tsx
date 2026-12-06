import type { ReactNode } from "react";

import s from "./feature-icons.module.css";

/** Feature card icons (lucide shapes). Each plays a CSS animation while the
 *  surrounding `.group` card is hovered. */
function Svg({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg
      aria-hidden
      className={className}
      width={20}
      height={20}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export function PenToolIcon() {
  return (
    <Svg className={s.pen}>
      <path d="M15.707 21.293a1 1 0 0 1-1.414 0l-1.586-1.586a1 1 0 0 1 0-1.414l5.586-5.586a1 1 0 0 1 1.414 0l1.586 1.586a1 1 0 0 1 0 1.414z" />
      <path d="m18 13-1.375-6.874a1 1 0 0 0-.746-.776L3.235 2.028a1 1 0 0 0-1.207 1.207L5.35 15.879a1 1 0 0 0 .776.746L13 18" />
      <path className={s.nib} pathLength={1} d="m2.3 2.3 7.286 7.286" />
      <circle cx="11" cy="11" r="2" />
    </Svg>
  );
}

export function MonitorCheckIcon() {
  return (
    <Svg>
      <rect height="14" rx="2" width="20" x="2" y="3" />
      <path d="M12 17v4" />
      <path d="M8 21h8" />
      <path className={s.check} pathLength={1} d="m9 10 2 2 4-4" />
    </Svg>
  );
}

export function GalleryThumbnailsIcon() {
  return (
    <Svg>
      <rect height="14" rx="2" width="18" x="3" y="3" />
      {["M4 21h1", "M9 21h1", "M14 21h1", "M19 21h1"].map((d, i) => (
        <path
          key={d}
          className={s.dot}
          style={{ "--i": i + 1 } as React.CSSProperties}
          d={d}
        />
      ))}
    </Svg>
  );
}

export function FileCheckIcon() {
  return (
    <Svg>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path className={s.check} pathLength={1} d="m9 15 2 2 4-4" />
    </Svg>
  );
}

export function SparklesIcon() {
  return (
    <Svg>
      <path
        className={s.sparkle}
        d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"
      />
      {["M20 3v4", "M22 5h-4", "M4 17v2", "M5 18H3"].map((d) => (
        <path key={d} className={s.star} d={d} />
      ))}
    </Svg>
  );
}

const RIDGES = [
  "M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4",
  "M14 13.12c0 2.38 0 6.38-1 8.88",
  "M17.29 21.02c.12-.6.43-2.3.5-3.02",
  "M2 12a10 10 0 0 1 18-6",
  "M2 16h.01",
  "M21.8 16c.2-2 .131-5.354 0-6",
  "M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2",
  "M8.65 22c.21-.66.45-1.32.57-2",
  "M9 6.8a6 6 0 0 1 9 5.2v2",
];

/** Faint ridges with a full-strength copy drawn over them on hover. */
export function FingerprintIcon() {
  return (
    <Svg>
      {RIDGES.map((d) => (
        <g key={d}>
          <path d={d} strokeOpacity={0.4} />
          <path className={s.ridge} pathLength={1} d={d} />
        </g>
      ))}
    </Svg>
  );
}
