import { Suspense } from "react";
import { AppClient } from "@/components/app-client";

export default function AppPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-muted">Loading…</div>}>
      <AppClient />
    </Suspense>
  );
}