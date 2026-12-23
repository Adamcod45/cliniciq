"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ME, PATIENTS, first } from "../../../data/doctorsdata";
import type { Patient } from "../../../data/doctorsdata";
import FolderGrid from "./FolderGrid";
import PatientDetail from "./PatientDetail";
import RequestModal from "./RequestModal";
import CreateFolderModal from "./CreateFolderModal";

import { useVoiceRecorder } from "./useVoiceRecorder";
import { ACCESS_DAYS, APPROVAL_DELAY_MS, PURPOSES } from "./constants";
import { daysFromNow, isExpired, visibleVisits } from "./utils";
import type {
  AccessGrant,
  AccessRequest,
  Filter,
  LogItem,
  PendingRequest,
  Scope,
} from "./types";
import styles from "./Doctors.module.css";

const labelOf = (scope: Scope) => (scope === "full" ? "Full folder" : "This visit only");

const grantFor = (scope: Scope): AccessGrant => ({
  scope,
  grantedAt: new Date().toISOString(),
  expiresAt: scope === "full" ? daysFromNow(ACCESS_DAYS) : null,
});

const without = <T,>(record: Record<string, T>, id: string) => {
  const next = { ...record };
  delete next[id];
  return next;
};

const Doctors = ({ offset = 100 }: { offset?: number }) => {
  const [patients, setPatients] = useState<Patient[]>(PATIENTS);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [access, setAccess] = useState<Record<string, AccessGrant>>({});
  const [pending, setPending] = useState<Record<string, PendingRequest>>({});
  const router = useRouter();
  const params = useParams<{ folderNo?: string }>();
  const [request, setRequest] = useState<AccessRequest | null>(null);
  const [creating, setCreating] = useState(false);
  const [log, setLog] = useState<LogItem[]>([]);
  const [notice, setNotice] = useState("");
  const [now, setNow] = useState(() => Date.now());

  const counter = useRef(1);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const approvalTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const addLog = useCallback((patientId: string, text: string, kind: LogItem["kind"]) => {
    const id = counter.current++;
    const at = new Date().toISOString();
    setLog((prev) =>
      prev[0] && prev[0].patientId === patientId && prev[0].text === text
        ? prev
        : [{ id, patientId, text, kind, at }, ...prev]
    );
  }, []);

  const showNotice = useCallback((text: string) => {
    setNotice(text);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(""), 4500);
  }, []);

  // The address bar decides which folder is open: /dashboard/doctors/patients/SCC-0142
  const folderNo = (() => {
    const raw = params?.folderNo;
    if (!raw) return null;
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  })();
  const routePatient = folderNo ? patients.find((p) => p.folderNo === folderNo) ?? null : null;
  const routeId = routePatient?.id;
  const openId = routePatient && access[routePatient.id] ? routePatient.id : null;

  const recorder = useVoiceRecorder(openId, (patientId, text) => addLog(patientId, text, "voice"));

  // Keeps "days left" and "5 min ago" fresh, and lets access expire while the page is open.
  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    const timers = approvalTimers.current;
    return () => {
      clearTimeout(noticeTimer.current);
      Object.values(timers).forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    const expired = Object.entries(access)
      .filter(([, grant]) => isExpired(grant, now))
      .map(([id]) => id);
    if (expired.length === 0) return;
    setAccess((prev) => {
      const next = { ...prev };
      expired.forEach((id) => delete next[id]);
      return next;
    });
    expired.forEach((id) => addLog(id, `Access to this folder expired for ${ME}`, "revoke"));
    if (routeId && expired.includes(routeId)) router.replace("/dashboard/doctors/patients");
    showNotice("Access to a folder has expired. It is locked again.");
  }, [now, access, addLog, showNotice, routeId, router]);

  // Opening a link to a folder you cannot see yet asks for access. Unknown folders go home.
  const prompted = useRef<string | null>(null);
  useEffect(() => {
    if (!folderNo) {
      prompted.current = null;
      return;
    }
    if (prompted.current === folderNo) return;
    prompted.current = folderNo;
    if (!routePatient) {
      showNotice(`There is no folder ${folderNo}.`);
      router.replace("/dashboard/doctors/patients");
      return;
    }
    if (!access[routePatient.id] && !pending[routePatient.id]) {
      setRequest({ patientId: routePatient.id, scope: "full", purpose: PURPOSES[0] });
    }
  }, [folderNo, routePatient, access, pending, router, showNotice]);

  const q = query.trim().toLowerCase();
  const folders = patients.filter((p) => {
    const unlocked = Boolean(access[p.id]);
    const matches = !q || `${p.name} ${p.folderNo}`.toLowerCase().includes(q);
    const status = filter === "all" || (filter === "locked" ? !unlocked : unlocked);
    return matches && status;
  });
  const unlockedCount = Object.keys(access).length;
  const openPatient = patients.find((p) => p.id === openId && access[p.id]) ?? null;
  const requestPatient = request ? patients.find((p) => p.id === request.patientId) ?? null : null;

  const openFolder = (p: Patient) => {
    router.push(`/dashboard/doctors/patients/${encodeURIComponent(p.folderNo)}`);
    addLog(p.id, `${ME} opened this folder`, "view");
  };

  const clearPending = (id: string) => {
    clearTimeout(approvalTimers.current[id]);
    delete approvalTimers.current[id];
    setPending((prev) => without(prev, id));
  };

  const askFor = (p: Patient, purpose: string) => {
    if (pending[p.id]) {
      showNotice(`Still waiting for ${first(p.name)} to approve.`);
      return;
    }
    setRequest({ patientId: p.id, scope: "full", purpose });
  };

  const requestAccess = (p: Patient) => askFor(p, PURPOSES[0]);
  const askForFull = (p: Patient) => askFor(p, "Follow-up care");

  const approve = (patientId: string, scope: Scope, name: string) => {
    delete approvalTimers.current[patientId];
    setPending((prev) => without(prev, patientId));
    setAccess((prev) => ({ ...prev, [patientId]: grantFor(scope) }));
    addLog(patientId, `${name} approved: ${labelOf(scope).toLowerCase()}`, "grant");
    showNotice(`${name} approved your request. The folder is unlocked.`);
  };

  const sendRequest = () => {
    if (!request || !requestPatient) return;
    const { patientId, scope, purpose } = request;
    const name = first(requestPatient.name);
    addLog(patientId, `${ME} asked for ${labelOf(scope).toLowerCase()} (${purpose})`, "request");
    setPending((prev) => ({
      ...prev,
      [patientId]: { scope, purpose, sentAt: new Date().toISOString() },
    }));
    setRequest(null);
    showNotice(`Request sent. Waiting for ${name} to approve.`);

    // Demo only. In the real product the patient approves by SMS code, and that
    // event should call approve(). Delete this timer when that is connected.
    approvalTimers.current[patientId] = setTimeout(
      () => approve(patientId, scope, name),
      APPROVAL_DELAY_MS
    );
  };

  const cancelRequest = (p: Patient) => {
    clearPending(p.id);
    if (routeId === p.id) router.replace("/dashboard/doctors/patients");
    addLog(p.id, `${ME} cancelled the request`, "revoke");
    showNotice(`Request to ${first(p.name)} cancelled.`);
  };

  const endAccess = (p: Patient) => {
    clearPending(p.id);
    setAccess((prev) => without(prev, p.id));
    addLog(p.id, `Access ended for ${ME}`, "revoke");
    router.replace("/dashboard/doctors/patients");
    showNotice(`Access to ${p.name}'s folder ended. It is locked again.`);
  };

  // Clicking a folder opens it, asks for access, or cancels a request that is still waiting.
  const handleFolder = (p: Patient) => {
    if (access[p.id]) openFolder(p);
    else if (pending[p.id]) cancelRequest(p);
    else requestAccess(p);
  };

  const updatePatient = (updated: Patient, changed: string[]) => {
    setPatients((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    addLog(updated.id, `${ME} updated ${changed.join(", ")}`, "edit");
    showNotice("Details saved.");
  };

  const closeRequest = () => {
    setRequest(null);
    // Backed out of a link to a locked folder: go back to the folder list.
    if (routePatient && !access[routePatient.id]) router.replace("/dashboard/doctors/patients");
  };

  const createFolder = (patient: Patient) => {
    setPatients((prev) => [patient, ...prev]);
    // Your own folder never expires.
    setAccess((prev) => ({
      ...prev,
      [patient.id]: { scope: "full", grantedAt: new Date().toISOString(), expiresAt: null },
    }));
    addLog(patient.id, `${ME} created this folder`, "grant");
    setCreating(false);
    router.push(`/dashboard/doctors/patients/${encodeURIComponent(patient.folderNo)}`);
  };

  return (
    <div className={styles.root} style={{ marginTop: offset }}>
      {openPatient ? (
        <PatientDetail
          key={openPatient.id}
          patient={openPatient}
          grant={access[openPatient.id]}
          pending={pending[openPatient.id]}
          now={now}
          notice={notice}
          visits={visibleVisits(openPatient, access[openPatient.id].scope)}
          items={log.filter((l) => l.patientId === openPatient.id)}
          recorder={recorder}
          onBack={() => router.push("/dashboard/doctors/patients")}
          onAskFull={askForFull}
          onCancelRequest={cancelRequest}
          onEndAccess={endAccess}
          onUpdate={updatePatient}
        />
      ) : (
        <FolderGrid
          folders={folders}
          total={patients.length}
          access={access}
          pending={pending}
          now={now}
          unlockedCount={unlockedCount}
          query={query}
          onQuery={setQuery}
          filter={filter}
          onFilter={setFilter}
          notice={notice}
          onFolder={handleFolder}
          onNew={() => setCreating(true)}
        />
      )}

      {request && requestPatient && (
        <RequestModal
          request={request}
          patient={requestPatient}
          upgrading={Boolean(access[requestPatient.id])}
          onChange={setRequest}
          onClose={closeRequest}
          onSend={sendRequest}
        />
      )}

      {creating && (
        <CreateFolderModal
          patients={patients}
          onClose={() => setCreating(false)}
          onCreate={createFolder}
        />
      )}
    </div>
  );
};

export default Doctors;
