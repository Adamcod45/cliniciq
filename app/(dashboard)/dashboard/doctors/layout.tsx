// Only verified doctors get past this. It wraps every doctor page with the shared
// data (appointments, notes, chats) and the glass dock at the bottom of the screen.

import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth } from "../../../../auth";
import DoctorShell from "../../../../components/section/hub/DoctorShell";

export default async function DoctorsLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!session.user.verified) redirect("/onboarding");

  return <DoctorShell>{children}</DoctorShell>;
}
