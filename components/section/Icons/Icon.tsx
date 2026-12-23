import styles from "./Icon.module.css";

type IconProps = {
  size?: number;
  live?: boolean;
  className?: string;
};

export const ListenIcon = ({ size = 20, live = false, className = "" }: IconProps) => (
  <svg
    className={`${styles.icon} ${styles.listen} ${live ? styles.live : ""} ${className}`}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <rect x="2.6" y="9" width="2.4" height="6" rx="1.2" />
    <rect x="7" y="6" width="2.4" height="12" rx="1.2" />
    <rect x="11.4" y="3" width="2.4" height="18" rx="1.2" />
    <rect x="15.8" y="7" width="2.4" height="10" rx="1.2" />
    <rect x="20.2" y="9.5" width="2.4" height="5" rx="1.2" />
  </svg>
);

export const WriteIcon = ({ size = 20, live = false, className = "" }: IconProps) => (
  <svg
    className={`${styles.icon} ${styles.write} ${live ? styles.live : ""} ${className}`}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path d="M4 6.5h16" pathLength="1" />
    <path d="M4 12h16" pathLength="1" />
    <path d="M4 17.5h9" pathLength="1" />
    <rect className={styles.caret} x="15.4" y="14.6" width="1.8" height="5.8" rx="0.9" />
  </svg>
);

export const RememberIcon = ({ size = 20, live = false, className = "" }: IconProps) => (
  <svg
    className={`${styles.icon} ${styles.remember} ${live ? styles.live : ""} ${className}`}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path
      className={styles.body}
      d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2.2h7.5A2.5 2.5 0 0 1 21 9.7v7.8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5Z"
    />
    <rect className={styles.paper} x="6.5" y="8.6" width="11" height="8" rx="1.2" />
    <path
      className={styles.front}
      d="M3 11.2h18v6.3a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5Z"
    />
  </svg>
);