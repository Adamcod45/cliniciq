export type Scope = "visit" | "full";
export type Tab = "history" | "access" | "activity" | "voice";
export type Filter = "all" | "locked" | "unlocked";

export type AccessRequest = {
  patientId: string;
  scope: Scope;
  purpose: string;
};

// Access the doctor currently holds. expiresAt is null when it does not expire.
export type AccessGrant = {
  scope: Scope;
  grantedAt: string;
  expiresAt: string | null;
};

// A request sent to the patient that they have not approved yet.
export type PendingRequest = {
  scope: Scope;
  purpose: string;
  sentAt: string;
};

export type LogItem = {
  id: number;
  patientId: string;
  text: string;
  kind: "request" | "grant" | "deny" | "view" | "revoke" | "voice" | "edit";
  at: string;
};

export type VoiceNote = {
  id: number;
  patientId: string;
  url: string;
  seconds: number;
  sentAt: string;
  where: string;
  status: "sending" | "delivered";
};

export type Draft = { patientId: string; url: string; seconds: number };

export type NewFolder = {
  name: string;
  age: string;
  sex: string;
  genotype: string;
  blood: string;
  allergy: string;
  nhia: string;
  kin: string;
  co: string;
  dx: string;
  rx: string;
};