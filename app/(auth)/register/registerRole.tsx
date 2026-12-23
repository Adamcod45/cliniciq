"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { signInWithGoogle } from "../../../lib/auth/AuthActions";
import styles from "../login/Login.module.css";
import reg from "./Register.module.css";

export type Role = "doctor" | "patient";

type Field = {
  name: string;
  label: string;
  type: "text" | "tel" | "date" | "select";
  placeholder?: string;
  autoComplete?: string;
  options?: string[];
  optional?: boolean;
  half?: boolean;
};

const SPECIALTIES = [
  "General practice",
  "Internal medicine",
  "Paediatrics",
  "Obstetrics & gynaecology",
  "Cardiology",
  "Dermatology",
  "Psychiatry",
  "Surgery",
  "Other",
];

const CONFIG: Record<Role, { title: string; subtitle: string; fields: Field[] }> = {
  doctor: {
    title: "Register as a doctor",
    subtitle: "Tell us a little about your practice.",
    fields: [
      { name: "fullName", label: "Full name", type: "text", placeholder: "Dr. Ada Okafor", autoComplete: "name" },
      { name: "specialty", label: "Specialty", type: "select", options: SPECIALTIES },
      { name: "license", label: "Licence number", type: "text", placeholder: "e.g. MDCN-12345", half: true },
      { name: "phone", label: "Phone", type: "tel", placeholder: "+234 800 000 0000", autoComplete: "tel", half: true },
      { name: "clinic", label: "Clinic or hospital", type: "text", placeholder: "Where do you practise?", optional: true },
    ],
  },
  patient: {
    title: "Register as a patient",
    subtitle: "A few details to set up your account.",
    fields: [
      { name: "fullName", label: "Full name", type: "text", placeholder: "Your full name", autoComplete: "name" },
      { name: "dob", label: "Date of birth", type: "date", autoComplete: "bday", half: true },
      { name: "phone", label: "Phone", type: "tel", placeholder: "+234 800 000 0000", autoComplete: "tel", half: true },
      { name: "inviteCode", label: "Doctor’s invite code", type: "text", placeholder: "Optional", optional: true },
    ],
  },
};

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

function validate(fields: Field[], values: Record<string, string>, consent: boolean) {
  const errors: Record<string, string> = {};
  const today = new Date().toISOString().slice(0, 10);

  for (const f of fields) {
    const v = (values[f.name] ?? "").trim();
    if (!v) {
      if (!f.optional) errors[f.name] = f.type === "select" ? "Please choose one." : "This field is required.";
      continue;
    }
    if (f.name === "fullName" && v.length < 3) errors[f.name] = "Enter your full name.";
    if (f.name === "license" && v.length < 5) errors[f.name] = "Enter a valid licence number.";
    if (f.type === "tel" && !/^\+?[\d\s()-]{7,}$/.test(v)) errors[f.name] = "Enter a valid phone number.";
    if (f.type === "date" && v > today) errors[f.name] = "Date can’t be in the future.";
  }
  if (!consent) errors.consent = "You need to agree to continue.";
  return errors;
}

export default function RegisterRoleForm({ role }: { role: Role }) {
  const { title, subtitle, fields } = CONFIG[role];

  const [values, setValues] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const errors = validate(fields, values, consent);
  const show = (name: string) => (submitted ? errors[name] : undefined);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);

    const firstInvalid = [...fields.map((f) => f.name), "consent"].find((n) => errors[n]);
    if (firstInvalid) {
      document.getElementById(`f-${firstInvalid}`)?.focus();
      return;
    }

    setLoading(true);
    setError(null);
    try {
      // Keep the details so /onboarding can save them once Google returns.
      sessionStorage.setItem("cliniciq:register", JSON.stringify({ role, ...values }));
      // Doctors wait for a licence check. Patients go straight to their own dashboard.
      await signInWithGoogle(role === "doctor" ? "/onboarding" : "/dashboard/patients");
    } catch {
      setError("We couldn’t sign you up with Google. Please try again.");
      setLoading(false);
    }
  };

  return (
    <main className={styles.page}>
      <div className={styles.bg} aria-hidden="true">
        <Image src="/herobg.jpg" alt="" fill priority sizes="100vw" className={styles.bgImage} />
      </div>

      <Link href="/" className={styles.logo} aria-label="cliniciQ home">
        <span className={styles.logoSlot}>
          <Image src="/cliniQlogo_1.svg" alt="cliniciQ" width={60} height={60} />
        </span>
      </Link>

      <section className={styles.content}>
        <div className={styles.card}>
          <Link href="/register" className={reg.back}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
            Back
          </Link>

          <h1 className={styles.title}>{title}</h1>
          <p className={styles.subtitle}>{subtitle}</p>

          <form onSubmit={handleSubmit} noValidate>
            <div className={reg.fields}>
              {fields.map((f) => {
                const err = show(f.name);
                const common = {
                  id: `f-${f.name}`,
                  name: f.name,
                  value: values[f.name] ?? "",
                  "aria-invalid": err ? true : undefined,
                  "aria-describedby": err ? `e-${f.name}` : undefined,
                  disabled: loading,
                  className: `${reg.input} ${err ? reg.invalid : ""}`,
                  onChange: (
                    ev: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
                  ) => setValues((v) => ({ ...v, [f.name]: ev.target.value })),
                };
                return (
                  <div key={f.name} className={`${reg.field} ${f.half ? "" : reg.full}`}>
                    <label htmlFor={`f-${f.name}`} className={reg.label}>
                      {f.label}
                      {f.optional && <span className={reg.optional}> (optional)</span>}
                    </label>
                    {f.type === "select" ? (
                      <select {...common}>
                        <option value="">Select…</option>
                        {f.options?.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        {...common}
                        type={f.type}
                        placeholder={f.placeholder}
                        autoComplete={f.autoComplete}
                        max={f.type === "date" ? new Date().toISOString().slice(0, 10) : undefined}
                      />
                    )}
                    {err && (
                      <p id={`e-${f.name}`} className={reg.fieldError}>
                        {err}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {role === "doctor" && (
              <p className={reg.note}>We’ll verify your licence before activating access to patient data.</p>
            )}

            <label className={reg.consent}>
              <input
                id="f-consent"
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                disabled={loading}
                aria-invalid={show("consent") ? true : undefined}
              />
              <span>
                I agree to the cliniciQ Terms of Service and Privacy Policy, and consent to my health
                information being processed as described there.
              </span>
            </label>
            {show("consent") && <p className={reg.fieldError}>{errors.consent}</p>}

            <button type="submit" className={`${styles.googleBtn} ${reg.submit}`} disabled={loading} aria-busy={loading}>
              {loading ? <span className={styles.spinner} aria-hidden="true" /> : <GoogleIcon />}
              <span>{loading ? "Connecting to Google…" : "Continue with Google"}</span>
            </button>
          </form>

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}

          <p className={reg.swap}>
            Already have an account? <Link href="/login">Sign in</Link>
          </p>
        </div>
      </section>
    </main>
  );
}