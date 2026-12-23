import { PATIENTS } from "../../../data/doctorsdata";
import type { Patient } from "../../../data/doctorsdata";

export const DAY = 86_400_000;

export const patientById = (id: string | null | undefined): Patient | undefined =>
  PATIENTS.find((p) => p.id === id);

export const timeOf = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export const dayLabel = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

export const startOfDay = (d: Date | string | number) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

export const sameDay = (a: Date | string | number, b: Date | string | number) =>
  startOfDay(a).getTime() === startOfDay(b).getTime();

// yyyy-mm-dd in local time, what <input type="date"> wants
export const toDateInput = (d: Date | string | number) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
};
export const toTimeInput = (d: Date | string | number) => timeOf(new Date(d).toISOString());

export const combine = (date: string, time: string) => new Date(`${date}T${time}:00`).toISOString();

export const greeting = (now: number) => {
  const h = new Date(now).getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

export const relative = (iso: string, now: number) => {
  const mins = Math.round((new Date(iso).getTime() - now) / 60_000);
  const abs = Math.abs(mins);
  const text =
    abs < 1 ? "now" : abs < 60 ? `${abs} min` : abs < 1440 ? `${Math.round(abs / 60)} h` : `${Math.round(abs / 1440)} d`;
  if (text === "now") return "now";
  return mins > 0 ? `in ${text}` : `${text} ago`;
};

export const timeAgo = (iso: string, now: number) => {
  const mins = Math.floor((now - new Date(iso).getTime()) / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min`;
  if (mins < 1440) return `${Math.floor(mins / 60)} h`;
  return dayLabel(iso);
};

export const SMS_LANGS = [
  { key: "en", label: "English" },
  { key: "pcm", label: "Pidgin" },
  { key: "yo", label: "Yorùbá" },
  { key: "ha", label: "Hausa" },
  { key: "ig", label: "Igbo" },
];

// Wording for the reminder the patient receives. Have a native speaker check these before launch.
export const reminderText = (lang: string, patient: string, doctor: string, when: string) => {
  switch (lang) {
    case "pcm":
      return `Hello ${patient}, ${doctor} go see you ${when}. Reply 1 make we know say you dey come.`;
    case "yo":
      return `Ẹ nlẹ́ ${patient}, ${doctor} yóò rí yín ní ${when}. Dáhùn 1 láti jẹ́rìí.`;
    case "ha":
      return `Sannu ${patient}, ${doctor} zai gan ka ${when}. Aika 1 don tabbatarwa.`;
    case "ig":
      return `Ndewo ${patient}, ${doctor} ga-ahụ gị ${when}. Zaghachi 1 iji kwenye.`;
    default:
      return `Hello ${patient}, ${doctor} will see you ${when}. Reply 1 to confirm.`;
  }
};

export const whenText = (iso: string) => `${dayLabel(iso)} at ${timeOf(iso)}`;
