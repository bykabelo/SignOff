import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RecordPage } from "@/components/dashboard/record-page";
import { getRecordData } from "@/lib/data";
import { getUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Record — Signoff" };

export default async function Record() {
  const user = await getUser();
  if (!user) redirect("/login");

  const entries = await getRecordData();

  return <RecordPage entries={entries} />;
}
