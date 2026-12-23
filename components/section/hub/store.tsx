"use client";

// Appointments, notes and chats for the doctor. Saved in this browser for now.
// When the backend is ready, replace load/save with API calls; the components do not change.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { seedAppts, seedMsgs, seedNotes } from "./seed";
import type { Appt, Msg, Note } from "./types";

const KEY = "cliniq.hub.v1";
type Data = { appts: Appt[]; notes: Note[]; msgs: Msg[] };

type Hub = Data & {
  ready: boolean;
  now: number;
  unread: number;
  addAppt: (a: Omit<Appt, "id" | "status">) => Appt;
  updateAppt: (id: string, patch: Partial<Appt>) => void;
  addNote: (n: { patientId: string | null; text: string; followUp?: string; lang?: string }) => void;
  togglePin: (id: string) => void;
  removeNote: (id: string) => void;
  send: (patientId: string, text: string, sms: boolean) => void;
  markRead: (patientId: string) => void;
  typing: string | null;
};

const Ctx = createContext<Hub | null>(null);
export const useHub = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useHub must be used inside HubProvider");
  return v;
};

const uid = () => Math.random().toString(36).slice(2, 10);

// Demo only: a patient answers a moment after you send. Delete when real messages arrive.
const REPLIES = [
  "Thank you doctor. I don hear. I go come.",
  "Okay doctor, thank you. I will do as you said.",
  "Eshey doctor. I dey take the drugs well well.",
];

export const HubProvider = ({ children }: { children: ReactNode }) => {
  const [data, setData] = useState<Data>({ appts: [], notes: [], msgs: [] });
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [typing, setTyping] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    let loaded: Data | null = null;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) loaded = JSON.parse(raw) as Data;
    } catch {
      loaded = null;
    }
    setData(loaded ?? { appts: seedAppts(), notes: seedNotes(), msgs: seedMsgs() });
    setReady(true);
    const tick = setInterval(() => setNow(Date.now()), 30_000);
    const pending = timers.current;
    return () => {
      clearInterval(tick);
      pending.forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* storage full or blocked: the app still works for this session */
    }
  }, [data, ready]);

  const addAppt: Hub["addAppt"] = useCallback((a) => {
    const appt: Appt = { ...a, id: uid(), status: "upcoming" };
    setData((d) => ({ ...d, appts: [...d.appts, appt] }));
    return appt;
  }, []);

  const updateAppt: Hub["updateAppt"] = useCallback((id, patch) => {
    setData((d) => ({ ...d, appts: d.appts.map((a) => (a.id === id ? { ...a, ...patch } : a)) }));
  }, []);

  const addNote: Hub["addNote"] = useCallback(({ patientId, text, followUp, lang }) => {
    const note: Note = { id: uid(), patientId, text, createdAt: new Date().toISOString(), pinned: false, followUp };
    setData((d) => {
      const appts =
        followUp && patientId
          ? [
              ...d.appts,
              {
                id: uid(),
                patientId,
                at: followUp,
                kind: "Follow-up" as const,
                reason: text.length > 60 ? `${text.slice(0, 57)}...` : text,
                status: "upcoming" as const,
                sms: true,
                lang: lang ?? "en",
              },
            ]
          : d.appts;
      return { ...d, notes: [note, ...d.notes], appts };
    });
  }, []);

  const togglePin: Hub["togglePin"] = useCallback((id) => {
    setData((d) => ({ ...d, notes: d.notes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)) }));
  }, []);

  const removeNote: Hub["removeNote"] = useCallback((id) => {
    setData((d) => ({ ...d, notes: d.notes.filter((n) => n.id !== id) }));
  }, []);

  const send: Hub["send"] = useCallback((patientId, text, sms) => {
    const at = new Date().toISOString();
    setData((d) => ({ ...d, msgs: [...d.msgs, { id: uid(), patientId, from: "doctor", text, at, sms, read: true }] }));
    setTyping(patientId);
    timers.current.push(
      setTimeout(() => {
        setTyping(null);
        setData((d) => ({
          ...d,
          msgs: [
            ...d.msgs,
            { id: uid(), patientId, from: "patient", text: REPLIES[Math.floor(Math.random() * REPLIES.length)], at: new Date().toISOString(), read: true },
          ],
        }));
      }, 2600)
    );
  }, []);

  const markRead: Hub["markRead"] = useCallback((patientId) => {
    setData((d) =>
      d.msgs.some((m) => m.patientId === patientId && !m.read)
        ? { ...d, msgs: d.msgs.map((m) => (m.patientId === patientId ? { ...m, read: true } : m)) }
        : d
    );
  }, []);

  const unread = useMemo(() => data.msgs.filter((m) => m.from === "patient" && !m.read).length, [data.msgs]);

  const value: Hub = {
    ...data, ready, now, unread, typing,
    addAppt, updateAppt, addNote, togglePin, removeNote, send, markRead,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};
