import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";

export function DevelopmentBrandBadge() {
  return (
    <Link className="development-brand-badge" href="/" aria-label="SAËR — Accueil">
      <BrandLogo className="brand-mark" />
    </Link>
  );
}
