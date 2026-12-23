"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useHub } from "./store";
import styles from "./DoctorDock.module.css";

const Icon = ({ children }: { children: React.ReactNode }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

const LINKS = [
  { href: "/dashboard/doctors", label: "Today", exact: true, icon: <Icon><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0" /><path d="M12 18v3" /></Icon> },
  { href: "/dashboard/doctors/patients", label: "Patients", icon: <Icon><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" /></Icon> },
  { href: "/dashboard/doctors/schedule", label: "Schedule", icon: <Icon><rect x="3" y="4.5" width="18" height="16" rx="3" /><path d="M8 2.5v4M16 2.5v4M3 10h18" /></Icon> },
  { href: "/dashboard/doctors/notes", label: "Notes", icon: <Icon><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" /></Icon> },
  { href: "/dashboard/doctors/messages", label: "Chat", icon: <Icon><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" /></Icon> },
];

type Indicator = { x: number; w: number } | null;

const DoctorDock = () => {
  const pathname = usePathname();
  const { unread } = useHub();
  const [hovered, setHovered] = useState<string | null>(null);
  const [indicator, setIndicator] = useState<Indicator>(null);
  const refs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const active =
    LINKS.find((l) => (l.exact ? pathname === l.href : pathname.startsWith(l.href)))?.href ?? null;
  const target = hovered ?? active;

  useEffect(() => {
    const measure = () => {
      const el = target ? refs.current[target] : null;
      setIndicator(el ? { x: el.offsetLeft, w: el.offsetWidth } : null);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [target]);

  return (
    <div className={styles.dock}>
      <nav className={styles.bar} aria-label="Doctor dashboard" onPointerLeave={() => setHovered(null)}>
        <span
          className={styles.indicator}
          aria-hidden="true"
          style={indicator ? { transform: `translateX(${indicator.x}px)`, width: indicator.w, opacity: 1 } : undefined}
        />
        {LINKS.map(({ href, label, icon }) => (
          <Link
            key={href}
            href={href}
            ref={(el) => {
              refs.current[href] = el;
            }}
            className={`${styles.item} ${active === href ? styles.itemActive : ""}`}
            aria-current={active === href ? "page" : undefined}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(href)}
            onFocus={() => setHovered(href)}
            onBlur={() => setHovered(null)}
          >
            <span className={styles.iconWrap}>
              {icon}
              {label === "Chat" && unread > 0 && <b className={styles.badge}>{unread}</b>}
            </span>
            <span className={styles.label}>{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default DoctorDock;
