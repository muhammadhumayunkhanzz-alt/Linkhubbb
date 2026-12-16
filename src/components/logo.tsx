import Link from "next/link";

export function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className={`logo${light ? " logo-light" : ""}`} aria-label="Linkhub home">
      <span className="logo-mark" aria-hidden="true">
        <svg viewBox="0 0 64 64" width="34" height="34" focusable="false">
          <rect width="64" height="64" rx="18" fill="currentColor" className="logo-tile" />
          <path d="M21 16h8v24h16v8H21z" fill="var(--logo-letter)" />
          <circle cx="45" cy="20" r="6" fill="var(--logo-dot)" />
        </svg>
      </span>
      <span className="logo-word">Linkhub</span>
    </Link>
  );
}
