// Where people land after registering with Google, and where signed-in people whose
// account is not activated yet are sent instead of the dashboard.
//
// TODO: the details from the register form are only kept in sessionStorage
// ("cliniciq:register"). Send them to your API from here once you have a database,
// so licences can actually be checked.

import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "../../../auth";
import styles from "../login/Login.module.css";

export const metadata = { title: "Almost there | clinikiQ", robots: { index: false } };

export default async function OnboardingPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.verified) redirect("/dashboard/doctors");

  return (
    <main className={styles.page}>
      <div className={styles.bg} aria-hidden="true">
        <Image src="/herobg.jpg" alt="" fill priority sizes="100vw" className={styles.bgImage} />
      </div>

      <Link href="/" className={styles.logo} aria-label="clinikiQ home">
        <span className={styles.logoSlot}>
          <Image src="/cliniQlogo_1.svg" alt="clinikiQ" width={60} height={60} />
        </span>
      </Link>

      <section className={styles.content}>
        <div className={styles.card}>
          <h1 className={styles.title}>You&apos;re almost in</h1>
          <p className={styles.subtitle}>
            You&apos;re signed in as {session.user.email}. Your account isn&apos;t activated for
            patient data yet. Doctor accounts are activated after a licence check.
          </p>

          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
          >
            <button type="submit" className={styles.googleBtn}>
              Sign out
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
