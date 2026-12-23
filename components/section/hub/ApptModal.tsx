"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { ME, PATIENTS, first } from "../../../data/doctorsdata";
import { useHub } from "./store";
import { Modal } from "./ui";
import { KINDS } from "./types";
import type { Appt, ApptKind } from "./types";
import { SMS_LANGS, combine, patientById, reminderText, toDateInput, toTimeInput, whenText } from "./util";
import styles from "./Hub.module.css";

type Props = { editing?: Appt; patientId?: string; date?: string; onClose: () => void };

// Book a new appointment, or move an existing one. Also previews the SMS the patient gets.
const ApptModal = ({ editing, patientId, date, onClose }: Props) => {
  const { addAppt, updateAppt } = useHub();
  const [pid, setPid] = useState(editing?.patientId ?? patientId ?? PATIENTS[0].id);
  const [day, setDay] = useState(editing ? toDateInput(editing.at) : date ?? toDateInput(Date.now()));
  const [time, setTime] = useState(editing ? toTimeInput(editing.at) : "10:00");
  const [kind, setKind] = useState<ApptKind>(editing?.kind ?? "Consultation");
  const [reason, setReason] = useState(editing?.reason ?? "");
  const [sms, setSms] = useState(editing?.sms ?? true);
  const [lang, setLang] = useState(editing?.lang ?? "en");

  const iso = combine(day, time);
  const patient = patientById(pid);
  const valid = Boolean(day && time && patient && !Number.isNaN(new Date(iso).getTime()));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    if (editing) updateAppt(editing.id, { patientId: pid, at: iso, kind, reason: reason.trim(), sms, lang, status: "upcoming" });
    else addAppt({ patientId: pid, at: iso, kind, reason: reason.trim() || kind, sms, lang });
    onClose();
  };

  return (
    <Modal title={editing ? "Reschedule appointment" : "New appointment"} onClose={onClose}>
      <form className={styles.form} onSubmit={submit}>
        <label>
          Patient
          <select value={pid} onChange={(e) => setPid(e.target.value)}>
            {PATIENTS.map((p) => (
              <option key={p.id} value={p.id}>{p.name} · {p.folderNo}</option>
            ))}
          </select>
        </label>
        <div className={styles.row2}>
          <label>
            Date
            <input type="date" value={day} onChange={(e) => setDay(e.target.value)} required />
          </label>
          <label>
            Time
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
          </label>
        </div>
        <div className={styles.pills} role="group" aria-label="Type">
          {KINDS.map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} className={`${styles.pill} ${kind === k ? styles.pillOn : ""}`} onClick={() => setKind(k)}>
              {k}
            </button>
          ))}
        </div>
        <label>
          Reason
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Review blood pressure" maxLength={120} />
        </label>

        <label className={styles.switch}>
          <input type="checkbox" checked={sms} onChange={(e) => setSms(e.target.checked)} />
          <span aria-hidden="true" />
          Remind the patient by SMS
        </label>

        {sms && patient && (
          <div className={styles.smsBox}>
            <div className={styles.smsTop}>
              <small>SMS preview</small>
              <select value={lang} onChange={(e) => setLang(e.target.value)} aria-label="SMS language">
                {SMS_LANGS.map((l) => (
                  <option key={l.key} value={l.key}>{l.label}</option>
                ))}
              </select>
            </div>
            <p>{reminderText(lang, first(patient.name), ME, whenText(iso))}</p>
          </div>
        )}

        <div className={styles.actions}>
          <button type="button" className={styles.ghost} onClick={onClose}>Cancel</button>
          <button type="submit" className={styles.primary} disabled={!valid}>{editing ? "Save new time" : "Book appointment"}</button>
        </div>
      </form>
    </Modal>
  );
};

export default ApptModal;
