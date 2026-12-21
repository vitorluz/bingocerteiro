"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocalStorage } from "@/hooks/useClientValue";
import { applyConsent, CONSENT_KEY, CONSENT_OPEN_EVENT, type ConsentChoice } from "@/lib/consent";

export function ConsentBanner() {
  const [choice, setChoice] = useLocalStorage(CONSENT_KEY);
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(CONSENT_OPEN_EVENT, open);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, open);
  }, []);

  // undefined = ainda no servidor/hidratando; não mostra nada.
  if (choice === undefined) return null;
  if (choice && !reopened) return null;

  function decide(c: ConsentChoice) {
    setChoice(c);
    applyConsent(c);
    setReopened(false);
  }

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Aviso de cookies"
      className="fixed inset-x-0 bottom-0 z-[80] p-3 sm:p-4 pointer-events-none"
    >
      <div className="card pointer-events-auto mx-auto max-w-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-3 sm:items-center">
        <p className="text-sm text-ink/80 flex-1">
          🍪 Usamos o armazenamento do navegador para o jogo funcionar. Com sua permissão, parceiros como o Google podem
          usar cookies para mostrar anúncios personalizados.{" "}
          <Link href="/privacidade#cookies" className="font-semibold text-col-b underline underline-offset-2">
            Saiba mais
          </Link>
        </p>
        <div className="flex gap-2 shrink-0">
          <button type="button" onClick={() => decide("essential")} className="btn bg-white text-ink px-4 py-2 text-sm flex-1 whitespace-nowrap">
            Só essenciais
          </button>
          <button type="button" onClick={() => decide("all")} className="btn bg-col-g text-ink px-4 py-2 text-sm flex-1 whitespace-nowrap">
            Aceitar todos
          </button>
        </div>
      </div>
    </div>
  );
}

export function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}>
      Cookies
    </button>
  );
}
