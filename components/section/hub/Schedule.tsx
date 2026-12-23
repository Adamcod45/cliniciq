"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Avatar from "../avatar/Avatar";
import { patientPhoto } from "../../../data/doctorsdata";
import { useHub } from "./store";
import { Card, Chip, PageHead, stagger } from "./ui";
import ApptModal from "./ApptModal";
import type { Appt } from "./types";
import { DAY, patientById, relative, sameDay, startOfDay, timeOf, toDateInput } from "./util";
import styles from "./Hub.module.css";

const mondayOf = (d: Date) => {
  const x = startOfDay(d);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
};

const Inner = () => {
  const { ready, now, appts, updateAppt } = useHub();
  const params = useSearchParams();
  const forPatient = params.get("patient") ?? undefined;

  const [weekStart, setWeekStart] = useState(() => mondayOf(new Date()));
  const [picked, setPicked] = useState(() => startOfDay(new Date()));
  const [modal, setModal] = useState<{ editing?: Appt } | null>(forPatient ? {} : null);

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => new Date(weekStart.getTime() + i * DAY)), [weekStart]);
  const live = appts.filter((a) => a.status !== "cancelled");
  const dayAppts = live.filter((a) => sameDay(a.at, picked)).sort((a, b) => a.at.localeCompare(b.at));

  const shift = (weeks: number) => {
    const next = new Date(weekStart.getTime() + weeks * 7 * DAY);
    setWeekStart(next);
    setPicked(weeks === 0 ? startOfDay(new Date()) : next);
  };

  if (!ready) return <div className={styles.page}><p className={styles.loading}>Loading schedule…</p></div>;

  return (
    <div className={styles.page}>
      
      <PageHead
        eyebrow="Schedule"
        title="Your appointments"
        sub="Book a patient, move a time, and the patient gets an SMS reminder in their language."
        right={<button type="button" className={styles.primary} onClick={() => setModal({})}>+ Book appointment</button>}
      />

      <Card i={1} className={styles.pad}>
        <div className={styles.weekBar}>
          <button type="button" className={styles.ghost} onClick={() => shift(-1)} aria-label="Previous week">←</button>
          <strong>{days[0].toLocaleDateString("en-GB", { day: "numeric", month: "short" })} – {days[6].toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</strong>
          <button type="button" className={styles.ghost} onClick={() => shift(0)}>Today</button>
          <button type="button" className={styles.ghost} onClick={() => shift(1)} aria-label="Next week">→</button>
        </div>
        <div className={styles.week} role="tablist" aria-label="Days of the week">
          {days.map((d, i) => {
            const count = live.filter((a) => sameDay(a.at, d)).length;
            const on = sameDay(d, picked);
            return (
              <button key={d.toISOString()} type="button" role="tab" aria-selected={on} className={`${styles.day} ${on ? styles.dayOn : ""} ${sameDay(d, now) ? styles.dayToday : ""}`} onClick={() => setPicked(d)} style={stagger(i)}>
                <small>{d.toLocaleDateString("en-GB", { weekday: "short" })}</small>
                <b>{d.getDate()}</b>
                <span className={styles.dayDots}>
                  {Array.from({ length: Math.min(count, 4) }).map((_, k) => <i key={k} />)}
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      <Card i={2} className={styles.pad}>
        <div className={styles.cardHead}>
          <h2 className={styles.h2}>{picked.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</h2>
          <Chip tone="grey">{dayAppts.length} {dayAppts.length === 1 ? "patient" : "patients"}</Chip>
        </div>
        {dayAppts.length === 0 && (
          <div className={styles.empty}>
            <p>Nothing booked for this day.</p>
            <button type="button" className={styles.ghost} onClick={() => setModal({})}>Book someone</button>
          </div>
        )}
        <ul className={styles.agenda}>
          {dayAppts.map((a, i) => {
            const p = patientById(a.patientId);
            const done = a.status === "done";
            return (
              <li key={a.id} className={`${styles.appt} ${done ? styles.apptDone : ""}`} style={stagger(i)}>
                <time>{timeOf(a.at)}<small>{relative(a.at, now)}</small></time>
                <Avatar src={p ? patientPhoto(p) : ""} name={p?.name ?? ""} size={44} />
                <div className={styles.apptBody}>
                  <strong>{p?.name}</strong>
                  <small>{a.reason}</small>
                  <span className={styles.apptTags}>
                    <Chip tone="teal">{a.kind}</Chip>
                    {a.sms && <Chip tone="green">SMS reminder</Chip>}
                    {done && <Chip tone="grey">Done</Chip>}
                  </span>
                </div>
                <div className={styles.apptActions}>
                  <button type="button" className={styles.mini} onClick={() => updateAppt(a.id, { status: done ? "upcoming" : "done" })}>{done ? "Undo" : "Done"}</button>
                  <button type="button" className={styles.mini} onClick={() => setModal({ editing: a })}>Move</button>
                  <Link className={styles.mini} href={`/dashboard/doctors/messages?patient=${a.patientId}`}>Chat</Link>
                  <button type="button" className={`${styles.mini} ${styles.miniDanger}`} onClick={() => updateAppt(a.id, { status: "cancelled" })}>Cancel</button>
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      {modal && <ApptModal editing={modal.editing} patientId={forPatient} date={toDateInput(picked)} onClose={() => setModal(null)} />}
    </div>
  );
};

const Schedule = () => (
  <Suspense fallback={null}>
    <Inner />
  </Suspense>
);

export default Schedule;
