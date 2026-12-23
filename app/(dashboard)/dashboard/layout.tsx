// Wraps every page under /dashboard (doctors AND patients), so a signed-out visitor
// can never see any of them. The middleware checks too; this is the second lock.
// If you already have a layout.tsx in this folder, paste it to me and I will merge the two.

import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth } from "../../../auth";
import DashboardHeader from "./DashboardHeader";
import styles from "./DashboardLayout.module.css";

export const metadata = { title: "Dashboard | clinikiQ", robots: { index: false } };

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className={styles.shell}>
      <DashboardHeader name={session.user.name} email={session.user.email} />
      <main className={styles.main}>{children}</main>
    </div>
  );
}
