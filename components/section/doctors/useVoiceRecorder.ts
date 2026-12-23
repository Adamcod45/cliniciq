"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ME, ME_AT } from "../../../data/doctorsdata";
import { MAX_SECONDS } from "./constants";
import { clock } from "./utils";
import type { Draft, VoiceNote } from "./types";

export const useVoiceRecorder = (
  openId: string | null,
  onLog: (patientId: string, text: string) => void
) => {
  const [voices, setVoices] = useState<VoiceNote[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [sendFrom, setSendFrom] = useState(ME_AT);
  const [voiceError, setVoiceError] = useState("");

  const idRef = useRef(1);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const tickRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const secondsRef = useRef(0);
  const discardRef = useRef(false);
  const urlsRef = useRef<string[]>([]);
  const sendTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const cancelRecording = useCallback(() => {
    discardRef.current = true;
    clearInterval(tickRef.current);
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    setRecording(false);
  }, []);

  const stopRecording = useCallback(() => {
    clearInterval(tickRef.current);
    setRecording(false);
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
  }, []);

  const startRecording = async () => {
    if (!openId) return;
    const patientId = openId;
    setVoiceError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setVoiceError("Recording is not supported in this browser. Add an audio file instead.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      streamRef.current = stream;
      recorderRef.current = recorder;
      chunksRef.current = [];
      discardRef.current = false;
      secondsRef.current = 0;
      setSeconds(0);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        if (discardRef.current) {
          discardRef.current = false;
          return;
        }
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        const url = URL.createObjectURL(blob);
        urlsRef.current.push(url);
        setDraft({ patientId, url, seconds: Math.max(1, secondsRef.current) });
      };
      recorder.start();
      setRecording(true);
      tickRef.current = setInterval(() => {
        secondsRef.current += 1;
        setSeconds(secondsRef.current);
        if (secondsRef.current >= MAX_SECONDS) stopRecording();
      }, 1000);
    } catch {
      setVoiceError("Microphone access was blocked. Allow it in your browser, or add an audio file.");
    }
  };

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !openId) return;
    setVoiceError("");
    const patientId = openId;
    const url = URL.createObjectURL(file);
    urlsRef.current.push(url);
    const probe = new Audio(url);
    probe.addEventListener("loadedmetadata", () => {
      const secs = Number.isFinite(probe.duration) ? Math.round(probe.duration) : 0;
      setDraft({ patientId, url, seconds: Math.max(1, secs) });
    });
    probe.addEventListener("error", () => setVoiceError("That file could not be read as audio."));
  };

  const discardDraft = () => setDraft(null);

  const sendVoice = () => {
    if (!draft) return;
    const note: VoiceNote = {
      id: idRef.current++,
      patientId: draft.patientId,
      url: draft.url,
      seconds: draft.seconds,
      sentAt: new Date().toISOString(),
      where: sendFrom,
      status: "sending",
    };
    setVoices((prev) => [note, ...prev]);
    onLog(note.patientId, `${ME} sent a ${clock(note.seconds)} voice note from ${note.where}`);
    setDraft(null);
    sendTimers.current.push(
      setTimeout(() => {
        setVoices((prev) =>
          prev.map((v) => (v.id === note.id ? { ...v, status: "delivered" } : v))
        );
      }, 1600)
    );
  };

  const deleteVoice = (note: VoiceNote) => {
    setVoices((prev) => prev.filter((v) => v.id !== note.id));
    URL.revokeObjectURL(note.url);
    const i = urlsRef.current.indexOf(note.url);
    if (i !== -1) urlsRef.current.splice(i, 1);
    onLog(note.patientId, `${ME} deleted a voice note`);
  };

  const reset = () => {
    cancelRecording();
    sendTimers.current.forEach(clearTimeout);
    sendTimers.current = [];
    setVoices([]);
    setDraft(null);
    setVoiceError("");
    setSendFrom(ME_AT);
  };

  // Stop any recording and drop the draft when the doctor opens a different folder.
  useEffect(() => {
    return () => {
      cancelRecording();
      setDraft(null);
    };
  }, [openId, cancelRecording]);

  // Final cleanup on unmount.
  useEffect(() => {
    const urls = urlsRef.current;
    const sends = sendTimers.current;
    return () => {
      clearInterval(tickRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      sends.forEach(clearTimeout);
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  return {
    voices,
    draft,
    recording,
    seconds,
    sendFrom,
    setSendFrom,
    voiceError,
    startRecording,
    stopRecording,
    onUpload,
    discardDraft,
    sendVoice,
    deleteVoice,
    reset,
  };
};

export type VoiceRecorder = ReturnType<typeof useVoiceRecorder>;