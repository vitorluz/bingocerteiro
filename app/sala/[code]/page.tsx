import type { Metadata } from "next";
import { Suspense } from "react";
import { PlayerView } from "@/components/PlayerView";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function SalaPage({ params }: PageProps<"/sala/[code]">) {
  return (
    <Suspense fallback={<main className="flex-1 flex items-center justify-center text-ink/60 font-display text-xl">Entrando na sala...</main>}>
      {params.then(({ code }) => (
        <PlayerView code={code.toUpperCase()} />
      ))}
    </Suspense>
  );
}
