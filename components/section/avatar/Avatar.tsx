"use client";

import { useEffect, useState } from "react";
import styles from "./Avatar.module.css";

type AvatarProps = {
  src?: string;
  name: string;
  size?: number;
  square?: boolean;
};

const Avatar = ({ src, name, size = 36, square = false }: AvatarProps) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const showImage = Boolean(src) && !failed;

  return (
    <span
      className={`${styles.pic} ${square ? styles.square : ""}`}
      style={{ width: size, height: size }}
      title={name}
    >
      {showImage ? (
        <img src={src} alt={name} onError={() => setFailed(true)} />
      ) : (
        <svg
          width={Math.round(size * 0.56)}
          height={Math.round(size * 0.56)}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="8.5" r="3.6" />
          <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
        </svg>
      )}
    </span>
  );
};

export default Avatar;