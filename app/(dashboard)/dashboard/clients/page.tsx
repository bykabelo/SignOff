import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ClientsIndexPage } from "@/components/dashboard/clients-index-page";
import { getDashboardData } from "@/lib/data";
import { getUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Clients — Signoff" };

export default async function ClientsPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  const { clients } = await getDashboardData();

  return <ClientsIndexPage clients={clients} appUrl={process.env.NEXT_PUBLIC_APP_URL ?? ""} />;
}
