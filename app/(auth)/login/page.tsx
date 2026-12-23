"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { signInWithGoogle } from "../../../lib/auth/AuthActions";
import styles from "./Login.module.css";

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

// Auth.js sends people back here with ?error=... when Google sign-in is refused.
const ERRORS: Record<string, string> = {
  AccessDenied: "We couldn’t confirm that Google account. Use one with a verified email.",
  Configuration: "Sign-in isn’t set up correctly yet. Please try again later.",
  MissingSecret: "Sign-in isn’t set up correctly yet. AUTH_SECRET is missing.",
  OAuthSignin: "Google sign-in couldn’t start. The Google keys may be missing or wrong.",
  OAuthCallbackError: "Google sent us back with an error. Please try again.",
  Callback: "Google sent us back with an error. Please try again.",
};

export default function LoginForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("error");
    if (code) {
      // The code in brackets tells you (and me) exactly what Auth.js complained about.
      const message = ERRORS[code] ?? "We couldn’t sign you in with Google. Please try again.";
      setError(`${message} (${code})`);
    }
  }, []);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      // Go back to the page they were trying to open (set by the middleware), if any.
      const next = new URLSearchParams(window.location.search).get("next") ?? undefined;
      await signInWithGoogle(next);
    } catch (err) {
      console.error("Google sign-in failed:", err);
      // In development, show the real reason. In production the message stays generic.
      const detail =
        process.env.NODE_ENV !== "production" && err instanceof Error && err.message
          ? ` (${err.message})`
          : "";
      setError(`We couldn’t start Google sign-in${detail}. Please try again.`);
      setLoading(false);
    }
  };

  return (
    <main className={styles.page}>
      {/* Background image slot: drop your design at /public/images/login-bg.png */}
      <div className={styles.bg} aria-hidden="true">
        <Image
          src="/herobg.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.bgImage} 
        />
      </div>

      {/* Logo slot: top-left. Update src to match your logo file */}
      <Link href="/" className={styles.logo} aria-label="cliniciQ home">
        <span className={styles.logoSlot}>
          <Image src="/cliniQlogo_1.svg" alt="cliniciQ" width={68} height={68} />
        </span>
      </Link>

      <section className={styles.content}>
        <div className={styles.card}>
          <h1 className={styles.title}>Welcome back</h1>
          <p className={styles.subtitle}>
            Sign in to your clinikiQ workspace to see your patients and notes.
          </p>

          <button
            type="button"
            className={styles.googleBtn}
            onClick={handleGoogleSignIn}
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? <span className={styles.spinner} aria-hidden="true" /> : <GoogleIcon />}
            <span>{loading ? "Connecting to Google…" : "Continue with Google"}</span>
          </button>

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}

          <p className={styles.legal}>
            By continuing, you agree to the cliniciQ Terms of Service and Privacy Policy.
          </p>
        </div>
      </section>
    </main>
  );
}