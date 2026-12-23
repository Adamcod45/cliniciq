"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./Navbar.module.css";

const LOGO_SRC = "/clinikiQ_log.png";

const Navbar = ({ logoSrc = LOGO_SRC }: { logoSrc?: string }) => {
  const [scrolled, setScrolled] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  // Hide the top-left logo once the page scrolls
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const showImage = Boolean(logoSrc) && !logoFailed;

  return (
    <Link
      href="/"
      className={`${styles.logo} ${scrolled ? styles.logoHidden : ""}`}
      aria-label="CliniQ home"
    >
      {showImage ? (
        <img
          src={logoSrc}
          alt="CliniQ"
          className={styles.logoImg}
          onError={() => setLogoFailed(true)}
        />
      ) : (
        <span className={styles.wordmark}>CliniQ</span>
      )}
    </Link>
  );
};

export default Navbar;
