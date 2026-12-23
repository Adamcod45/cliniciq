import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Avatar from "../avatar/Avatar";
import { PROVIDERS, first, patientPhoto, photoOf } from "../../../data/doctorsdata";
import type { Patient, Visit } from "../../../data/doctorsdata";
import { ArrowGlyph, Check, ClockGlyph, LockGlyph, UnlockGlyph } from "./Glyphs";
import VoiceNotes from "./VoiceNotes";
import { BLOODS, GENOTYPES, TABS } from "./constants";
import { careTeam, daysLeft, groupByPlace, isNew, plural, timeAgo } from "./utils";
import type { AccessGrant, LogItem, PendingRequest, Tab } from "./types";
import type { VoiceRecorder } from "./useVoiceRecorder";
import styles from "./PatientDetail.module.css";

type Props = {
  patient: Patient;
  grant: AccessGrant;
  pending?: PendingRequest;
  now: number;
  notice: string;
  visits: Visit[];
  items: LogItem[];
  recorder: VoiceRecorder;
  onBack: () => void;
  onAskFull: (p: Patient) => void;
  onCancelRequest: (p: Patient) => void;
  onEndAccess: (p: Patient) => void;
  onUpdate: (patient: Patient, changed: string[]) => void;
};

const UNSET = ["Not recorded", "—", ""];
const isUnset = (value: string | number) => UNSET.includes(String(value));
const clean = (value: string | number) => (isUnset(value) ? "" : String(value));
const withUnit = (value: string | number, unit: string) =>
  isUnset(value) ? "Not recorded" : `${value} ${unit}`;

type FieldKey = "age" | "sex" | "genotype" | "blood" | "allergy" | "nhia" | "kin" | "bp" | "temp" | "wt";
type EditForm = Record<FieldKey, string>;

const FIELD_NAMES: Record<FieldKey, string> = {
  age: "age",
  sex: "sex",
  genotype: "genotype",
  blood: "blood group",
  allergy: "allergies",
  nhia: "NHIA number",
  kin: "next of kin",
  bp: "blood pressure",
  temp: "temperature",
  wt: "weight",
};

const SEXES = ["Female", "Male"];

const toForm = (p: Patient): EditForm => ({
  age: p.age > 0 ? String(p.age) : "",
  sex: p.sex,
  genotype: p.genotype,
  blood: p.blood,
  allergy: clean(p.allergy),
  nhia: clean(p.nhia),
  kin: clean(p.kin),
  bp: clean(p.bp),
  temp: clean(p.temp),
  wt: clean(p.wt),
});

const Field = ({ id, label, children }: { id: string; label: string; children: ReactNode }) => (
  <div className={styles.field}>
    <label htmlFor={id}>{label}</label>
    {children}
  </div>
);

const PatientDetail = ({
  patient: p,
  grant,
  pending,
  now,
  notice,
  visits,
  items,
  recorder,
  onBack,
  onAskFull,
  onCancelRequest,
  onEndAccess,
  onUpdate,
}: Props) => {
  const [tab, setTab] = useState<Tab>("history");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<EditForm>(() => toForm(p));

  const setField = (key: FieldKey, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const startEdit = () => {
    setForm(toForm(p));
    setEditing(true);
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    const before = toForm(p);
    const changed = (Object.keys(form) as FieldKey[])
      .filter((key) => form[key].trim() !== before[key].trim())
      .map((key) => FIELD_NAMES[key]);
    if (changed.length > 0) {
      onUpdate(
        {
          ...p,
          age: Number(form.age) || 0,
          sex: form.sex,
          genotype: form.genotype,
          blood: form.blood,
          allergy: form.allergy.trim() || "Not recorded",
          nhia: form.nhia.trim() || "Not recorded",
          kin: form.kin.trim() || "Not recorded",
          bp: form.bp.trim() || "—",
          temp: form.temp.trim() || "—",
          wt: form.wt.trim() || "—",
        } as Patient,
        changed
      );
    }
    setEditing(false);
  };

  const name = first(p.name);
  const hiddenCount = p.visits.length - visits.length;
  const noAllergy = ["None known", "Not recorded"].includes(p.allergy);
  const team = careTeam(visits);
  const places = groupByPlace(visits);
  const left = daysLeft(grant, now);
  const counts: Partial<Record<Tab, number>> = { activity: items.length };

  return (
    <div className={styles.scroll}>
      <button type="button" className={styles.back} onClick={onBack}>
        <span className={styles.backIcon}>
          <ArrowGlyph size={14} />
        </span>
        Back to patients
      </button>

      {notice && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}

      <header className={styles.header}>
        <Avatar src={patientPhoto(p)} name={p.name} size={72} />
        <div className={styles.headText}>
          <h2 className={styles.name}>{p.name}</h2>
          <p className={styles.meta}>
            {p.age > 0 ? `${p.age} years, ` : ""}
            {p.sex}. Folder {p.folderNo}
          </p>
          <dl className={styles.facts}>
            <div>
              <dt>Genotype</dt>
              <dd className={isUnset(p.genotype) ? styles.unset : undefined}>{p.genotype}</dd>
            </div>
            <div>
              <dt>Blood group</dt>
              <dd className={isUnset(p.blood) ? styles.unset : undefined}>{p.blood}</dd>
            </div>
          </dl>
        </div>
      </header>

      {!noAllergy && (
        <p className={styles.alert} role="note">
          <strong>Allergy</strong>
          {p.allergy}
        </p>
      )}

      {editing ? (
        <form className={styles.editForm} onSubmit={save} aria-label="Add or edit details">
          <h3 className={styles.panelTitle}>Add or edit details for {name}</h3>
          <div className={styles.editGrid}>
            <Field id="ed-age" label="Age">
              <input
                id="ed-age"
                className={styles.input}
                type="number"
                min={0}
                max={120}
                value={form.age}
                onChange={(e) => setField("age", e.target.value)}
              />
            </Field>
            <Field id="ed-sex" label="Sex">
              <select
                id="ed-sex"
                className={styles.input}
                value={form.sex}
                onChange={(e) => setField("sex", e.target.value)}
              >
                {(SEXES.includes(form.sex) ? SEXES : [...SEXES, form.sex]).map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </Field>
            <Field id="ed-geno" label="Genotype">
              <select
                id="ed-geno"
                className={styles.input}
                value={form.genotype}
                onChange={(e) => setField("genotype", e.target.value)}
              >
                {GENOTYPES.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </Field>
            <Field id="ed-blood" label="Blood group">
              <select
                id="ed-blood"
                className={styles.input}
                value={form.blood}
                onChange={(e) => setField("blood", e.target.value)}
              >
                {BLOODS.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </Field>
            <Field id="ed-allergy" label="Allergies">
              <input
                id="ed-allergy"
                className={styles.input}
                placeholder="e.g. Penicillin"
                value={form.allergy}
                onChange={(e) => setField("allergy", e.target.value)}
              />
            </Field>
            <Field id="ed-nhia" label="NHIA number">
              <input
                id="ed-nhia"
                className={styles.input}
                value={form.nhia}
                onChange={(e) => setField("nhia", e.target.value)}
              />
            </Field>
            <Field id="ed-kin" label="Next of kin">
              <input
                id="ed-kin"
                className={styles.input}
                value={form.kin}
                onChange={(e) => setField("kin", e.target.value)}
              />
            </Field>
            <Field id="ed-bp" label="Blood pressure (mmHg)">
              <input
                id="ed-bp"
                className={styles.input}
                placeholder="e.g. 120/80"
                value={form.bp}
                onChange={(e) => setField("bp", e.target.value)}
              />
            </Field>
            <Field id="ed-temp" label="Temperature (°C)">
              <input
                id="ed-temp"
                className={styles.input}
                placeholder="e.g. 36.8"
                value={form.temp}
                onChange={(e) => setField("temp", e.target.value)}
              />
            </Field>
            <Field id="ed-wt" label="Weight (kg)">
              <input
                id="ed-wt"
                className={styles.input}
                placeholder="e.g. 68"
                value={form.wt}
                onChange={(e) => setField("wt", e.target.value)}
              />
            </Field>
          </div>
          <p className={styles.editNote}>
            Changes are saved to the folder and listed in its activity log.
          </p>
          <div className={styles.formActions}>
            <button type="submit" className={styles.primaryBtn}>
              Save details
            </button>
            <button type="button" className={styles.quietBtn} onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className={styles.detailsRow}>
          <details className={styles.more}>
            <summary>More details</summary>
            <dl className={styles.detailGrid}>
              <div>
                <dt>NHIA number</dt>
                <dd className={isUnset(p.nhia) ? styles.unset : undefined}>{p.nhia}</dd>
              </div>
              <div>
                <dt>Next of kin</dt>
                <dd className={isUnset(p.kin) ? styles.unset : undefined}>{p.kin}</dd>
              </div>
              <div>
                <dt>Blood pressure</dt>
                <dd className={isUnset(p.bp) ? styles.unset : undefined}>{withUnit(p.bp, "mmHg")}</dd>
              </div>
              <div>
                <dt>Temperature</dt>
                <dd className={isUnset(p.temp) ? styles.unset : undefined}>{withUnit(p.temp, "°C")}</dd>
              </div>
              <div>
                <dt>Weight</dt>
                <dd className={isUnset(p.wt) ? styles.unset : undefined}>{withUnit(p.wt, "kg")}</dd>
              </div>
            </dl>
          </details>
          <button type="button" className={styles.outlineBtn} onClick={startEdit}>
            Add or edit details
          </button>
        </div>
      )}

      {team.length > 0 && (
        <section className={styles.team} aria-labelledby="team-title">
          <h3 id="team-title" className={styles.teamTitle}>
            Who has treated {name}
          </h3>
          <ul className={styles.teamList}>
            {team.map((m) => (
              <li key={`${m.by}|${m.where}`} className={styles.member}>
                <Avatar src={photoOf(m.by)} name={m.by} size={34} />
                <span>
                  <strong>{m.by}</strong>
                  <small>
                    {m.where}, {plural(m.count, "visit", "visits")}
                  </small>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className={styles.folder}>
        <div className={styles.tabs} role="tablist" aria-label="Patient folder">
          {TABS.map((t) => (
            <button
              key={t.key}
              id={`tab-${t.key}`}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              aria-controls={`panel-${t.key}`}
              className={`${styles.tab} ${tab === t.key ? styles.tabOn : ""}`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
              {counts[t.key] ? <span className={styles.count}>{counts[t.key]}</span> : null}
            </button>
          ))}
        </div>

        <div
          className={styles.panel}
          role="tabpanel"
          id={`panel-${tab}`}
          aria-labelledby={`tab-${tab}`}
        >
          {tab === "history" && (
            <>
              {places.map((g) => (
                <section key={g.where} className={styles.place}>
                  <h3 className={styles.placeName}>{g.where}</h3>
                  <p className={styles.placeSub}>{plural(g.visits.length, "visit", "visits")} shared</p>
                  <ol className={styles.timeline}>
                    {g.visits.map((v) => {
                      const provider = PROVIDERS.find((x) => x.id === v.source);
                      const tag =
                        v.source === "me"
                          ? "Your note"
                          : v.source === "team"
                            ? "Clinic team"
                            : `Shared by ${provider?.place ?? v.where}`;
                      return (
                        <li key={v.id} className={styles.visit}>
                          <Avatar src={photoOf(v.by)} name={v.by} size={36} />
                          <div className={styles.visitBody}>
                            <p className={styles.visitHead}>
                              <strong>{v.by}</strong>
                              <time>{v.label}</time>
                            </p>
                            <span className={styles.tagChip}>{tag}</span>
                            <dl className={styles.note}>
                              <div>
                                <dt>Complaint</dt>
                                <dd>{v.co}</dd>
                              </div>
                              <div>
                                <dt>Diagnosis</dt>
                                <dd>{v.dx}</dd>
                              </div>
                              <div>
                                <dt>Treatment</dt>
                                <dd>{v.rx}</dd>
                              </div>
                            </dl>
                            <p className={styles.approved}>
                              <Check size={11} />
                              Approved by {v.by}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              ))}

              {visits.length === 0 && hiddenCount === 0 && (
                <p className={styles.empty}>
                  No visits yet. Consultation notes for {name} will appear here.
                </p>
              )}

              {hiddenCount > 0 && (
                <div className={styles.sealed}>
                  <LockGlyph size={18} />
                  <div>
                    <strong>
                      {hiddenCount} earlier {hiddenCount === 1 ? "visit is" : "visits are"} not shared
                    </strong>
                    <span>{name} shared only the latest consultation.</span>
                  </div>
                  {pending ? (
                    <span className={styles.waitingTag}>Waiting for approval</span>
                  ) : (
                    <button type="button" className={styles.outlineBtn} onClick={() => onAskFull(p)}>
                      Ask for full folder
                    </button>
                  )}
                </div>
              )}
            </>
          )}

          {tab === "access" && (
            <div className={styles.access}>
              <p className={styles.accessLine}>
                <span className={`${styles.status} ${styles.statusOpen}`}>
                  <UnlockGlyph size={13} />
                  Unlocked
                </span>
                <strong>{grant.scope === "full" ? "Full folder" : "This visit only"}</strong>
              </p>
              <p className={styles.accessNote}>
                {isNew(p)
                  ? "You created this folder, so you have full access."
                  : grant.scope === "full" && left !== null
                    ? `${name} approved this. It ends in ${plural(left, "day", "days")}.`
                    : `${name} approved this. It covers the latest consultation only.`}
              </p>

              {pending && (
                <p className={styles.pendingBox}>
                  <ClockGlyph size={16} />
                  <span>
                    Waiting for {name} to approve{" "}
                    {pending.scope === "full" ? "the full folder" : "this visit"}.
                  </span>
                  <button type="button" className={styles.quietBtn} onClick={() => onCancelRequest(p)}>
                    Cancel request
                  </button>
                </p>
              )}

              <div className={styles.accessActions}>
                {grant.scope === "visit" && !pending && (
                  <button type="button" className={styles.outlineBtn} onClick={() => onAskFull(p)}>
                    Ask for full folder
                  </button>
                )}
                {!isNew(p) && (
                  <button type="button" className={styles.quietBtn} onClick={() => onEndAccess(p)}>
                    End access
                  </button>
                )}
              </div>
            </div>
          )}

          {tab === "activity" && (
            <div>
              <h3 className={styles.panelTitle}>Who has opened this folder</h3>
              <ul className={styles.log} aria-live="polite">
                {items.map((l) => (
                  <li key={l.id} className={styles[`log_${l.kind}`]}>
                    <span className={styles.dot} />
                    <div>
                      <p>{l.text}</p>
                      <small>{timeAgo(l.at, now)}</small>
                    </div>
                  </li>
                ))}
                {items.length === 0 && <li className={styles.empty}>No activity yet.</li>}
              </ul>
            </div>
          )}

          {tab === "voice" && <VoiceNotes patient={p} recorder={recorder} />}
        </div>
      </div>
    </div>
  );
};

export default PatientDetail;