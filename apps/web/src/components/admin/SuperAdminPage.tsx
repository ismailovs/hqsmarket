"use client";

import dynamic from "next/dynamic";
import { AdminLoading } from "@/components/admin/AdminLoading";

const SuperAdminClient = dynamic(() => import("@/components/admin/SuperAdminClient"), {
  ssr: false,
  loading: AdminLoading,
});

export default function SuperAdminPage() {
  return <SuperAdminClient />;
}
