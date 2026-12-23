import { first } from "../../../data/doctorsdata";
import type { Patient } from "../../../data/doctorsdata";
import { Check, MicGlyph, TrashGlyph } from "./Glyphs";
import { PLACES } from "./constants";
import { clock, dateOf, timeOf } from "./utils";
import type { VoiceRecorder } from "./useVoiceRecorder";
import styles from "./Doctors.module.css";

type Props = {
  patient: Patient;
  recorder: VoiceRecorder;
};

const VoiceNotes = ({ patient: p, recorder }: Props) => {
  const {
    voices,
    draft,
    recording,
    seconds,
    sendFrom,
    setSendFrom,
    voiceError,
    startRecording,
    stopRecording,
    onUpload,
    discardDraft,
    sendVoice,
    deleteVoice,
  } = recorder;

  const notes = voices.filter((v) => v.patientId === p.id);
  const myDraft = draft && draft.patientId === p.id ? draft : null;

  return (
    <div className={styles.card}>
      <h4 className={styles.cardTitle}>Voice notes</h4>
      <p className={styles.cardNote}>
        Record or add an audio and send it to {first(p.name)}&apos;s phone.
      </p>

      {recording ? (
        <div className={styles.recRow}>
          <span className={styles.bars} aria-hidden="true">
            {Array.from({ length: 14 }, (_, i) => (
              <i key={i} />
            ))}
          </span>
          <span className={styles.timer}>{clock(seconds)}</span>
          <button type="button" className={styles.stopBtn} onClick={stopRecording}>
            Stop
          </button>
        </div>
      ) : myDraft ? (
        <div className={styles.draft}>
          <audio controls preload="metadata" src={myDraft.url} />
          <p className={styles.draftMeta}>Length {clock(myDraft.seconds)}</p>
          <label className={styles.fieldLabel} htmlFor="sendFrom">
            Sending from
          </label>
          <select
            id="sendFrom"
            className={styles.select}
            value={sendFrom}
            onChange={(e) => setSendFrom(e.target.value)}
          >
            {PLACES.map((place) => (
              <option key={place} value={place}>
                {place}
              </option>
            ))}
          </select>
          <div className={styles.draftActions}>
            <button type="button" className={styles.primaryBtn} onClick={sendVoice}>
              Send to {first(p.name)}
            </button>
            <button type="button" className={styles.secondaryBtn} onClick={discardDraft}>
              Discard
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.recActions}>
          <button type="button" className={styles.recBtn} onClick={startRecording}>
            <MicGlyph size={16} />
            Record
          </button>
          <label className={styles.uploadBtn}>
            Add audio file
            <input type="file" accept="audio/*" hidden onChange={onUpload} />
          </label>
        </div>
      )}

      {voiceError && (
        <p className={styles.voiceError} role="alert">
          {voiceError}
        </p>
      )}

      <ul className={styles.voices}>
        {notes.map((n) => (
          <li key={n.id} className={styles.voice}>
            <audio controls preload="metadata" src={n.url} />
            <dl className={styles.voiceMeta}>
              <div>
                <dt>When</dt>
                <dd>
                  {dateOf(n.sentAt)} · {timeOf(n.sentAt)}
                </dd>
              </div>
              <div>
                <dt>Where</dt>
                <dd>{n.where}</dd>
              </div>
              <div>
                <dt>Length</dt>
                <dd>{clock(n.seconds)}</dd>
              </div>
            </dl>
            <div className={styles.voiceFooter}>
              <span className={`${styles.vStatus} ${n.status === "delivered" ? styles.vDone : ""}`}>
                {n.status === "delivered" ? (
                  <>
                    <Check size={10} />
                    Delivered to {first(p.name)}&apos;s phone
                  </>
                ) : (
                  "Sending…"
                )}
              </span>
              <button
                type="button"
                className={styles.deleteBtn}
                aria-label={`Delete voice note from ${timeOf(n.sentAt)}`}
                onClick={() => deleteVoice(n)}
              >
                <TrashGlyph size={13} />
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
      {notes.length === 0 && !recording && !myDraft && (
        <p className={styles.logEmpty}>No voice notes sent yet.</p>
      )}
    </div>
  );
};

export default VoiceNotes;