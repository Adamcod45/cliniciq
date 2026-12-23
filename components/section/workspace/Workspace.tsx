"use client";

import { useEffect, useRef, useState } from "react";
import { ListenIcon, WriteIcon, RememberIcon } from "../Icons/Icon";
import styles from "./Workspace.module.css";

const WORKSPACE_BG = "/workspace-bg.jpg";

const PHOTOS: Record<string, string> = {
  "Amaka O.": "/profiles/amaka-o.jpg",
  "Musa I.": "/profiles/musa-1.jpg",
  "Ngozi E.": "/profiles/nzogi-e.jpg",
  "Folasade A.": "/profiles/folasade-a.jpg",
  "Ibrahim S.": "/profiles/ibrahim-s.jpg",
  "Chiamaka N.": "/profiles/chiamaka-n.jpg",
  "Emeka U.": "/profiles/emeka-u.jpg",
  "Bisi L.": "/profiles/bisi-l.jpg",
  "Yusuf M.": "/profiles/yusuf-m.jpg",
  "Grace A.": "/profiles/grace-a.jpg",
  "Tunde K.": "/profiles/tunde-k.jpg",
  "Halima D.": "/profiles/halima-d.jpg",
  "Dr. Ife Adebayo": "/profiles/ife-adebayo.jpg",
  "Dr. Tunde Adeyemi": "/profiles/tunde-adeyemi.jpg",
  "Nurse Ada Nwosu": "/profiles/ada-nwosu.jpg",
  "Nurse Kemi Lawal": "/profiles/kemi-lawal.jpg",
  "Dr. Amina Bello": "/profiles/amina-bello.jpg",
  "Dr. Chidi Okafor": "/profiles/chidi-okafor.jpg",
  "Yaba Community Health Centre": "/profiles/yaba-community-health-centre.jpg",
  "Dr. Hauwa Garba": "/profiles/hauwa-garba.jpg",
  "Dr. Segun Lawal": "/profiles/segun-lawal.jpg",
  "Dr. Ngozi Ibe": "/profiles/ngozi-ibe.jpg",
  "Ikoyi Women's Clinic": "/profiles/ikoyi-womens-clinic.jpg",
  "Kano Central Clinic": "/profiles/kano-central-clinic.jpg",
};

type LangKey = "en" | "pcm" | "yo" | "ha" | "ig";
type SpaceKey = "private" | "clinic";
type ViewKey = "patient" | "doctor";

type Provider = {
  id: string;
  name: string;
  kind: "Doctor" | "Clinic";
  field: string;
  place: string;
  area: string;
};

type Visit = {
  id: string;
  date: string;
  label: string;
  source: string;
  by: string;
  where: string;
  co: string;
  dx: string;
  rx: string;
};

type Patient = {
  id: string;
  name: string;
  sex: string;
  age: number;
  folderNo: string;
  genotype: string;
  blood: string;
  allergy: string;
  nhia: string;
  kin: string;
  bp: string;
  temp: string;
  wt: string;
  spaces: SpaceKey[];
  visits: Visit[];
  photo?: string;
};

type LogItem = {
  id: number;
  patientId: string;
  text: string;
  kind: "view" | "grant" | "deny" | "revoke";
};

type Person = {
  key: string;
  name: string;
  sub: string;
  state: "mine" | "team" | "shared" | "locked";
  providerId?: string;
  square: boolean;
};

type Pending = { providerId: string; patientId: string };

const LANGS: { key: LangKey; label: string }[] = [
  { key: "en", label: "English" },
  { key: "pcm", label: "Pidgin" },
  { key: "yo", label: "Yorùbá" },
  { key: "ha", label: "Hausa" },
  { key: "ig", label: "Igbo" },
];

const SMS: Record<LangKey, (who: string) => string> = {
  en: (who) => `${who} wants to see your CliniQ folder. Reply 1 to allow or 2 to refuse.`,
  pcm: (who) => `${who} wan see your CliniQ folder. Reply 1 if you gree, or 2 if you no gree.`,
  yo: (who) => `${who} fẹ́ wo fáìlì CliniQ rẹ. Dáhùn 1 láti gbà tàbí 2 láti kọ̀.`,
  ha: (who) => `${who} yana son ganin fayil ɗin CliniQ naka. Aika 1 don ba da izini, ko 2 don ƙi.`,
  ig: (who) => `${who} chọrọ ịhụ faịlụ CliniQ gị. Zaghachi 1 ka ikwere, ma ọ bụ 2 ka ịjụ.`,
};

const SPACES: Record<SpaceKey, { name: string; tag: string; note: string }> = {
  private: {
    name: "My practice",
    tag: "Private",
    note: "Only you can see these folders.",
  },
  clinic: {
    name: "Surulere Care Clinic",
    tag: "Team of 3",
    note: "Shared with Dr. Tunde Adeyemi and Nurse Ada Nwosu.",
  },
};

const VIEWS: Record<ViewKey, string> = {
  patient: "Patient view",
  doctor: "Doctor view",
};

const STEPS = [
  { label: "Pick a folder", hint: "See all folders" },
  { label: "Find a doctor or clinic", hint: "Search the directory" },
  { label: "Patient approves by SMS", hint: "Send a consent text" },
  { label: "Records connect", hint: "Share the records" },
];

const TAGS: Record<Person["state"], string> = {
  mine: "You",
  team: "Your team",
  shared: "Connected",
  locked: "Locked",
};

const PROVIDERS: Provider[] = [
  { id: "bello", name: "Dr. Amina Bello", kind: "Doctor", field: "General practice", place: "Lekki Family Clinic", area: "Lekki, Lagos" },
  { id: "okafor", name: "Dr. Chidi Okafor", kind: "Doctor", field: "Paediatrics", place: "Ikeja Medical Centre", area: "Ikeja, Lagos" },
  { id: "yaba", name: "Yaba Community Health Centre", kind: "Clinic", field: "Primary care", place: "Yaba Community Health Centre", area: "Yaba, Lagos" },
  { id: "garba", name: "Dr. Hauwa Garba", kind: "Doctor", field: "Family medicine", place: "Garki Hospital", area: "Garki, Abuja" },
  { id: "lawal", name: "Dr. Segun Lawal", kind: "Doctor", field: "Cardiology", place: "Victoria Heart Centre", area: "Victoria Island, Lagos" },
  { id: "ibe", name: "Dr. Ngozi Ibe", kind: "Doctor", field: "Dermatology", place: "Enugu Skin Clinic", area: "Independence Layout, Enugu" },
  { id: "ikoyi", name: "Ikoyi Women's Clinic", kind: "Clinic", field: "Women's health", place: "Ikoyi Women's Clinic", area: "Ikoyi, Lagos" },
  { id: "kano", name: "Kano Central Clinic", kind: "Clinic", field: "Primary care", place: "Kano Central Clinic", area: "Nassarawa, Kano" },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const labelOf = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`;
};

const visit = (
  id: string,
  date: string,
  source: string,
  by: string,
  where: string,
  co: string,
  dx: string,
  rx: string
): Visit => ({ id, date, label: labelOf(date), source, by, where, co, dx, rx });

const ME = "Dr. Ife Adebayo";
const ME_AT = "My practice, Surulere";
const TEAM_AT = "Surulere Care Clinic";
const BOTH: SpaceKey[] = ["private", "clinic"];
const CLINIC_ONLY: SpaceKey[] = ["clinic"];

const PATIENTS: Patient[] = [
  {
    id: "amaka", name: "Amaka O.", sex: "F", age: 34, folderNo: "SCC-0142", genotype: "AA", blood: "O+",
    allergy: "Penicillin", nhia: "NHIA-204-7781", kin: "Chinedu O. · 0803 000 0142",
    bp: "118/76", temp: "38.4", wt: "64", spaces: BOTH,
    visits: [
      visit("a1", "2026-10-02", "me", ME, ME_AT, "Fever, chills, headache", "Suspected malaria", "Artemether-lumefantrine, 3 days. Malaria test advised."),
      visit("a2", "2026-08-14", "yaba", "Nurse Kemi Lawal", "Yaba Community Health Centre", "Persistent headache", "Tension headache", "Rest, fluids, paracetamol."),
      visit("a3", "2026-03-20", "bello", "Dr. Amina Bello", "Lekki Family Clinic", "Annual check-up", "No findings", "Lifestyle advice."),
    ],
  },
  {
    id: "musa", name: "Musa I.", sex: "M", age: 58, folderNo: "SCC-0097", genotype: "AA", blood: "B+",
    allergy: "None known", nhia: "NHIA-118-4402", kin: "Aisha I. · 0805 000 0097",
    bp: "168/102", temp: "36.7", wt: "82", spaces: BOTH,
    visits: [
      visit("m1", "2026-09-30", "me", ME, ME_AT, "Headache, dizziness", "Uncontrolled hypertension", "Amlodipine restarted. Review in 2 weeks."),
      visit("m2", "2026-06-12", "bello", "Dr. Amina Bello", "Lekki Family Clinic", "Routine BP check", "Hypertension", "Amlodipine started."),
    ],
  },
  {
    id: "ngozi", name: "Ngozi E.", sex: "F", age: 41, folderNo: "SCC-0188", genotype: "AS", blood: "A+",
    allergy: "Sulfa drugs", nhia: "NHIA-309-1255", kin: "Emeka E. · 0809 000 0188",
    bp: "122/80", temp: "37.2", wt: "70", spaces: BOTH,
    visits: [
      visit("n1", "2026-10-01", "me", ME, ME_AT, "Cough, 3 weeks", "Chest infection", "Amoxicillin, 5 days."),
      visit("n2", "2026-09-03", "yaba", "Nurse Kemi Lawal", "Yaba Community Health Centre", "Cough", "Upper respiratory infection", "Steam inhalation. Review if not better."),
    ],
  },
  {
    id: "chiamaka", name: "Chiamaka N.", sex: "F", age: 26, folderNo: "SCC-0156", genotype: "AA", blood: "O+",
    allergy: "None known", nhia: "NHIA-402-6613", kin: "Obinna N. · 0806 000 0156",
    bp: "114/72", temp: "36.8", wt: "61", spaces: BOTH,
    visits: [
      visit("c1", "2026-09-28", "me", ME, ME_AT, "Lower abdominal pain, burning urine", "Urinary tract infection", "Nitrofurantoin, 5 days. Plenty of fluids."),
      visit("c2", "2026-07-10", "yaba", "Nurse Kemi Lawal", "Yaba Community Health Centre", "Sore throat", "Tonsillitis", "Warm saline gargles. Paracetamol."),
    ],
  },
  {
    id: "emeka", name: "Emeka U.", sex: "M", age: 47, folderNo: "SCC-0121", genotype: "AS", blood: "B-",
    allergy: "None known", nhia: "NHIA-377-2048", kin: "Ngozi U. · 0803 000 0121",
    bp: "142/90", temp: "36.9", wt: "91", spaces: BOTH,
    visits: [
      visit("e1", "2026-09-25", "me", ME, ME_AT, "Tiredness, frequent urination", "Raised blood sugar, query diabetes", "Diet advice. Fasting sugar and HbA1c ordered."),
      visit("e2", "2026-02-11", "garba", "Dr. Hauwa Garba", "Garki Hospital", "Annual medical", "Overweight", "Exercise and diet advice."),
    ],
  },
  {
    id: "bisi", name: "Bisi L.", sex: "F", age: 63, folderNo: "SCC-0089", genotype: "AA", blood: "A+",
    allergy: "Aspirin", nhia: "NHIA-190-5521", kin: "Tunde L. · 0805 000 0089",
    bp: "150/94", temp: "36.5", wt: "74", spaces: BOTH,
    visits: [
      visit("b1", "2026-09-22", "me", ME, ME_AT, "Knee pain, 2 months", "Osteoarthritis", "Paracetamol. Physiotherapy referral."),
      visit("b2", "2026-05-04", "bello", "Dr. Amina Bello", "Lekki Family Clinic", "Routine BP check", "Hypertension", "Amlodipine started."),
    ],
  },
  {
    id: "tunde", name: "Tunde K.", sex: "M", age: 52, folderNo: "SCC-0075", genotype: "AA", blood: "O+",
    allergy: "None known", nhia: "NHIA-288-9904", kin: "Remi K. · 0807 000 0075",
    bp: "132/84", temp: "36.6", wt: "88", spaces: BOTH,
    visits: [
      visit("t1", "2026-09-18", "me", ME, ME_AT, "Back pain, 2 weeks", "Muscle strain", "Rest, paracetamol, gentle stretching."),
      visit("t2", "2026-06-07", "yaba", "Nurse Kemi Lawal", "Yaba Community Health Centre", "Cough", "Common cold", "Fluids and rest."),
    ],
  },
  {
    id: "halima", name: "Halima D.", sex: "F", age: 31, folderNo: "SCC-0167", genotype: "AA", blood: "B+",
    allergy: "Penicillin", nhia: "NHIA-566-1840", kin: "Danjuma D. · 0804 000 0167",
    bp: "108/68", temp: "37.4", wt: "55", spaces: BOTH,
    visits: [
      visit("h1", "2026-10-01", "me", ME, ME_AT, "Antenatal visit, 28 weeks", "Pregnancy progressing normally", "Folic acid and iron continued. Next visit in 4 weeks."),
      visit("h2", "2026-07-03", "garba", "Dr. Hauwa Garba", "Garki Hospital", "Antenatal booking", "Uncomplicated pregnancy", "Routine bloods ordered."),
    ],
  },
  {
    id: "folasade", name: "Folasade A.", sex: "F", age: 29, folderNo: "SCC-0203", genotype: "AA", blood: "O-",
    allergy: "None known", nhia: "NHIA-512-0930", kin: "Tolu A. · 0802 000 0203",
    bp: "110/70", temp: "36.6", wt: "58", spaces: CLINIC_ONLY,
    visits: [
      visit("f1", "2026-09-29", "team", "Dr. Tunde Adeyemi", TEAM_AT, "Antenatal booking, 12 weeks", "Uncomplicated pregnancy", "Folic acid, iron. Scan booked."),
      visit("f2", "2026-09-08", "team", "Nurse Ada Nwosu", TEAM_AT, "Missed period", "Pregnancy test positive", "Booked for antenatal care."),
    ],
  },
  {
    id: "ibrahim", name: "Ibrahim S.", sex: "M", age: 7, folderNo: "SCC-0211", genotype: "AA", blood: "O+",
    allergy: "None known", nhia: "NHIA-621-7714", kin: "Hauwa S. · 0807 000 0211",
    bp: "96/60", temp: "37.8", wt: "21", spaces: CLINIC_ONLY,
    visits: [
      visit("i1", "2026-10-03", "team", "Nurse Ada Nwosu", TEAM_AT, "Cough and runny nose", "Common cold", "Fluids and rest. Review if fever persists."),
      visit("i2", "2026-05-19", "okafor", "Dr. Chidi Okafor", "Ikeja Medical Centre", "Routine immunisation", "Immunisation up to date", "Measles booster given."),
    ],
  },
  {
    id: "yusuf", name: "Yusuf M.", sex: "M", age: 12, folderNo: "SCC-0233", genotype: "AA", blood: "O+",
    allergy: "None known", nhia: "NHIA-701-8812", kin: "Maryam M. · 0809 000 0233",
    bp: "104/66", temp: "37.0", wt: "38", spaces: CLINIC_ONLY,
    visits: [
      visit("y1", "2026-10-02", "team", "Nurse Ada Nwosu", TEAM_AT, "Scraped knee after a fall", "Minor wound", "Wound cleaned and dressed. Tetanus status checked."),
      visit("y2", "2026-03-03", "okafor", "Dr. Chidi Okafor", "Ikeja Medical Centre", "Routine check", "Healthy child", "Growth chart updated."),
    ],
  },
  {
    id: "grace", name: "Grace A.", sex: "F", age: 38, folderNo: "SCC-0198", genotype: "AS", blood: "O+",
    allergy: "Sulfa drugs", nhia: "NHIA-455-3071", kin: "Seun A. · 0802 000 0198",
    bp: "126/82", temp: "36.7", wt: "69", spaces: CLINIC_ONLY,
    visits: [
      visit("g1", "2026-09-30", "team", "Dr. Tunde Adeyemi", TEAM_AT, "Heavy periods, 3 months", "Suspected fibroids", "Pelvic scan ordered. Iron tablets."),
      visit("g2", "2026-08-12", "team", "Nurse Ada Nwosu", TEAM_AT, "Weakness", "Mild anaemia", "Iron tablets and diet advice."),
    ],
  },
];

const EMPTY_PROVIDER_NOTE = "Create a folder to connect it to other doctors and clinics.";

const first = (name: string) => name.split(" ")[0];
const keyOf = (patientId: string, providerId: string) => `${patientId}:${providerId}`;
const photoOf = (name: string) => PHOTOS[name] ?? "";
const patientPhoto = (p: Patient) => p.photo ?? photoOf(p.name);

const Avatar = ({
  src,
  name,
  size = 36,
  square = false,
}: {
  src?: string;
  name: string;
  size?: number;
  square?: boolean;
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const showImage = Boolean(src) && !failed;

  return (
    <span
      className={`${styles.pic} ${square ? styles.picSquare : ""}`}
      style={{ width: size, height: size }}
      title={name}
    >
      {showImage ? (
        <img src={src} alt={name} onError={() => setFailed(true)} />
      ) : (
        <svg
          width={Math.round(size * 0.56)}
          height={Math.round(size * 0.56)}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="8.5" r="3.6" />
          <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
        </svg>
      )}
    </span>
  );
};

const Check = ({ size = 12 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path
      d="M2.5 7.5l3 3 6-7"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Glyph = ({ children, size = 16 }: { children: React.ReactNode; size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const LockGlyph = ({ size }: { size?: number }) => (
  <Glyph size={size}>
    <rect x="5" y="11" width="14" height="9" rx="2.5" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </Glyph>
);

const TeamGlyph = ({ size }: { size?: number }) => (
  <Glyph size={size}>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3 19a6 6 0 0 1 12 0" />
    <circle cx="17" cy="9" r="2.5" />
    <path d="M16 14.2A5 5 0 0 1 21 19" />
  </Glyph>
);

const SearchGlyph = ({ size }: { size?: number }) => (
  <Glyph size={size}>
    <circle cx="11" cy="11" r="6" />
    <path d="m20 20-4.2-4.2" />
  </Glyph>
);

const EyeGlyph = ({ size }: { size?: number }) => (
  <Glyph size={size}>
    <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
    <circle cx="12" cy="12" r="2.8" />
  </Glyph>
);

const PersonGlyph = ({ size }: { size?: number }) => (
  <Glyph size={size}>
    <circle cx="12" cy="8" r="3.6" />
    <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
  </Glyph>
);

const CrossGlyph = ({ size }: { size?: number }) => (
  <Glyph size={size}>
    <rect x="9" y="3" width="6" height="18" rx="2" />
    <rect x="3" y="9" width="18" height="6" rx="2" />
  </Glyph>
);

const Workspace = ({ bgSrc = WORKSPACE_BG }: { bgSrc?: string }) => {
  const [bgFailed, setBgFailed] = useState(false);
  const [view, setView] = useState<ViewKey>("patient");
  const [space, setSpace] = useState<SpaceKey>("private");
  const [openId, setOpenId] = useState<string | null>(null);
  const [targetId, setTargetId] = useState("amaka");
  const [folderQuery, setFolderQuery] = useState("");
  const [doctorQuery, setDoctorQuery] = useState("");
  const [kind, setKind] = useState<"All" | "Doctor" | "Clinic">("All");
  const [lang, setLang] = useState<LangKey>("en");
  const [pending, setPending] = useState<Pending | null>(null);
  const [granted, setGranted] = useState<string[]>([]);
  const [log, setLog] = useState<LogItem[]>([]);
  const [patients, setPatients] = useState<Patient[]>(PATIENTS);
  const [adding, setAdding] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftAge, setDraftAge] = useState("");
  const [draftSex, setDraftSex] = useState("F");
  const [draftPhoto, setDraftPhoto] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [focusKey, setFocusKey] = useState<"folders" | "doctors" | null>(null);

  const counter = useRef(1);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const folderSearchRef = useRef<HTMLInputElement>(null);
  const doctorSearchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const pendingTimers = timers.current;
    return () => pendingTimers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (!pending) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPending(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pending]);

  useEffect(() => {
    if (!focusKey) return;
    const el = focusKey === "folders" ? folderSearchRef.current : doctorSearchRef.current;
    el?.focus();
    setFocusKey(null);
  }, [focusKey, view, openId]);

  const addLog = (patientId: string, text: string, kindOf: LogItem["kind"]) => {
    const id = counter.current++;
    setLog((prev) => [{ id, patientId, text, kind: kindOf }, ...prev]);
  };

  const visiblePatients = patients.filter((p) => p.spaces.includes(space));
  const folderQ = folderQuery.trim().toLowerCase();
  const filtered = visiblePatients.filter(
    (p) => !folderQ || `${p.name} ${p.folderNo} ${p.nhia}`.toLowerCase().includes(folderQ)
  );
  const openPatient = visiblePatients.find((p) => p.id === openId) ?? null;
  const targetPatient = visiblePatients.find((p) => p.id === targetId) ?? visiblePatients[0] ?? null;
  const activePatient = openPatient ?? targetPatient;

  const pendingProvider = pending ? PROVIDERS.find((p) => p.id === pending.providerId) ?? null : null;
  const pendingPatient = pending ? patients.find((p) => p.id === pending.patientId) ?? null : null;

  const isGrantedFor = (patientId: string, providerId: string) =>
    granted.includes(keyOf(patientId, providerId));

  const canSee = (p: Patient, v: Visit) =>
    v.source === "me" ||
    (v.source === "team" && space === "clinic") ||
    isGrantedFor(p.id, v.source);

  const anyGranted = activePatient
    ? granted.some((k) => k.startsWith(`${activePatient.id}:`))
    : false;
  const step = pending ? 3 : anyGranted && openPatient ? 4 : view === "doctor" ? 2 : 1;

  const doctorQ = doctorQuery.trim().toLowerCase();
  const providerResults = PROVIDERS.filter(
    (p) =>
      (kind === "All" || p.kind === kind) &&
      (!doctorQ || `${p.name} ${p.kind} ${p.field} ${p.place} ${p.area}`.toLowerCase().includes(doctorQ))
  );

  const peopleFor = (p: Patient): Person[] => {
    const list: Person[] = [];
    p.visits.forEach((v) => {
      const prov = PROVIDERS.find((x) => x.id === v.source);
      if (canSee(p, v)) {
        if (!list.some((x) => x.key === `by:${v.by}`)) {
          list.push({
            key: `by:${v.by}`,
            name: v.by,
            sub: v.where,
            state: v.source === "me" ? "mine" : v.source === "team" ? "team" : "shared",
            providerId: prov?.id,
            square: false,
          });
        }
      } else if (prov && !list.some((x) => x.key === `lock:${prov.id}`)) {
        list.push({
          key: `lock:${prov.id}`,
          name: prov.name,
          sub: `${prov.place} · hidden visit`,
          state: "locked",
          providerId: prov.id,
          square: prov.kind === "Clinic",
        });
      }
    });
    PROVIDERS.forEach((prov) => {
      if (isGrantedFor(p.id, prov.id) && !list.some((x) => x.providerId === prov.id)) {
        list.push({
          key: `grant:${prov.id}`,
          name: prov.name,
          sub: "Can view this folder",
          state: "shared",
          providerId: prov.id,
          square: prov.kind === "Clinic",
        });
      }
    });
    return list;
  };

  const cliniciansFor = (p: Patient) =>
    Array.from(new Set(p.visits.filter((v) => canSee(p, v)).map((v) => v.by)));

  const defaultProviderFor = (p: Patient) => {
    const hidden = p.visits.find((v) => !canSee(p, v) && PROVIDERS.some((x) => x.id === v.source));
    if (hidden) return hidden.source;
    return PROVIDERS.find((x) => !isGrantedFor(p.id, x.id))?.id ?? null;
  };

  const openFolder = (id: string) => {
    setOpenId(id);
    setView("patient");
    setPending(null);
    if (!log.some((l) => l.patientId === id && l.kind === "view")) {
      addLog(id, `${ME} opened this folder`, "view");
    }
  };

  const closeFolder = () => {
    setOpenId(null);
    setPending(null);
  };

  const switchView = (next: ViewKey) => {
    if (next === "doctor" && openPatient) setTargetId(openPatient.id);
    setView(next);
    setPending(null);
    setFocusKey(next === "doctor" ? "doctors" : "folders");
  };

  const switchSpace = (next: SpaceKey) => {
    setSpace(next);
    setPending(null);
  };

  const requestAccess = (patientId: string, providerId: string) => {
    setPending({ patientId, providerId });
  };

  const grant = (patientId: string, providerId: string) => {
    const provider = PROVIDERS.find((p) => p.id === providerId);
    const patient = patients.find((p) => p.id === patientId);
    if (!provider || !patient) return;
    setGranted((prev) =>
      prev.includes(keyOf(patientId, providerId)) ? prev : [...prev, keyOf(patientId, providerId)]
    );
    addLog(
      patientId,
      `${provider.name} can now view this folder. Approved by ${first(patient.name)} by SMS`,
      "grant"
    );
    setPending(null);
    timers.current.push(
      setTimeout(() => addLog(patientId, `${provider.name} viewed this folder`, "view"), 1800)
    );
  };

  const allow = () => {
    if (!pending) return;
    const { patientId, providerId } = pending;
    grant(patientId, providerId);
    if (view === "doctor") openFolder(patientId);
  };

  const deny = () => {
    if (!pending || !pendingProvider || !pendingPatient) return;
    addLog(
      pending.patientId,
      `${first(pendingPatient.name)} refused access to ${pendingProvider.name}`,
      "deny"
    );
    setPending(null);
  };

  const revoke = (patientId: string, providerId: string) => {
    const provider = PROVIDERS.find((p) => p.id === providerId);
    if (!provider) return;
    setGranted((prev) => prev.filter((k) => k !== keyOf(patientId, providerId)));
    addLog(patientId, `Access removed for ${provider.name}`, "revoke");
  };

  const goStep = (n: number) => {
    if (n === 1) {
      setView("patient");
      setOpenId(null);
      setPending(null);
      setFocusKey("folders");
      return;
    }
    if (n === 2) {
      if (openPatient) setTargetId(openPatient.id);
      setView("doctor");
      setPending(null);
      setFocusKey("doctors");
      return;
    }
    const p = openPatient ?? targetPatient;
    if (!p) return;
    const providerId =
      pending && pending.patientId === p.id ? pending.providerId : defaultProviderFor(p);
    if (!providerId) {
      openFolder(p.id);
      return;
    }
    if (n === 3) {
      requestAccess(p.id, providerId);
      return;
    }
    if (!isGrantedFor(p.id, providerId)) grant(p.id, providerId);
    openFolder(p.id);
  };

  const cancelAdd = () => {
    setAdding(false);
    setDraftName("");
    setDraftAge("");
    setDraftSex("F");
    setDraftPhoto("");
  };

  const pickPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setDraftPhoto(URL.createObjectURL(file));
  };

  const createFolder = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = draftName.trim();
    if (!name) return;
    const number = counter.current++;
    const id = `new-${number}`;
    const created: Patient = {
      id,
      name,
      sex: draftSex,
      age: Number(draftAge) || 0,
      folderNo: `SCC-${String(300 + number).padStart(4, "0")}`,
      genotype: "Not recorded",
      blood: "Not recorded",
      allergy: "Not recorded",
      nhia: "Not recorded",
      kin: "Not recorded",
      bp: "—",
      temp: "—",
      wt: "—",
      spaces: [space],
      visits: [],
      photo: draftPhoto || undefined,
    };
    setPatients((prev) => [...prev, created]);
    addLog(id, `${ME} created this folder`, "view");
    setOpenId(id);
    setView("patient");
    setPending(null);
    cancelAdd();
  };

  const deletePatient = (id: string) => {
    setPatients((prev) => prev.filter((p) => p.id !== id));
    setGranted((prev) => prev.filter((k) => !k.startsWith(`${id}:`)));
    setLog((prev) => prev.filter((l) => l.patientId !== id));
    setConfirmId(null);
    setPending(null);
  };

  const addSampleVisit = () => {
    if (!openPatient) return;
    const patientId = openPatient.id;
    const newVisit = visit(
      `v-${counter.current++}`,
      "2026-10-05",
      "me",
      ME,
      space === "clinic" ? TEAM_AT : ME_AT,
      "Fever and headache, 2 days",
      "Suspected malaria",
      "Malaria test advised. Paracetamol for fever."
    );
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, visits: [newVisit, ...p.visits] } : p))
    );
    addLog(patientId, `${ME} added a consultation note`, "view");
  };

  const reset = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setPatients(PATIENTS);
    cancelAdd();
    setConfirmId(null);
    setView("patient");
    setSpace("private");
    setOpenId(null);
    setTargetId("amaka");
    setFolderQuery("");
    setDoctorQuery("");
    setKind("All");
    setLang("en");
    setPending(null);
    setGranted([]);
    setLog([]);
  };

  const renderFolderForm = () => (
    <form className={styles.addForm} onSubmit={createFolder}>
      <label className={styles.photoPick}>
        <Avatar src={draftPhoto} name="New patient" size={48} />
        <span>{draftPhoto ? "Change photo" : "Add photo"}</span>
        <input type="file" accept="image/*" onChange={pickPhoto} hidden />
      </label>
      <input
        autoFocus
        className={styles.addInput}
        value={draftName}
        placeholder="Patient name"
        aria-label="Patient name"
        onChange={(e) => setDraftName(e.target.value)}
      />
      <div className={styles.addRow}>
        <input
          className={styles.addInput}
          type="number"
          min={0}
          max={120}
          value={draftAge}
          placeholder="Age"
          aria-label="Age"
          onChange={(e) => setDraftAge(e.target.value)}
        />
        <div className={styles.sexToggle} role="group" aria-label="Sex">
          {["F", "M"].map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={draftSex === s}
              className={`${styles.sexBtn} ${draftSex === s ? styles.sexOn : ""}`}
              onClick={() => setDraftSex(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.addActions}>
        <button type="submit" className={styles.allow} disabled={!draftName.trim()}>
          Create folder
        </button>
        <button type="button" className={styles.refuse} onClick={cancelAdd}>
          Cancel
        </button>
      </div>
    </form>
  );

  const renderPeople = (p: Patient) => {
    const list = peopleFor(p);
    return (
      <div className={styles.card}>
        <h4 className={styles.cardTitle}>Doctors and clinics</h4>
        <p className={styles.cardNote}>
          Who has treated {first(p.name)}, and who can see this folder.
        </p>
        <ul className={styles.people}>
          {list.map((x) => (
            <li key={x.key} className={styles.person}>
              <Avatar src={photoOf(x.name)} name={x.name} size={40} square={x.square} />
              <div className={styles.personInfo}>
                <strong>{x.name}</strong>
                <span>{x.sub}</span>
              </div>
              <div className={styles.personSide}>
                <span className={`${styles.tag} ${styles[`tag_${x.state}`]}`}>{TAGS[x.state]}</span>
                {x.state === "locked" && x.providerId && (
                  <button
                    type="button"
                    className={styles.requestBtn}
                    disabled={pending?.providerId === x.providerId && pending.patientId === p.id}
                    onClick={() => requestAccess(p.id, x.providerId as string)}
                  >
                    Request access
                  </button>
                )}
                {x.state === "shared" && x.providerId && (
                  <button
                    type="button"
                    className={styles.revokeBtn}
                    onClick={() => revoke(p.id, x.providerId as string)}
                  >
                    Revoke
                  </button>
                )}
              </div>
            </li>
          ))}
          {list.length === 0 && (
            <li className={styles.empty}>No one yet. Doctors you connect will appear here.</li>
          )}
        </ul>
      </div>
    );
  };

  const renderLog = (p: Patient) => {
    const items = log.filter((l) => l.patientId === p.id);
    return (
      <div className={styles.card}>
        <h4 className={styles.cardTitle}>Who has seen this folder</h4>
        <ul className={styles.log} aria-live="polite">
          {items.map((l) => (
            <li key={l.id} className={styles[`log_${l.kind}`]}>
              <span className={styles.dot} />
              <div>
                <p>{l.text}</p>
                <small>Just now</small>
              </div>
            </li>
          ))}
          {items.length === 0 && <li className={styles.empty}>No activity yet.</li>}
        </ul>
      </div>
    );
  };

  const renderFolderCard = (p: Patient) => {
    const doctors = cliniciansFor(p);
    return (
      <div className={styles.folderWrap}>
        <button type="button" className={styles.folder} onClick={() => openFolder(p.id)}>
          <span className={styles.folderTop}>
            <Avatar src={patientPhoto(p)} name={p.name} size={54} />
            <span className={styles.folderName}>
              <strong>{p.name}</strong>
              <small>{p.folderNo}</small>
              <small>
                {p.age > 0 ? `${p.age} ` : ""}
                {p.sex}
              </small>
            </span>
          </span>
          <span className={styles.folderBottom}>
            <span className={styles.stack}>
              {doctors.slice(0, 3).map((d) => (
                <Avatar key={d} src={photoOf(d)} name={d} size={26} />
              ))}
            </span>
            <small>
              {doctors.length} {doctors.length === 1 ? "clinician" : "clinicians"}
            </small>
          </span>
        </button>
        <button
          type="button"
          className={styles.delete}
          aria-label={`Delete ${p.name}'s folder`}
          onClick={() => setConfirmId(p.id)}
        >
          ×
        </button>
        {confirmId === p.id && (
          <div className={styles.confirm} role="alertdialog" aria-label="Confirm delete">
            <p>Delete this folder?</p>
            <div>
              <button type="button" className={styles.confirmYes} onClick={() => deletePatient(p.id)}>
                Delete
              </button>
              <button type="button" className={styles.confirmNo} onClick={() => setConfirmId(null)}>
                Keep
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderOverview = () => (
    <div className={styles.overview}>
      <div className={styles.ovHead}>
        <div>
          <h3 className={styles.ovTitle}>Patient folders</h3>
          <p className={styles.ovSub}>
            {SPACES[space].note} Open a folder to see its records.
          </p>
        </div>
        <button type="button" className={styles.newBtn} onClick={() => setAdding(true)}>
          + New folder
        </button>
      </div>

      <label className={styles.searchBar}>
        <SearchGlyph size={18} />
        <input
          ref={folderSearchRef}
          type="search"
          value={folderQuery}
          placeholder="Search a patient, folder number or NHIA number"
          aria-label="Search folders"
          onChange={(e) => setFolderQuery(e.target.value)}
        />
      </label>

      <p className={styles.count}>
        {filtered.length} of {visiblePatients.length} folders
      </p>

      <ul className={styles.folderGrid}>
        {adding && <li>{renderFolderForm()}</li>}
        {filtered.map((p) => (
          <li key={p.id}>{renderFolderCard(p)}</li>
        ))}
        {!adding && (
          <li>
            <button type="button" className={styles.addSlot} onClick={() => setAdding(true)}>
              <span aria-hidden="true">+</span>
              New folder
            </button>
          </li>
        )}
      </ul>

      {filtered.length === 0 && visiblePatients.length > 0 && (
        <p className={styles.noMatch}>No folder matches &quot;{folderQuery}&quot;.</p>
      )}
    </div>
  );

  const renderFolderView = (p: Patient) => {
    const shown = p.visits
      .filter((v) => canSee(p, v))
      .sort((a, b) => b.date.localeCompare(a.date));
    const locked = p.visits.filter((v) => !canSee(p, v));
    const noAllergy = ["None known", "Not recorded"].includes(p.allergy);

    return (
      <div className={styles.cols}>
        <div className={`${styles.col} ${styles.listCol}`}>
          <button type="button" className={styles.back} onClick={closeFolder}>
            ← All folders
          </button>
          <label className={styles.searchBar}>
            <SearchGlyph size={16} />
            <input
              ref={folderSearchRef}
              type="search"
              value={folderQuery}
              placeholder="Find a folder"
              aria-label="Search folders"
              onChange={(e) => setFolderQuery(e.target.value)}
            />
          </label>
          <ul className={styles.mini}>
            {filtered.map((x) => (
              <li key={x.id}>
                <button
                  type="button"
                  aria-pressed={x.id === p.id}
                  className={`${styles.miniBtn} ${x.id === p.id ? styles.miniOn : ""}`}
                  onClick={() => openFolder(x.id)}
                >
                  <Avatar src={patientPhoto(x)} name={x.name} size={36} />
                  <span>
                    <strong>{x.name}</strong>
                    <small>{x.folderNo}</small>
                  </span>
                </button>
              </li>
            ))}
            {filtered.length === 0 && <li className={styles.empty}>No folder matches.</li>}
          </ul>
        </div>

        <div className={`${styles.col} ${styles.mainCol}`}>
          <button type="button" className={styles.backInline} onClick={closeFolder}>
            ← All folders
          </button>

          <div className={styles.patientHead}>
            <Avatar src={patientPhoto(p)} name={p.name} size={76} />
            <div>
              <h3 className={styles.patientName}>{p.name}</h3>
              <p className={styles.patientSub}>
                {p.age > 0 ? `${p.age} ` : ""}
                {p.sex} · Folder {p.folderNo}
              </p>
            </div>
          </div>

          <ul className={styles.chips}>
            <li>
              <span>Genotype</span>
              {p.genotype}
            </li>
            <li>
              <span>Blood group</span>
              {p.blood}
            </li>
            <li className={noAllergy ? "" : styles.chipAlert}>
              <span>Allergies</span>
              {p.allergy}
            </li>
            <li>
              <span>NHIA</span>
              {p.nhia}
            </li>
            <li>
              <span>Next of kin</span>
              {p.kin}
            </li>
          </ul>

          <div className={styles.vitals}>
            <div>
              <span>BP</span>
              <strong>{p.bp}</strong>
              <small>mmHg</small>
            </div>
            <div>
              <span>Temp</span>
              <strong>{p.temp}</strong>
              <small>°C</small>
            </div>
            <div>
              <span>Weight</span>
              <strong>{p.wt}</strong>
              <small>kg</small>
            </div>
          </div>

          <h4 className={styles.colTitle}>Who treated {first(p.name)}</h4>
          <ol className={styles.timeline}>
            {shown.map((v) => {
              const provider = PROVIDERS.find((x) => x.id === v.source);
              return (
                <li key={v.id} className={styles.visit}>
                  <Avatar src={photoOf(v.by)} name={v.by} size={36} />
                  <div className={`${styles.visitBody} ${provider ? styles.fresh : ""}`}>
                    <p className={styles.visitHead}>
                      <strong>{v.by}</strong>
                      <span>{v.where}</span>
                      <time>{v.label}</time>
                    </p>
                    {provider && (
                      <span className={styles.tagLink}>Shared by {provider.place}, with consent</span>
                    )}
                    <dl className={styles.note}>
                      <div>
                        <dt>C/O</dt>
                        <dd>{v.co}</dd>
                      </div>
                      <div>
                        <dt>Dx</dt>
                        <dd>{v.dx}</dd>
                      </div>
                      <div>
                        <dt>Rx</dt>
                        <dd>{v.rx}</dd>
                      </div>
                    </dl>
                    <p className={styles.approved}>
                      <Check size={11} />
                      Note approved by {v.by}
                    </p>
                  </div>
                </li>
              );
            })}

            {locked.map((v) => {
              const provider = PROVIDERS.find((x) => x.id === v.source);
              return (
                <li key={v.id} className={styles.locked}>
                  <LockGlyph size={18} />
                  <div>
                    <strong>
                      Visit at {v.where} · {v.label}
                    </strong>
                    <span>Hidden until {first(p.name)} allows access.</span>
                  </div>
                  {provider && (
                    <button
                      type="button"
                      className={styles.requestBtn}
                      disabled={pending?.providerId === provider.id && pending.patientId === p.id}
                      onClick={() => requestAccess(p.id, provider.id)}
                    >
                      Request access
                    </button>
                  )}
                </li>
              );
            })}

            {shown.length === 0 && locked.length === 0 && (
              <li className={styles.emptyVisits}>
                <p>No visits yet. The first consultation you record will appear here.</p>
                <button type="button" className={styles.sampleBtn} onClick={addSampleVisit}>
                  Add a sample consultation
                </button>
              </li>
            )}
          </ol>
        </div>

        <div className={`${styles.col} ${styles.sideCol}`}>
          {renderPeople(p)}
          {renderLog(p)}
        </div>
      </div>
    );
  };

  const renderDoctorView = () => (
    <div className={styles.doctorLayout}>
      <div className={`${styles.col} ${styles.dirCol}`}>
        <div className={styles.ovHead}>
          <div>
            <h3 className={styles.ovTitle}>Find doctors and clinics</h3>
            <p className={styles.ovSub}>
              Search clinicians who use CliniQ, then connect them to a patient folder.
            </p>
          </div>
        </div>

        {targetPatient ? (
          <div className={styles.targetBar}>
            <Avatar src={patientPhoto(targetPatient)} name={targetPatient.name} size={40} />
            <label>
              <span>Connecting for folder</span>
              <select value={targetPatient.id} onChange={(e) => setTargetId(e.target.value)}>
                {visiblePatients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.folderNo}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ) : (
          <p className={styles.noMatch}>{EMPTY_PROVIDER_NOTE}</p>
        )}

        <label className={styles.searchBar}>
          <SearchGlyph size={18} />
          <input
            ref={doctorSearchRef}
            type="search"
            value={doctorQuery}
            placeholder="Try Lekki, paediatrics, Abuja"
            aria-label="Search doctors and clinics"
            onChange={(e) => setDoctorQuery(e.target.value)}
          />
        </label>

        <div className={styles.kinds} role="group" aria-label="Filter">
          {(["All", "Doctor", "Clinic"] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              className={`${styles.kindBtn} ${kind === k ? styles.kindOn : ""}`}
              onClick={() => setKind(k)}
            >
              {k === "All" ? "All" : `${k}s`}
            </button>
          ))}
        </div>

        <ul className={styles.provGrid}>
          {providerResults.map((p) => {
            const connected = targetPatient ? isGrantedFor(targetPatient.id, p.id) : false;
            const waiting =
              pending?.providerId === p.id && pending.patientId === targetPatient?.id;
            return (
              <li key={p.id} className={styles.prov}>
                <Avatar src={photoOf(p.name)} name={p.name} size={58} square={p.kind === "Clinic"} />
                <div className={styles.provInfo}>
                  <strong>
                    {p.name}
                    <span className={styles.verified} title="Licence verified">
                      <Check size={9} />
                    </span>
                  </strong>
                  <span>{p.field}</span>
                  <span>
                    {p.place} · {p.area}
                  </span>
                </div>
                {connected ? (
                  <span className={styles.connected}>Connected</span>
                ) : (
                  <button
                    type="button"
                    className={styles.connect}
                    disabled={!targetPatient || waiting}
                    onClick={() => targetPatient && requestAccess(targetPatient.id, p.id)}
                  >
                    {waiting ? "Waiting…" : "Connect"}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        {providerResults.length === 0 && (
          <p className={styles.noMatch}>No match. Try &quot;Lekki&quot; or &quot;paediatrics&quot;.</p>
        )}
      </div>

      <div className={`${styles.col} ${styles.sideCol}`}>
        {targetPatient ? (
          <>
            {renderPeople(targetPatient)}
            {renderLog(targetPatient)}
          </>
        ) : (
          <div className={styles.card}>
            <h4 className={styles.cardTitle}>Doctors and clinics</h4>
            <p className={styles.empty}>{EMPTY_PROVIDER_NOTE}</p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <section id="remember" className={styles.section}>
      <div className={styles.bg} aria-hidden="true">
        {bgSrc && !bgFailed && (
          <img
            src={bgSrc}
            alt=""
            className={styles.bgImg}
            onError={() => setBgFailed(true)}
          />
        )}
        <div className={styles.wash} />
        <div className={styles.grid} />
      </div>

      <div className={styles.wrap}>
        <p className={styles.eyebrow}>
          <RememberIcon size={18} />
          Remember
        </p>
        <h2 className={styles.title}>Every patient, every visit, in one folder you can trust.</h2>
        <p className={styles.sub}>
          Start with a private workspace, just for you. Connect a folder to another doctor or
          clinic only when the patient says yes. Try it below, with sample patients.
        </p>

        <ul className={styles.strip}>
          <li>
            <RememberIcon size={22} live />
            <div>
              <strong>Connected records</strong>
              <span>Link a folder to another doctor or clinic, with the patient&apos;s consent.</span>
            </div>
          </li>
          <li>
            <WriteIcon size={22} live />
            <div>
              <strong>Nigerian case notes</strong>
              <span>C/O, Dx, Rx, genotype, NHIA number, kg, °C and mmHg.</span>
            </div>
          </li>
          <li>
            <ListenIcon size={22} live />
            <div>
              <strong>In the patient&apos;s language</strong>
              <span>Consent texts in English, Pidgin, Yorùbá, Hausa and Igbo.</span>
            </div>
          </li>
          <li>
            <EyeGlyph size={22} />
            <div>
              <strong>Every view is logged</strong>
              <span>See who treated whom, who looked, and when.</span>
            </div>
          </li>
        </ul>

        <div id="clinics" className={styles.frame}>
          <div className={styles.topbar}>
            <div className={styles.controls}>
              <div className={styles.viewSwitch} role="group" aria-label="View">
                {(Object.keys(VIEWS) as ViewKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={view === key}
                    className={`${styles.viewBtn} ${view === key ? styles.viewOn : ""}`}
                    onClick={() => switchView(key)}
                  >
                    {key === "patient" ? <PersonGlyph size={15} /> : <CrossGlyph size={15} />}
                    {VIEWS[key]}
                  </button>
                ))}
              </div>

              <div className={styles.switcher} role="group" aria-label="Workspace">
                {(Object.keys(SPACES) as SpaceKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={space === key}
                    className={`${styles.switchBtn} ${space === key ? styles.switchOn : ""}`}
                    onClick={() => switchSpace(key)}
                  >
                    {key === "private" ? <LockGlyph size={15} /> : <TeamGlyph size={15} />}
                    <span>{SPACES[key].name}</span>
                    <em>{SPACES[key].tag}</em>
                  </button>
                ))}
              </div>
            </div>

            <button type="button" className={styles.reset} onClick={reset}>
              Reset demo
            </button>
          </div>

          <ol className={styles.steps}>
            {STEPS.map((s, i) => (
              <li key={s.label}>
                <button
                  type="button"
                  aria-current={step === i + 1 ? "step" : undefined}
                  className={`${styles.stepItem} ${step === i + 1 ? styles.stepNow : ""} ${
                    step > i + 1 ? styles.stepDone : ""
                  }`}
                  onClick={() => goStep(i + 1)}
                >
                  <span className={styles.stepNum}>{step > i + 1 ? <Check size={11} /> : i + 1}</span>
                  <span className={styles.stepText}>
                    <strong>{s.label}</strong>
                    <small>{s.hint}</small>
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <div className={styles.body}>
            {view === "doctor"
              ? renderDoctorView()
              : openPatient
                ? renderFolderView(openPatient)
                : renderOverview()}
          </div>

          {pending && pendingProvider && pendingPatient && (
            <div className={styles.backdrop} onClick={() => setPending(null)}>
              <div
                className={styles.sheet}
                role="dialog"
                aria-modal="true"
                aria-label="Patient consent"
                onClick={(e) => e.stopPropagation()}
              >
                <div className={styles.sheetHead}>
                  <Avatar src={patientPhoto(pendingPatient)} name={pendingPatient.name} size={46} />
                  <div>
                    <strong>{first(pendingPatient.name)}&apos;s phone</strong>
                    <span>{pendingProvider.name} is asking to see this folder</span>
                  </div>
                  <button
                    type="button"
                    className={styles.close}
                    aria-label="Close"
                    onClick={() => setPending(null)}
                  >
                    ×
                  </button>
                </div>

                <div className={styles.langs} role="group" aria-label="SMS language">
                  {LANGS.map((l) => (
                    <button
                      key={l.key}
                      type="button"
                      aria-pressed={lang === l.key}
                      className={`${styles.langBtn} ${lang === l.key ? styles.langOn : ""}`}
                      onClick={() => setLang(l.key)}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>

                <div className={styles.phone}>
                  <p className={styles.sender}>CliniQ · SMS</p>
                  <p className={styles.bubble} key={lang}>
                    {SMS[lang](pendingProvider.name)}
                  </p>
                  <div className={styles.replies}>
                    <button type="button" className={styles.allow} onClick={allow}>
                      1 · Allow
                    </button>
                    <button type="button" className={styles.refuse} onClick={deny}>
                      2 · Refuse
                    </button>
                  </div>
                </div>

                <p className={styles.sheetNote}>Nothing is shared until the patient replies 1.</p>
              </div>
            </div>
          )}
        </div>

        <p className={styles.after}>
          Running a clinic?{" "}
          <a href="mailto:hello@clinikiq.io">Talk to us</a> about team workspaces.
        </p>
      </div>
    </section>
  );
};

export default Workspace;