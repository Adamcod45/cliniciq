import Image from "next/image";
import Link from "next/link";
import { signOut } from "../../../auth";
import styles from "./DashboardHeader.module.css";

type Props = { name?: string | null; email?: string | null };

const DashboardHeader = ({ name, email }: Props) => {
  const label = name || email || "Signed in";
  const initial = label.trim().charAt(0).toUpperCase();

  return (
    <header className={styles.bar}>
      <Link href="/" className={styles.logo} aria-label="clinikiQ home">
        <Image src="/cliniQlogo_1.svg" alt="clinikiQ" width={40} height={40} />
      </Link>

      <div className={styles.right}>
        <span className={styles.avatar} aria-hidden="true">
          {initial}
        </span>
        <span className={styles.who}>
          <strong>{label}</strong>
          {name && email ? <small>{email}</small> : null}
        </span>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/login" });
          }}
        >
          <button type="submit" className={styles.out}>
            Sign out
          </button>
        </form>
      </div>
    </header>
  );
};

export default DashboardHeader;
