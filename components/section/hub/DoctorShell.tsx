"use client";

import type { ReactNode } from "react";
import { HubProvider } from "./store";
import DoctorDock from "./DoctorDock";
import { Aurora } from "./ui";
import styles from "./Hub.module.css";

// Wraps every page of the doctor area: shared data, the glass dock, and room for the dock.
const DoctorShell = ({ children }: { children: ReactNode }) => (
  <HubProvider>
    <div className={styles.stage}>
      <Aurora />
      {children}
    </div>
    <DoctorDock />
  </HubProvider>
);

export default DoctorShell;
