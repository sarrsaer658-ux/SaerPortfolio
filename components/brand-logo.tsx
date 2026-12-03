"use client";

import Image from "next/image";
import { useLocale } from "@/components/locale-provider";

export function BrandLogo({ className }: { className: string }) {
  const { messages } = useLocale();
  return (
    <span className={"brand-logo-pair " + className} role="img" aria-label={messages.common.logoAlt}>
      <Image className="brand-logo-image brand-logo-original" src="/logo-original.svg" alt="" aria-hidden="true" width={985} height={452} unoptimized />
      <Image className="brand-logo-image brand-logo-white" src="/logo-blanc.svg" alt="" aria-hidden="true" width={985} height={452} unoptimized />
    </span>
  );
}
