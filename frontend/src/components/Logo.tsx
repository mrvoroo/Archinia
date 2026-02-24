"use client";

import Link from "next/link";

type LogoProps = {
  href?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
};

const sizeClasses = {
  sm: "text-xl",
  md: "text-2xl",
  lg: "text-3xl sm:text-4xl",
  xl: "text-4xl sm:text-5xl",
};

const LOGO_NAME = "Archfolio";

export function Logo({ href = "/", size = "lg", className = "" }: LogoProps) {
  const text = (
    <span
      className={`font-logo font-bold tracking-tight text-current ${sizeClasses[size]} ${className}`}
      style={{ letterSpacing: "-0.02em" }}
    >
      {LOGO_NAME}
    </span>
  );
  if (href) {
    const isExternal = href.startsWith("http");
    return (
      <Link
        href={href}
        className="inline-flex items-center shrink-0 hover:opacity-90 transition-opacity"
        aria-label={isExternal ? "External link" : "Archfolio – Home"}
        {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {text}
      </Link>
    );
  }
  return <span className="inline-flex shrink-0">{text}</span>;
}
