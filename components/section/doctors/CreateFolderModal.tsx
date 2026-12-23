"use client";

import { useEffect, useState } from "react";
import { ME, ME_AT } from "../../../data/doctorsdata";
import type { Patient, Visit } from "../../../data/doctorsdata";
import { BLOODS, EMPTY_FORM, GENOTYPES } from "./constants";
import { dateOf, nextFolderNo } from "./utils";
import type { NewFolder } from "./types";
import styles from "./Doctors.module.css";

type Props = {
  patients: Patient[];
  onClose: () => void;
  onCreate: (patient: Patient) => void;
};

const CreateFolderModal = ({ patients, onClose, onCreate }: Props) => {
  const [form, setForm] = useState<NewFolder>(EMPTY_FORM);
  const [error, setError] = useState("");
  const [more, setMore] = useState(false);

  const setField = (k: keyof NewFolder, v: string) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = () => {
    const name = form.name.trim();
    if (name.length < 2) {
      setError("Enter the patient's full name.");
      return;
    }
    const id = `new-${Date.now().toString(36)}`;
    const iso = new Date().toISOString();
    const hasNote = form.co.trim() || form.dx.trim() || form.rx.trim();
    const visits = (
      hasNote
        ? [
            {
              id: `${id}-v1`,
              date: iso,
              label: dateOf(iso),
              by: ME,
              where: ME_AT,
              source: "me",
              co: form.co.trim() || "—",
              dx: form.dx.trim() || "—",
              rx: form.rx.trim() || "—",
            },
          ]
        : []
    ) as Visit[];

    const patient = {
      id,
      name,
      folderNo: nextFolderNo(patients),
      age: Number(form.age) || 0,
      sex: form.sex,
      genotype: form.genotype,
      blood: form.blood,
      allergy: form.allergy.trim() || "Not recorded",
      nhia: form.nhia.trim() || "Not recorded",
      kin: form.kin.trim() || "Not recorded",
      bp: "—",
      temp: "—",
      wt: "—",
      visits,
    } as Patient;

    onCreate(patient);
  };

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div
        className={styles.sheet}
        role="dialog"
        aria-modal="true"
        aria-label="Create patient folder"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.sheetHead}>
          <div>
            <strong>New patient folder</strong>
            <span>Only the name is required. You can add the rest later.</span>
          </div>
          <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>

        <label className={styles.fieldLabel} htmlFor="nf-name">
          Full name
        </label>
        <input
          id="nf-name"
          className={styles.input}
          value={form.name}
          autoFocus
          onChange={(e) => setField("name", e.target.value)}
        />

        <div className={styles.twoCol}>
          <div>
            <label className={styles.fieldLabel} htmlFor="nf-age">
              Age
            </label>
            <input
              id="nf-age"
              className={styles.input}
              type="number"
              min={0}
              max={120}
              value={form.age}
              onChange={(e) => setField("age", e.target.value)}
            />
          </div>
          <div>
            <label className={styles.fieldLabel} htmlFor="nf-sex">
              Sex
            </label>
            <select
              id="nf-sex"
              className={`${styles.select} ${styles.gap}`}
              value={form.sex}
              onChange={(e) => setField("sex", e.target.value)}
            >
              <option>Female</option>
              <option>Male</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          className={styles.moreBtn}
          aria-expanded={more}
          onClick={() => setMore((open) => !open)}
        >
          {more ? "Hide extra details" : "Add more details"}
        </button>

        {more && (
          <>
            <div className={styles.twoCol}>
              <div>
                <label className={styles.fieldLabel} htmlFor="nf-geno">
                  Genotype
                </label>
                <select
                  id="nf-geno"
                  className={`${styles.select} ${styles.gap}`}
                  value={form.genotype}
                  onChange={(e) => setField("genotype", e.target.value)}
                >
                  {GENOTYPES.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="nf-blood">
                  Blood group
                </label>
                <select
                  id="nf-blood"
                  className={`${styles.select} ${styles.gap}`}
                  value={form.blood}
                  onChange={(e) => setField("blood", e.target.value)}
                >
                  {BLOODS.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>

            <label className={styles.fieldLabel} htmlFor="nf-allergy">
              Allergies
            </label>
            <input
              id="nf-allergy"
              className={styles.input}
              placeholder="e.g. Penicillin"
              value={form.allergy}
              onChange={(e) => setField("allergy", e.target.value)}
            />

            <div className={styles.twoCol}>
              <div>
                <label className={styles.fieldLabel} htmlFor="nf-nhia">
                  NHIA number
                </label>
                <input
                  id="nf-nhia"
                  className={styles.input}
                  value={form.nhia}
                  onChange={(e) => setField("nhia", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="nf-kin">
                  Next of kin
                </label>
                <input
                  id="nf-kin"
                  className={styles.input}
                  value={form.kin}
                  onChange={(e) => setField("kin", e.target.value)}
                />
              </div>
            </div>

            <p className={styles.fieldLabel}>First consultation note (optional)</p>
            <input
              className={styles.input}
              placeholder="Complaint"
              aria-label="Complaint"
              value={form.co}
              onChange={(e) => setField("co", e.target.value)}
            />
            <input
              className={styles.input}
              placeholder="Diagnosis"
              aria-label="Diagnosis"
              value={form.dx}
              onChange={(e) => setField("dx", e.target.value)}
            />
            <input
              className={styles.input}
              placeholder="Treatment"
              aria-label="Treatment"
              value={form.rx}
              onChange={(e) => setField("rx", e.target.value)}
            />
          </>
        )}

        {error && (
          <p className={styles.formError} role="alert">
            {error}
          </p>
        )}

        <div className={styles.actions}>
          <button type="button" className={styles.primaryBtn} onClick={submit}>
            Create folder
          </button>
          <button type="button" className={styles.secondaryBtn} onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateFolderModal;