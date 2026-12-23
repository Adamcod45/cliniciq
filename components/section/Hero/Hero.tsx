"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Hero.module.css";
import Link from "next/link";

// The video lives in /public
const HERO_VIDEO_MP4 = "/herobgvideo.mp4";

const HEADLINE_PHRASES = [
  "ClinikiQ writes the note.",
  "ClinikiQ remembers every patient.",
  "ClinikiQ speaks your patient's language.",
  "ClinikiQ keeps working offline.",
];

const PROOFS = [
  "Works in English, Pidgin, Yoruba, Hausa and Igbo conversations",
  "Every note editable; unsure words highlighted for you to confirm",
  "Works offline; syncs when the network returns",
  "Your patients leave with a clear summary by SMS",
];

const WAVE = [
  30, 60, 45, 85, 55, 100, 40, 75, 50, 90, 35, 70,
  55, 95, 45, 80, 60, 100, 40, 65, 50, 85, 35, 60,
  40, 70, 55, 90, 45, 80, 35, 65, 50, 95, 40, 75,
  60, 100, 45, 70, 35, 85, 55, 65, 40, 80, 50, 60,
];

const CONVERSATION = [
  { who: "Doctor", text: "Good morning. What brings you in today?", delay: 0.3 },
  { who: "Patient", text: "Ara mi n gbona, since Tuesday.", delay: 1.5 },
  { who: "Doctor", text: " KILO eshle GAN GAN ?", delay: 2.7 },
  { who: "Patient", text: " My body dey hot me well well.", delay: 3.9 },
  { who: "Doctor", text: "O le ge malaria. Let's test.", delay: 5.1 },
  { who: "Patient", text: "Okay, doctor. Eshey.", delay: 6.3 },
];

function useTypewriter(phrases: string[]) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setText(phrases[0]);
      return;
    }

    const fullPhrase = phrases[phraseIndex];
    let timer: ReturnType<typeof setTimeout> | undefined;

    if (!deleting && text === fullPhrase) {
      timer = setTimeout(() => setDeleting(true), 1000);
    } else if (deleting && text === "") {
      setDeleting(false);
      setPhraseIndex((phraseIndex + 1) % phrases.length);
    } else if (deleting) {
      timer = setTimeout(() => setText(fullPhrase.slice(0, text.length - 1)), 26);
    } else {
      timer = setTimeout(() => setText(fullPhrase.slice(0, text.length + 1)), 55);
    }

    return () => clearTimeout(timer);
  }, [text, deleting, phraseIndex, phrases]);

  return text;
}

function DemoCard() {
  const [run, setRun] = useState(0);
  const captionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setRun((r) => r + 1), 18000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const box = captionsRef.current;
    if (!box) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    box.scrollTop = 0;
    const timers = CONVERSATION.map((line) =>
      setTimeout(
        () => box.scrollTo({ top: box.scrollHeight, behavior: "smooth" }),
        line.delay * 1000 + 150
      )
    );
    return () => timers.forEach(clearTimeout);
  }, [run]);

  return (
    <div
      className={styles.card}
      role="img"
      aria-label="Animated demo: a consultation is heard, written into a note, approved by the doctor and saved to the patient's folder."
    >
      <div key={run} className={styles.cardBody}>
        <div className={styles.cardHead}>
          <span className={styles.status}>
            <span className={styles.statusDot} />
            <span className={styles.statusText}>
              <span className={styles.s1}>Listening</span>
              <span className={styles.s2}>Writing note</span>
              <span className={styles.s3}>Approved</span>
            </span>
          </span>
          <span className={styles.langs}>EN · PIDGIN · YO · HA · IG</span>
        </div>

        <div className={styles.listen}>
          <span className={styles.mic}>
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="9" y="3" width="6" height="11" rx="3" />
              <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0" />
              <path d="M12 18v3" />
              <path d="M9 21h6" />
            </svg>
          </span>

          <div className={styles.wave}>
            {WAVE.map((height, i) => (
              <span key={i} className={styles.bar} style={{ height: `${height}%` }} />
            ))}
          </div>
        </div>

        <div ref={captionsRef} className={styles.captions}>
          {CONVERSATION.map((line, i) => (
            <div
              key={i}
              className={styles.cap}
              style={{ animationDelay: `${line.delay}s` }}
            >
              <span
                className={`${styles.who} ${
                  line.who === "Doctor" ? styles.doctor : styles.patient
                }`}
              >
                {line.who}
              </span>
              <span>{line.text}</span>
            </div>
          ))}
        </div>

        <div className={styles.note}>
          <div className={styles.noteHead}>
            <span>Consultation note</span>
            <span className={styles.badge}>
              <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path
                  d="M2.5 7.5l3 3 6-7"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Approved
            </span>
          </div>

          <div className={styles.row} style={{ animationDelay: "7.6s" }}>
            <span className={styles.label}>Complaint</span>
            <span>Fever</span>
          </div>
          <div className={styles.row} style={{ animationDelay: "8.3s" }}>
            <span className={styles.label}>Duration</span>
            <span>Since Tuesday</span>
          </div>
          <div className={styles.row} style={{ animationDelay: "9s" }}>
            <span className={styles.label}>Symptoms</span>
            <span>Chills, headache, body heat</span>
          </div>
          <div className={styles.row} style={{ animationDelay: "9.7s" }}>
            <span className={styles.label}>Diagnosis</span>
            <span>Suspected malaria</span>
          </div>

          <div className={styles.row} style={{ animationDelay: "10.4s" }}>
            <span className={styles.label}>Prescription</span>
            <span className={styles.rx}>
              <span className={styles.choices}>
                <span className={`${styles.choice} ${styles.autoBtn}`}>Auto</span>
                <span className={styles.choice}>Manual</span>
              </span>

              <span className={styles.drugBox}>
                <span className={`${styles.drug} ${styles.wrong}`}>Artemether-lumefantrin</span>
                <span className={`${styles.drug} ${styles.right}`}>Artemether-lumefantrine</span>
                <svg
                  className={styles.pointer}
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    d="M5 3l14 8-6 2-2 6z"
                    fill="#0b1f1a"
                    stroke="#fff"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </span>
          </div>
        </div>

        <div className={styles.saved}>
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M2 5.5A1.5 1.5 0 013.5 4h4l1.5 2h7A1.5 1.5 0 0117.5 7.5v7a1.5 1.5 0 01-1.5 1.5H3.5A1.5 1.5 0 012 14.5v-9z"
              fill="currentColor"
            />
          </svg>
          Saved to Amaka O.&apos;s folder
        </div>
      </div>
    </div>
  );
}

type HeroProps = {
  videoMp4?: string;
};

const Hero = ({ videoMp4 = HERO_VIDEO_MP4 }: HeroProps) => {
  const typedLine = useTypewriter(HEADLINE_PHRASES);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [reduceMotion, setReduceMotion] = useState(false);

  // Respect "reduce motion": the video stays paused on its first frame.
  useEffect(() => {
    setReduceMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // React doesn't always apply the `muted` attribute, and browsers block
  // autoplay unless the video is muted, so set it manually and call play().
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    if (reduceMotion) {
      video.pause();
      return;
    }
    video.play().catch(() => {
      // Autoplay blocked (e.g. Low Power Mode): the video stays on its first frame.
    });
  }, [reduceMotion]);

  return (
    <section id="top" className={styles.hero}>
      <div className={styles.bg} aria-hidden="true">
        <video
          ref={videoRef}
          className={styles.bgVideo}
          src={videoMp4}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          tabIndex={-1}
        />

        <div className={styles.overlay} />

        <div className={styles.gridTexture} />
      </div>

      <div className={styles.inner}>
        <div className={styles.copy}>
          <h1 className={styles.title}>
            <span className={styles.line}>Talk to your patient.</span>
            <span className="sr-only">{HEADLINE_PHRASES[0]}</span>
            <span className={styles.typedLine} aria-hidden="true">
              <span className={styles.typed}>{typedLine}</span>
              <span className={styles.caret} />
            </span>
          </h1>

          <p className={styles.sub}>
            CliniQ listens to your consultations, writes your notes, and remembers every
            patient, so you can ask your records anything.
          </p>

          <div className={styles.actions}>
            <Link href="/register" className={styles.cta}>
              Get Started
              <svg width="16" height="16" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path
                  d="M2 7h10M8 3l4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
            <Link href="/video" className={styles.ghost}>
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M3 1.5v11l9-5.5z" fill="currentColor" />
              </svg>
              See how it works
            </Link>
          </div>

          <ul className={styles.proofs}>
            {PROOFS.map((p) => (
              <li key={p}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path
                    d="M2.5 7.5l3 3 6-7"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {p}
              </li>
            ))}
          </ul>
        </div>

        <DemoCard />
      </div>
    </section>
  );
};

export default Hero;