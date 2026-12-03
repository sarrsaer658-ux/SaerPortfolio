"use client";

import Image from "next/image";
import { useLocale } from "@/components/locale-provider";

export function BrandLogo({ className }: { className: string }) {
  const { messages, profile } = useLocale();
  const src = profile?.logoUrl ?? "/logo-saer-transparent.png";

  if (src.startsWith("/")) {
    return <Image src={src} alt={messages.common.logoAlt} width={985} height={452} className={className} unoptimized />;
  }

  return (
    // Supabase Storage hosts are configured at runtime and cannot be statically allowlisted.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={messages.common.logoAlt} width={985} height={452} className={className} />
  );
}
