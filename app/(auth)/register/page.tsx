import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "../login/Login.module.css";
import reg from "./Register.module.css";
import RegisterRoleForm, { type Role } from "./registerRole";

const ROLES: { value: Role; title: string; desc: string; icon: React.ReactNode }[] = [
  {
    value: "doctor",
    title: "Doctor",
    desc: "Manage patients, notes and consultations.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 2v2M5 2v2" />
        <path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1" />
        <path d="M8 15a6 6 0 0 0 12 0v-3" />
        <circle cx="20" cy="10" r="2" />
      </svg>
    ),
  },
  {
    value: "patient",
    title: "Patient",
    desc: "Connect with your doctor and keep your records.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </svg>
    ),
  },
];

const isRole = (v?: string): v is Role => v === "doctor" || v === "patient";

type Props = { searchParams: Promise<{ role?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { role } = await searchParams;
  return { title: isRole(role) ? `Register as a ${role} | cliniciQ` : "Create account | cliniciQ" };
}

export default async function RegisterPage({ searchParams }: Props) {
  const { role } = await searchParams;

  // /register?role=doctor  or  /register?role=patient  -> that role's form
  if (isRole(role)) return <RegisterRoleForm role={role} />;

  // /register -> choose a role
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
          <h1 className={styles.title}>Create your account</h1>
          <p className={styles.subtitle}>Choose how you’ll use cliniciQ.</p>

          <nav className={reg.roles} aria-label="Register as">
            {ROLES.map(({ value, title, desc, icon }) => (
              <Link key={value} href={`/register?role=${value}`} className={reg.roleCard}>
                <span className={reg.icon}>{icon}</span>
                <span className={reg.roleTitle}>{title}</span>
                <span className={reg.roleDesc}>{desc}</span>
                <span className={reg.arrow} aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </Link>
            ))}
          </nav>

          <p className={styles.legal}>
            By continuing, you agree to the cliniciQ Terms of Service and Privacy Policy.
          </p>

          <p className={reg.swap}>
            Already have an account? <Link href="/login">Sign in</Link>
          </p>
        </div>
      </section>
    </main>
  );
}