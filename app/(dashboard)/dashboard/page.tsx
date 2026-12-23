// /dashboard sends each person to the right dashboard.

import { redirect } from "next/navigation";
import { auth } from "../../../auth";

export default async function DashboardIndexPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  redirect(session.user.verified ? "/dashboard/doctors" : "/dashboard/patients");
}

