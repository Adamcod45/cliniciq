// The folder list and the open folder are drawn here, so the unlocked folders survive
// moving between /dashboard/doctors/patients and /dashboard/doctors/patients/[folderNo].
// That is why page.tsx next to it renders nothing.

import type { ReactNode } from "react";
import Doctors from "../../../../../components/section/doctors/Doctors";

export default function PatientsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Doctors offset={0} />
      {children}
    </>
  );
}
