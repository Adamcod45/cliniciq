"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Avatar from "../avatar/Avatar";
import { PATIENTS, first, patientPhoto } from "../../../data/doctorsdata";
import { useHub } from "./store";
import { PageHead } from "./ui";
import { patientById, timeAgo, timeOf } from "./util";
import styles from "./Hub.module.css";

const QUICK = [
  "Please come for review.",
  "Keep taking your drugs as I told you.",
  "Drink plenty of water and rest.",
  "Your test result is ready. Come and see me.",
];

const Inner = () => {
  const { ready, now, msgs, send, markRead, typing } = useHub();
  const router = useRouter();
  const params = useSearchParams();
  const [text, setText] = useState("");
  const [sms, setSms] = useState(false);
  const [adding, setAdding] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const ids = useMemo(() => {
    const seen = new Set(msgs.map((m) => m.patientId));
    const want = params.get("patient");
    if (want && patientById(want)) seen.add(want);
    return [...seen].sort((a, b) => {
      const la = msgs.filter((m) => m.patientId === a).at(-1)?.at ?? "9";
      const lb = msgs.filter((m) => m.patientId === b).at(-1)?.at ?? "9";
      return lb.localeCompare(la);
    });
  }, [msgs, params]);

  const activeId = params.get("patient") && patientById(params.get("patient")) ? params.get("patient")! : ids[0] ?? null;
  const patient = patientById(activeId);
  const thread = msgs.filter((m) => m.patientId === activeId);

  useEffect(() => {
    if (activeId) markRead(activeId);
  }, [activeId, thread.length, markRead]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [thread.length, typing]);

  if (!ready) return <div className={styles.page}><p className={styles.loading}>Loading chats…</p></div>;

  const open = (id: string) => router.replace(`/dashboard/doctors/messages?patient=${id}`, { scroll: false });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!activeId || !text.trim()) return;
    send(activeId, text.trim(), sms);
    setText("");
  };

  return (
    <div className={styles.page}>
      
      <PageHead eyebrow="Chat" title="Messages" sub="Chat with patients. Turn on SMS for patients who are not on the app." />
      <div className={`${styles.chat} ${styles.rise}`} style={{ "--i": 1 } as React.CSSProperties}>
        <aside className={styles.threads}>
          <button type="button" className={styles.ghost} onClick={() => setAdding((v) => !v)}>+ New chat</button>
          {adding && (
            <select autoFocus defaultValue="" onChange={(e) => { if (e.target.value) { open(e.target.value); setAdding(false); } }} aria-label="Choose a patient">
              <option value="" disabled>Choose a patient</option>
              {PATIENTS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          )}
          <ul>
            {ids.map((id) => {
              const p = patientById(id)!;
              const last = msgs.filter((m) => m.patientId === id).at(-1);
              const unread = msgs.filter((m) => m.patientId === id && m.from === "patient" && !m.read).length;
              return (
                <li key={id}>
                  <button type="button" className={`${styles.thread} ${id === activeId ? styles.threadOn : ""}`} onClick={() => open(id)}>
                    <Avatar src={patientPhoto(p)} name={p.name} size={40} />
                    <span className={styles.rowText}>
                      <strong>{p.name}</strong>
                      <small>{last ? last.text : "Start a conversation"}</small>
                    </span>
                    <span className={styles.rowMeta}>
                      {last && <small>{timeAgo(last.at, now)}</small>}
                      {unread > 0 && <b className={styles.count}>{unread}</b>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        <section className={styles.pane} aria-live="polite">
          {patient ? (
            <>
              <header className={styles.paneHead}>
                <Avatar src={patientPhoto(patient)} name={patient.name} size={42} />
                <div>
                  <strong>{patient.name}</strong>
                  <small>{patient.folderNo}</small>
                </div>
                <Link href={`/dashboard/doctors/schedule?patient=${patient.id}`} className={styles.ghost}>Set a date</Link>
              </header>
              <div className={styles.bubbles}>
                {thread.length === 0 && <p className={styles.muted}>No messages yet. Say hello to {first(patient.name)}.</p>}
                {thread.map((m) => (
                  <div key={m.id} className={`${styles.bubble} ${m.from === "doctor" ? styles.mine : styles.theirs}`}>
                    <p>{m.text}</p>
                    <small>{timeOf(m.at)}{m.sms ? " · SMS" : ""}</small>
                  </div>
                ))}
                {typing === activeId && (
                  <div className={`${styles.bubble} ${styles.theirs} ${styles.typing}`} aria-label="Typing"><i /><i /><i /></div>
                )}
                <div ref={endRef} />
              </div>
              <div className={styles.quick}>
                {QUICK.map((t) => <button key={t} type="button" onClick={() => setText(t)}>{t}</button>)}
              </div>
              <form className={styles.composer} onSubmit={submit}>
                <input value={text} onChange={(e) => setText(e.target.value)} placeholder={`Message ${first(patient.name)}`} aria-label="Message" maxLength={500} />
                <label className={styles.smsToggle} title="Also send as SMS">
                  <input type="checkbox" checked={sms} onChange={(e) => setSms(e.target.checked)} /> SMS
                </label>
                <button type="submit" className={styles.primary} disabled={!text.trim()}>Send</button>
              </form>
            </>
          ) : (
            <p className={styles.muted}>Pick a patient to start chatting.</p>
          )}
        </section>
      </div>
    </div>
  );
};

const Messages = () => (
  <Suspense fallback={null}>
    <Inner />
  </Suspense>
);

export default Messages;
