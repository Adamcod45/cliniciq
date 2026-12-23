"use client";

import { useEffect } from "react";
import Avatar from "../avatar/Avatar";
import { first, patientPhoto } from "../../../data/doctorsdata";
import type { Patient } from "../../../data/doctorsdata";
import { PURPOSES, SCOPES } from "./constants";
import type { AccessRequest } from "./types";
import styles from "./Doctors.module.css";

type Props = {
  request: AccessRequest;
  patient: Patient;
  upgrading: boolean;
  onChange: (request: AccessRequest) => void;
  onClose: () => void;
  onSend: () => void;
};

const RequestModal = ({ request, patient, upgrading, onChange, onClose, onSend }: Props) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div
        className={styles.sheet}
        role="dialog"
        aria-modal="true"
        aria-label="Request access"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.sheetHead}>
          <Avatar src={patientPhoto(patient)} name={patient.name} size={48} />
          <div>
            <strong>
              {upgrading ? "Ask for the full folder" : `Request access to ${patient.name}`}
            </strong>
            <span>{first(patient.name)} must approve. Nothing is shared until then.</span>
          </div>
          <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>

        <p className={styles.fieldLabel}>What do you need?</p>
        <div className={styles.scopes} role="group" aria-label="Access scope">
          {SCOPES.map((s) => (
            <button
              key={s.key}
              type="button"
              aria-pressed={request.scope === s.key}
              className={`${styles.scopeBtn} ${request.scope === s.key ? styles.scopeOn : ""}`}
              onClick={() => onChange({ ...request, scope: s.key })}
            >
              <strong>{s.title}</strong>
              <span>{s.text}</span>
            </button>
          ))}
        </div>

        <label className={styles.fieldLabel} htmlFor="purpose">
          Reason
        </label>
        <select
          id="purpose"
          className={styles.select}
          value={request.purpose}
          onChange={(e) => onChange({ ...request, purpose: e.target.value })}
        >
          {PURPOSES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <div className={styles.actions}>
          <button type="button" className={styles.primaryBtn} onClick={onSend}>
            Send request
          </button>
          <button type="button" className={styles.secondaryBtn} onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default RequestModal;