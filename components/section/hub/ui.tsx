"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent, ReactNode } from "react";
import styles from "./Hub.module.css";

export const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

export const Aurora = () => (
  <div className={styles.aurora} aria-hidden="true">
    <i /><i /><i />
  </div>
);

export const PageHead = ({ eyebrow, title, sub, right }: { eyebrow: string; title: string; sub?: string; right?: ReactNode }) => (
  <header className={`${styles.pageHead} ${styles.rise}`} style={stagger(0)}>
    <div>
      <span className={styles.eyebrow}>{eyebrow}</span>
      <h1>{title}</h1>
      {sub && <p>{sub}</p>}
    </div>
    {right}
  </header>
);

// Glass card with a soft spotlight that follows the pointer.
export const Card = ({ children, i = 1, className = "" }: { children: ReactNode; i?: number; className?: string }) => {
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <div className={`${styles.card} ${styles.rise} ${className}`} style={stagger(i)} onPointerMove={onMove}>
      {children}
    </div>
  );
};

export const useCountUp = (target: number, ms = 900) => {
  const [v, setV] = useState(0);
  const raf = useRef(0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setV(target);
      return;
    }
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [target, ms]);
  return v;
};

export const Stat = ({ label, value, hint, tone = "green", i }: { label: string; value: number; hint: string; tone?: "green" | "amber" | "red" | "teal"; i: number }) => {
  const n = useCountUp(value);
  return (
    <Card i={i} className={`${styles.stat} ${styles[`tone_${tone}`]}`}>
      <span className={styles.statLabel}>{label}</span>
      <strong className={styles.statNum}>{n}</strong>
      <small>{hint}</small>
    </Card>
  );
};

export const Ring = ({ done, total }: { done: number; total: number }) => {
  const pct = total === 0 ? 0 : done / total;
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <svg width="68" height="68" viewBox="0 0 68 68" role="img" aria-label={`${done} of ${total} done`}>
      <circle cx="34" cy="34" r={r} fill="none" stroke="color-mix(in srgb, var(--muted) 45%, transparent)" strokeWidth="6" />
      <circle
        cx="34" cy="34" r={r} fill="none" stroke="url(#ringGrad)" strokeWidth="6" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - pct)} transform="rotate(-90 34 34)"
        style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.2,0.8,0.2,1)" }}
      />
      <defs>
        <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1b8a5a" />
          <stop offset="1" stopColor="#19c3b1" />
        </linearGradient>
      </defs>
      <text x="34" y="39" textAnchor="middle" fontSize="15" fontWeight="700" fill="currentColor">{done}/{total}</text>
    </svg>
  );
};

export const Chip = ({ children, tone = "green" }: { children: ReactNode; tone?: "green" | "amber" | "grey" | "teal" }) => (
  <span className={`${styles.chip} ${styles[`chip_${tone}`]}`}>{children}</span>
);

export const Modal = ({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  return (
    <div className={styles.backdrop} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.sheet} role="dialog" aria-modal="true" aria-label={title}>
        <div className={styles.sheetHead}>
          <strong>{title}</strong>
          <button type="button" className={styles.x} onClick={onClose} aria-label="Close">×</button>
        </div>
        {children}
      </div>
    </div>
  );
};
