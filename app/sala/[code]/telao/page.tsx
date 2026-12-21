import type { Metadata } from "next";
import { Suspense } from "react";
import { BigScreen } from "@/components/BigScreen";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function TelaoPage({ params }: PageProps<"/sala/[code]/telao">) {
  return (
    <Suspense fallback={<main className="flex-1 flex items-center justify-center text-ink/60 font-display text-xl">Carregando...</main>}>
      {params.then(({ code }) => (
        <BigScreen code={code.toUpperCase()} />
      ))}
    </Suspense>
  );
}
