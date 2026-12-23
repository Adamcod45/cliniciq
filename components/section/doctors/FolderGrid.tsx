import Avatar from "../avatar/Avatar";
import { ME, patientPhoto, photoOf } from "../../../data/doctorsdata";
import type { Patient } from "../../../data/doctorsdata";
import { ArrowGlyph, ClockGlyph, LockGlyph, SearchGlyph, UnlockGlyph } from "./Glyphs";
import { FILTERS } from "./constants";
import { daysLeft, plural, visibleVisits } from "./utils";
import type { AccessGrant, Filter } from "./types";
import styles from "./FolderGrid.module.css";

type FolderCardProps = {
  patient: Patient;
  grant?: AccessGrant;
  waiting: boolean;
  now: number;
  onClick: (p: Patient) => void;
};

const FolderCard = ({ patient: p, grant, waiting, now, onClick }: FolderCardProps) => {
  const unlocked = Boolean(grant);
  const pendingOnly = waiting && !unlocked;
  const left = grant ? daysLeft(grant, now) : null;

  return (
    <button
      type="button"
      className={`${styles.folder} ${unlocked ? styles.folderOpen : ""} ${
        pendingOnly ? styles.folderWait : ""
      }`}
      onClick={() => onClick(p)}
    >
      <span className={styles.folderTop}>
        <Avatar src={patientPhoto(p)} name={p.name} size={52} />
        <span className={styles.folderName}>
          <strong>{p.name}</strong>
          <small>{p.folderNo}</small>
        </span>
        <span
          className={`${styles.status} ${unlocked ? styles.statusOpen : ""} ${
            pendingOnly ? styles.statusWait : ""
          }`}
        >
          {unlocked ? (
            <UnlockGlyph size={13} />
          ) : pendingOnly ? (
            <ClockGlyph size={13} />
          ) : (
            <LockGlyph size={13} />
          )}
          {unlocked ? "Unlocked" : pendingOnly ? "Waiting" : "Locked"}
        </span>
      </span>

      {grant ? (
        <span className={styles.peek}>
          <small>
            {grant.scope === "full" ? "Full folder" : "This visit only"}
            {left !== null ? `, ${plural(left, "day", "days")} left` : ""}
          </small>
          <strong>
            {visibleVisits(p, grant.scope).length} of {p.visits.length} visits shared
          </strong>
        </span>
      ) : (
        <span className={styles.hidden} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      )}

      <span className={styles.cta}>
        {unlocked
          ? "Open folder"
          : pendingOnly
            ? "Waiting for approval. Click to cancel"
            : "Click to gain access"}
        <ArrowGlyph size={14} />
      </span>
    </button>
  );
};

type Props = {
  folders: Patient[];
  total: number;
  access: Record<string, AccessGrant>;
  pending: Record<string, unknown>;
  now: number;
  unlockedCount: number;
  query: string;
  onQuery: (value: string) => void;
  filter: Filter;
  onFilter: (filter: Filter) => void;
  notice: string;
  onFolder: (p: Patient) => void;
  onNew: () => void;
};

const FolderGrid = ({
  folders,
  total,
  access,
  pending,
  now,
  unlockedCount,
  query,
  onQuery,
  filter,
  onFilter,
  notice,
  onFolder,
  onNew,
}: Props) => {
  const waitingCount = Object.keys(pending).filter((id) => !access[id]).length;

  return (
    <div className={styles.scroll}>
      <div className={styles.head}>
        <div>
          <h3 className={styles.title}>Folders</h3>
          <p className={styles.sub}>
            Every folder belongs to the patient. Click one to ask for access, and the patient
            approves.
          </p>
        </div>
        <div className={styles.me}>
          <Avatar src={photoOf(ME)} name={ME} size={38} />
          <div>
            <strong>{ME}</strong>
            <span>Doctor view</span>
          </div>
        </div>
      </div>

      <div className={styles.toolbar}>
        <label className={styles.searchBar}>
          <SearchGlyph size={18} />
          <input
            type="search"
            value={query}
            placeholder="Search a patient name or folder number"
            aria-label="Search folders"
            onChange={(e) => onQuery(e.target.value)}
          />
        </label>
        <div className={styles.filters} role="group" aria-label="Filter folders">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              className={`${styles.filterBtn} ${filter === f.key ? styles.filterOn : ""}`}
              onClick={() => onFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button type="button" className={styles.newBtn} onClick={onNew}>
          + New folder
        </button>
      </div>

      <p className={styles.count}>
        {folders.length} of {total} folders · {unlockedCount} unlocked
        {waitingCount > 0 ? ` · ${waitingCount} waiting for approval` : ""}
      </p>

      {notice && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}

      <ul className={styles.grid}>
        {folders.map((p) => (
          <li key={p.id}>
            <FolderCard
              patient={p}
              grant={access[p.id]}
              waiting={Boolean(pending[p.id])}
              now={now}
              onClick={onFolder}
            />
          </li>
        ))}
      </ul>

      {folders.length === 0 && (
        <p className={styles.empty}>
          No folder matches. Try a name like &quot;Amaka&quot; or a number like &quot;SCC-0142&quot;.
        </p>
      )}
    </div>
  );
};

export default FolderGrid;