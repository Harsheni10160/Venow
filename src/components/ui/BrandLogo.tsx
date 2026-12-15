import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  className?: string;
}

export function BrandLogo({ href = "/", className = "" }: BrandLogoProps) {
  return (
    <Link
      href={href}
      aria-label="VENOW homepage"
      className={`inline-flex items-center rounded py-1 text-lg font-bold tracking-[0.22em] text-[#FFFFFF] transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#08080B] ${className}`}
    >
      VENOW
    </Link>
  );
}
