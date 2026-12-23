"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import Avatar from "../avatar/Avatar";
import { ME, PATIENTS, first, patientPhoto, photoOf } from "../../../data/doctorsdata";
import { useHub } from "./store";
import { Card, Chip, PageHead, Ring, Stat, stagger } from "./ui";
import ApptModal from "./ApptModal";
import { SMS_LANGS, combine, greeting, patientById, relative, sameDay, timeAgo, timeOf, toDateInput } from "./util";
import styles from "./Hub.module.css";

const Overview = () => {
  const { ready, now, appts, notes, msgs, unread, updateAppt, addNote } = useHub();
  const [booking, setBooking] = useState(false);
  const [text, setText] = useState("");
  const [pid, setPid] = useState("");
  const [follow, setFollow] = useState("");
  const [lang, setLang] = useState("en");
  const [saved, setSaved] = useState(false);

  if (!ready) return <div className={styles.page}><p className={styles.loading}>Getting your day ready…</p></div>;

  const today = appts
    .filter((a) => a.status !== "cancelled" && sameDay(a.at, now))
    .sort((a, b) => a.at.localeCompare(b.at));
  const done = today.filter((a) => a.status === "done").length;
  const next = today.find((a) => a.status === "upcoming" && new Date(a.at).getTime() >= now - 15 * 60_000);
  const due = notes.filter((n) => n.followUp && new Date(n.followUp).getTime() <= now + 3 * 86_400_000);
  const threads = [...new Set(msgs.map((m) => m.patientId))]
    .map((id) => ({ id, last: msgs.filter((m) => m.patientId === id).at(-1)! }))
    .sort((a, b) => b.last.at.localeCompare(a.last.at))
    .slice(0, 4);
  const upcomingWeek = appts.filter((a) => a.status === "upcoming" && new Date(a.at).getTime() > now).length;

  const saveNote = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addNote({
      patientId: pid || null,
      text: text.trim(),
      followUp: pid && follow ? combine(follow, "09:00") : undefined,
      lang,
    });
    setText(""); setFollow(""); setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  return (
    <div className={styles.page}>
      
      <PageHead
        eyebrow={new Date(now).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
        title={`${greeting(now)}, ${first(ME.replace("Dr. ", ""))}.`}
        sub={today.length ? `You have ${today.length} ${today.length === 1 ? "patient" : "patients"} today and ${unread} unread ${unread === 1 ? "message" : "messages"}.` : "Nothing booked today. Use the time to catch up on notes."}
        right={
          <button type="button" className={styles.primary} onClick={() => setBooking(true)}>+ Book appointment</button>
        }
      />

      <div className={styles.stats}>
        <Stat i={1} label="Today" value={today.length} hint="appointments" />
        <Stat i={2} label="Follow-ups" value={due.length} hint="due in 3 days" tone="amber" />
        <Stat i={3} label="Unread" value={unread} hint="patient messages" tone="red" />
        <Stat i={4} label="Coming up" value={upcomingWeek} hint="booked ahead" tone="teal" />
      </div>

      <div className={styles.grid2}>
        <div className={styles.col}>
          {next ? <NextUp id={next.id} /> : (
            <Card i={5} className={styles.pad}>
              <h2 className={styles.h2}>All clear</h2>
              <p className={styles.muted}>No more appointments waiting today.</p>
            </Card>
          )}

          <Card i={6} className={styles.pad}>
            <div className={styles.cardHead}>
              <h2 className={styles.h2}>Today&apos;s schedule</h2>
              <Ring done={done} total={today.length} />
            </div>
            {today.length === 0 && <p className={styles.muted}>No appointments today.</p>}
            <ol className={styles.timeline}>
              {today.map((a, i) => {
                const p = patientById(a.patientId);
                const isDone = a.status === "done";
                return (
                  <li key={a.id} className={`${styles.tItem} ${isDone ? styles.tDone : ""}`} style={stagger(i)}>
                    <time>{timeOf(a.at)}</time>
                    <span className={styles.dot} />
                    <div className={styles.tBody}>
                      <strong>{p?.name ?? "Patient"}</strong>
                      <small>{a.kind} · {a.reason}</small>
                    </div>
                    <button type="button" className={`${styles.tick} ${isDone ? styles.tickOn : ""}`} aria-label={isDone ? "Mark as not done" : "Mark as done"} aria-pressed={isDone} onClick={() => updateAppt(a.id, { status: isDone ? "upcoming" : "done" })}>
                      ✓
                    </button>
                  </li>
                );
              })}
            </ol>
          </Card>
        </div>

        <div className={styles.col}>
          <Card i={5} className={styles.pad}>
            <h2 className={styles.h2}>Quick note</h2>
            <form className={styles.form} onSubmit={saveNote}>
              <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a note, or a reminder to chat or see a patient…" rows={3} maxLength={500} />
              <div className={styles.row2}>
                <label>
                  Patient
                  <select value={pid} onChange={(e) => setPid(e.target.value)}>
                    <option value="">No patient</option>
                    {PATIENTS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </label>
                <label>
                  See them on
                  <input type="date" value={follow} min={toDateInput(now)} onChange={(e) => setFollow(e.target.value)} disabled={!pid} />
                </label>
              </div>
              {pid && follow && (
                <label>
                  SMS language
                  <select value={lang} onChange={(e) => setLang(e.target.value)}>
                    {SMS_LANGS.map((l) => <option key={l.key} value={l.key}>{l.label}</option>)}
                  </select>
                </label>
              )}
              <div className={styles.actions}>
                <small className={`${styles.saved} ${saved ? styles.savedOn : ""}`} role="status">{saved ? "Saved ✓" : ""}</small>
                <button type="submit" className={styles.primary} disabled={!text.trim()}>
                  {pid && follow ? "Save and book follow-up" : "Save note"}
                </button>
              </div>
            </form>
          </Card>

          <Card i={6} className={styles.pad}>
            <div className={styles.cardHead}>
              <h2 className={styles.h2}>Messages</h2>
              <Link href="/dashboard/doctors/messages" className={styles.link}>Open chat →</Link>
            </div>
            <ul className={styles.list}>
              {threads.map(({ id, last }) => {
                const p = patientById(id);
                const isNew = last.from === "patient" && !last.read;
                return (
                  <li key={id}>
                    <Link href={`/dashboard/doctors/messages?patient=${id}`} className={styles.rowLink}>
                      <Avatar src={p ? patientPhoto(p) : ""} name={p?.name ?? ""} size={38} />
                      <span className={styles.rowText}>
                        <strong>{p?.name}</strong>
                        <small>{last.from === "doctor" ? "You: " : ""}{last.text}</small>
                      </span>
                      <span className={styles.rowMeta}>
                        <small>{timeAgo(last.at, now)}</small>
                        {isNew && <i className={styles.newDot} />}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Card>

          {due.length > 0 && (
            <Card i={7} className={styles.pad}>
              <h2 className={styles.h2}>Follow-ups to handle</h2>
              <ul className={styles.list}>
                {due.map((n) => {
                  const p = patientById(n.patientId);
                  return (
                    <li key={n.id} className={styles.followRow}>
                      <Avatar src={p ? patientPhoto(p) : photoOf("")} name={p?.name ?? "Note"} size={34} />
                      <span className={styles.rowText}>
                        <strong>{p?.name ?? "General"}</strong>
                        <small>{n.text}</small>
                      </span>
                      <Chip tone="amber">{relative(n.followUp!, now)}</Chip>
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}
        </div>
      </div>

      {booking && <ApptModal onClose={() => setBooking(false)} />}
    </div>
  );
};

// The big "Up next" card with a live countdown.
const NextUp = ({ id }: { id: string }) => {
  const { appts, now, updateAppt } = useHub();
  const a = appts.find((x) => x.id === id);
  if (!a) return null;
  const p = patientById(a.patientId);
  const live = new Date(a.at).getTime() <= now;
  return (
    <Card i={5} className={`${styles.next} ${styles.pad}`}>
      <div className={styles.nextTop}>
        <span className={styles.live}><i /> {live ? "In progress" : "Up next"}</span>
        <Chip tone="teal">{a.kind}</Chip>
      </div>
      <div className={styles.nextWho}>
        <Avatar src={p ? patientPhoto(p) : ""} name={p?.name ?? ""} size={64} />
        <div>
          <h2>{p?.name}</h2>
          <p>{a.reason}</p>
        </div>
        <div className={styles.nextTime}>
          <strong>{timeOf(a.at)}</strong>
          <small>{relative(a.at, now)}</small>
        </div>
      </div>
      <div className={styles.actions}>
        {p && <Link href={`/dashboard/doctors/patients/${encodeURIComponent(p.folderNo)}`} className={styles.ghost}>Open folder</Link>}
        <Link href={`/dashboard/doctors/messages?patient=${a.patientId}`} className={styles.ghost}>Message</Link>
        <button type="button" className={styles.primary} onClick={() => updateAppt(a.id, { status: "done" })}>Mark done</button>
      </div>
    </Card>
  );
};

export default Overview;
