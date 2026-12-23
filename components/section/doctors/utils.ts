import type { Patient, Visit } from "../../../data/doctorsdata";
import type { AccessGrant, Scope } from "./types";

const DAY = 86_400_000;

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export const dateOf = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

export const timeOf = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export const sortedVisits = (p: Patient) =>
  [...p.visits].sort((a, b) => b.date.localeCompare(a.date));

export const visibleVisits = (p: Patient, scope?: Scope): Visit[] => {
  if (scope === "full") return sortedVisits(p);
  if (scope === "visit") return sortedVisits(p).slice(0, 1);
  return [];
};

export const nextFolderNo = (list: Patient[]) => {
  const max = Math.max(0, ...list.map((p) => parseInt(p.folderNo.replace(/\D/g, ""), 10) || 0));
  return `SCC-${String(max + 1).padStart(4, "0")}`;
};

export const isNew = (p: Patient) => p.id.startsWith("new-");

/* ---------- Access ---------- */

export const daysFromNow = (days: number) => new Date(Date.now() + days * DAY).toISOString();

export const isExpired = (g: AccessGrant, now: number) =>
  g.expiresAt !== null && new Date(g.expiresAt).getTime() <= now;

export const daysLeft = (g: AccessGrant, now: number) =>
  g.expiresAt === null ? null : Math.max(0, Math.ceil((new Date(g.expiresAt).getTime() - now) / DAY));

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const timeAgo = (iso: string, now: number) => {
  const mins = Math.floor((now - new Date(iso).getTime()) / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${dateOf(iso)}, ${timeOf(iso)}`;
};

/* ---------- Who treated the patient, and where ---------- */

export type CareMember = { by: string; where: string; count: number; last: string };

// One entry per doctor and place, newest first.
export const careTeam = (visits: Visit[]): CareMember[] => {
  const map = new Map<string, CareMember>();
  for (const v of visits) {
    const key = `${v.by}|${v.where}`;
    const member = map.get(key);
    if (member) {
      member.count += 1;
      if (v.date > member.last) member.last = v.date;
    } else {
      map.set(key, { by: v.by, where: v.where, count: 1, last: v.date });
    }
  }
  return [...map.values()].sort((a, b) => b.last.localeCompare(a.last));
};

export type PlaceGroup = { where: string; visits: Visit[] };

// Expects visits newest first, so groups come out newest first too.
export const groupByPlace = (visits: Visit[]): PlaceGroup[] => {
  const groups: PlaceGroup[] = [];
  for (const v of visits) {
    const group = groups.find((g) => g.where === v.where);
    if (group) group.visits.push(v);
    else groups.push({ where: v.where, visits: [v] });
  }
  return groups;
};