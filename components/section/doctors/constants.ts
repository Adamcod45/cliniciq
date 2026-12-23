import { ME_AT, TEAM_AT } from "../../../data/doctorsdata";
import type { Filter, NewFolder, Scope, Tab } from "./types";

export const ACCESS_DAYS = 30;
export const EXPIRING_SOON_DAYS = 7;
export const APPROVAL_DELAY_MS = 2200; // demo only, see Doctors.tsx
export const MAX_SECONDS = 120;

export const PURPOSES = ["Consultation", "Referral", "Follow-up care"];

export const SCOPES: { key: Scope; title: string; text: string }[] = [
  { key: "visit", title: "This visit only", text: "Just the latest consultation note." },
  { key: "full", title: "Full folder", text: `Every visit, for ${ACCESS_DAYS} days.` },
];

export const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All folders" },
  { key: "locked", label: "Locked" },
  { key: "unlocked", label: "Unlocked" },
];

export const TABS: { key: Tab; label: string }[] = [
  { key: "history", label: "Care history" },
  { key: "access", label: "Access" },
  { key: "activity", label: "Activity" },
  { key: "voice", label: "Voice notes" },
];

export const PLACES = [ME_AT, TEAM_AT, "Home visit, Lagos"];

export const GENOTYPES = ["AA", "AS", "SS", "AC", "Not recorded"];
export const BLOODS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Not recorded"];

export const EMPTY_FORM: NewFolder = {
  name: "",
  age: "",
  sex: "Female",
  genotype: "Not recorded",
  blood: "Not recorded",
  allergy: "",
  nhia: "",
  kin: "",
  co: "",
  dx: "",
  rx: "",
};