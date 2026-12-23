import type { Appt, Msg, Note } from "./types";

const at = (dayOffset: number, h: number, m = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};

// Starter data so the dashboard is not empty on first load. Replace with your API.
export const seedAppts = (): Appt[] => [
  { id: "s1", patientId: "halima", at: at(0, 9), kind: "Follow-up", reason: "Antenatal visit, 28 weeks", status: "upcoming", sms: true, lang: "ha" },
  { id: "s2", patientId: "musa", at: at(0, 10, 30), kind: "Consultation", reason: "Blood pressure review", status: "upcoming", sms: true, lang: "en" },
  { id: "s3", patientId: "amaka", at: at(0, 12), kind: "Follow-up", reason: "Malaria test result", status: "upcoming", sms: true, lang: "pcm" },
  { id: "s4", patientId: "emeka", at: at(0, 14, 30), kind: "Consultation", reason: "HbA1c result", status: "upcoming", sms: false, lang: "ig" },
  { id: "s5", patientId: "chiamaka", at: at(0, 16), kind: "Phone call", reason: "Check on UTI treatment", status: "upcoming", sms: false, lang: "ig" },
  { id: "s6", patientId: "bisi", at: at(1, 11), kind: "Consultation", reason: "Physiotherapy referral review", status: "upcoming", sms: true, lang: "yo" },
  { id: "s7", patientId: "ngozi", at: at(1, 15), kind: "Follow-up", reason: "Chest infection review", status: "upcoming", sms: true, lang: "ig" },
  { id: "s8", patientId: "tunde", at: at(3, 10), kind: "Home visit", reason: "Back pain check", status: "upcoming", sms: true, lang: "yo" },
];

export const seedNotes = (): Note[] => [
  { id: "n1", patientId: "musa", text: "BP still high. Call to confirm he is taking amlodipine every day.", createdAt: at(-1, 17), pinned: true, followUp: at(2, 9) },
  { id: "n2", patientId: "emeka", text: "Ask for the fasting sugar result before the visit.", createdAt: at(-2, 12), pinned: false },
  { id: "n3", patientId: null, text: "Order malaria test kits and iron tablets for the clinic.", createdAt: at(-3, 9), pinned: false },
];

export const seedMsgs = (): Msg[] => [
  { id: "m1", patientId: "amaka", from: "patient", text: "Good afternoon doctor, the fever don reduce small but headache still dey.", at: at(0, -2, -30), read: true },
  { id: "m2", patientId: "amaka", from: "doctor", text: "Keep drinking water. Come for the malaria test today.", at: at(0, -1, -50), sms: true, read: true },
  { id: "m3", patientId: "musa", from: "patient", text: "Doctor, I dey dizzy small this morning.", at: at(0, 7, 40), read: false },
  { id: "m4", patientId: "halima", from: "patient", text: "Doctor, the baby is moving well. Thank you.", at: at(0, 8, 5), read: false },
  { id: "m5", patientId: "ngozi", from: "patient", text: "The cough is better now. Should I finish the drugs?", at: at(-1, 18), read: false },
];
