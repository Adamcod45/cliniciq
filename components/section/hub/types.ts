export type ApptKind = "Consultation" | "Follow-up" | "Home visit" | "Phone call";
export type ApptStatus = "upcoming" | "done" | "cancelled";

export type Appt = {
  id: string;
  patientId: string;
  at: string; // ISO date-time
  kind: ApptKind;
  reason: string;
  status: ApptStatus;
  sms: boolean; // send the patient an SMS reminder
  lang: string; // language of that SMS
};

export type Note = {
  id: string;
  patientId: string | null;
  text: string;
  createdAt: string;
  pinned: boolean;
  followUp?: string; // ISO date-time of the follow-up booked from this note
};

export type Msg = {
  id: string;
  patientId: string;
  from: "doctor" | "patient";
  text: string;
  at: string;
  sms?: boolean;
  read: boolean;
};

export const KINDS: ApptKind[] = ["Consultation", "Follow-up", "Home visit", "Phone call"];
