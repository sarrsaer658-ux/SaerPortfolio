import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getServerLocale } from "@/components/locale-server";
import { getSeoMetadata } from "@/components/seo-metadata";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata(await getServerLocale(), "services");
}

export default function ServicesLayout({ children }: { children: ReactNode }) {
  return children;
}
