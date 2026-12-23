"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Avatar from "../avatar/Avatar";
import { PATIENTS, patientPhoto } from "../../../data/doctorsdata";
import { useHub } from "./store";
import { Card, Chip, PageHead, stagger } from "./ui";
import { SMS_LANGS, combine, dayLabel, patientById, timeAgo, toDateInput } from "./util";
import styles from "./Hub.module.css";

const Notes = () => {
  const { ready, now, notes, addNote, togglePin, removeNote } = useHub();
  const [text, setText] = useState("");
  const [pid, setPid] = useState("");
  const [follow, setFollow] = useState("");
  const [lang, setLang] = useState("en");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "pinned" | "followups">("all");

  if (!ready) return <div className={styles.page}><p className={styles.loading}>Loading notes…</p></div>;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addNote({ patientId: pid || null, text: text.trim(), followUp: pid && follow ? combine(follow, "09:00") : undefined, lang });
    setText(""); setFollow("");
  };

  const term = q.trim().toLowerCase();
  const list = notes
    .filter((n) => (filter === "pinned" ? n.pinned : filter === "followups" ? Boolean(n.followUp) : true))
    .filter((n) => !term || `${n.text} ${patientById(n.patientId)?.name ?? ""}`.toLowerCase().includes(term))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt));

  return (
    <div className={styles.page}>
      
      <PageHead eyebrow="Notes" title="Notes and reminders" sub="Pick a patient and a date, and the note turns into a booked follow-up with an SMS reminder." />

      <Card i={1} className={styles.pad}>
        <form className={styles.form} onSubmit={submit}>
          <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="What do you want to remember?" rows={3} maxLength={500} />
          <div className={styles.row3}>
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
            <label>
              SMS language
              <select value={lang} onChange={(e) => setLang(e.target.value)} disabled={!pid || !follow}>
                {SMS_LANGS.map((l) => <option key={l.key} value={l.key}>{l.label}</option>)}
              </select>
            </label>
          </div>
          <div className={styles.actions}>
            <button type="submit" className={styles.primary} disabled={!text.trim()}>{pid && follow ? "Save and book follow-up" : "Save note"}</button>
          </div>
        </form>
      </Card>

      <div className={styles.toolbar}>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search notes or patients" aria-label="Search notes" />
        <div className={styles.pills} role="group" aria-label="Filter notes">
          {(["all", "pinned", "followups"] as const).map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} className={`${styles.pill} ${filter === f ? styles.pillOn : ""}`} onClick={() => setFilter(f)}>
              {f === "all" ? "All" : f === "pinned" ? "Pinned" : "With follow-up"}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 && <p className={styles.muted}>No notes match.</p>}
      <ul className={styles.noteGrid}>
        {list.map((n, i) => {
          const p = patientById(n.patientId);
          return (
            <li key={n.id} style={stagger(i)} className={`${styles.note} ${styles.rise} ${n.pinned ? styles.notePinned : ""}`}>
              <div className={styles.noteTop}>
                {p ? <Avatar src={patientPhoto(p)} name={p.name} size={32} /> : <span className={styles.noteGeneral}>#</span>}
                <strong>{p?.name ?? "General"}</strong>
                <small>{timeAgo(n.createdAt, now)}</small>
              </div>
              <p>{n.text}</p>
              <div className={styles.noteFoot}>
                {n.followUp ? <Chip tone="amber">Follow-up {dayLabel(n.followUp)}</Chip> : <span />}
                <span>
                  <button type="button" className={styles.mini} aria-pressed={n.pinned} onClick={() => togglePin(n.id)}>{n.pinned ? "Unpin" : "Pin"}</button>
                  <button type="button" className={`${styles.mini} ${styles.miniDanger}`} onClick={() => removeNote(n.id)}>Delete</button>
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default Notes;
