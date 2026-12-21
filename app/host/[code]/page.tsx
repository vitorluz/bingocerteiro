import type { Metadata } from "next";
import { Suspense } from "react";
import { HostPanel } from "@/components/HostPanel";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function HostPage({ params }: PageProps<"/host/[code]">) {
  return (
    <Suspense fallback={<main className="flex-1 flex items-center justify-center text-ink/60 font-display text-xl">Abrindo sala...</main>}>
      {params.then(({ code }) => (
        <HostPanel code={code.toUpperCase()} />
      ))}
    </Suspense>
  );
}
