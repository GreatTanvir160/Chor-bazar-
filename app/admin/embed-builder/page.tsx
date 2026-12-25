import { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/session";
import EmbedBuilderClient from "./EmbedBuilderClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Components V2 Embed Builder | CHOR BAZARplace Admin",
  description: "Visual Discord Components V2 container and embed builder.",
};

export default async function EmbedBuilderPage() {
  await requireAdmin();
  return <EmbedBuilderClient />;
}
