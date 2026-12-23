export type LangKey = "en" | "pcm" | "yo" | "ha" | "ig";
export type SpaceKey = "private" | "clinic";

export type Provider = {
  id: string;
  name: string;
  kind: "Doctor" | "Clinic";
  field: string;
  place: string;
  area: string;
};

export type Visit = {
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

export type Patient = {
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

export const PHOTOS: Record<string, string> = {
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

export const LANGS: { key: LangKey; label: string }[] = [
  { key: "en", label: "English" },
  { key: "pcm", label: "Pidgin" },
  { key: "yo", label: "Yorùbá" },
  { key: "ha", label: "Hausa" },
  { key: "ig", label: "Igbo" },
];

export const SMS: Record<LangKey, (who: string) => string> = {
  en: (who) => `${who} wants to see your CliniQ folder. Reply 1 to allow or 2 to refuse.`,
  pcm: (who) => `${who} wan see your CliniQ folder. Reply 1 if you gree, or 2 if you no gree.`,
  yo: (who) => `${who} fẹ́ wo fáìlì CliniQ rẹ. Dáhùn 1 láti gbà tàbí 2 láti kọ̀.`,
  ha: (who) => `${who} yana son ganin fayil ɗin CliniQ naka. Aika 1 don ba da izini, ko 2 don ƙi.`,
  ig: (who) => `${who} chọrọ ịhụ faịlụ CliniQ gị. Zaghachi 1 ka ikwere, ma ọ bụ 2 ka ịjụ.`,
};

export const PROVIDERS: Provider[] = [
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

export const labelOf = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`;
};

export const visit = (
  id: string,
  date: string,
  source: string,
  by: string,
  where: string,
  co: string,
  dx: string,
  rx: string
): Visit => ({ id, date, label: labelOf(date), source, by, where, co, dx, rx });

export const ME = "Dr. Ife Adebayo";
export const ME_AT = "My practice, Surulere";
export const TEAM_AT = "Surulere Care Clinic";

const BOTH: SpaceKey[] = ["private", "clinic"];
const CLINIC_ONLY: SpaceKey[] = ["clinic"];

export const PATIENTS: Patient[] = [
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

export const first = (name: string) => name.split(" ")[0];
export const photoOf = (name: string) => PHOTOS[name] ?? "";
export const patientPhoto = (p: Patient) => p.photo ?? photoOf(p.name);