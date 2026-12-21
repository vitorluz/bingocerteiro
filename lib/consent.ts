/** Escolha de cookies do visitante, guardada no localStorage. */
export const CONSENT_KEY = "bingo:consent";
export type ConsentChoice = "all" | "essential";

/** Evento para reabrir o aviso de cookies (link "Preferências de cookies"). */
export const CONSENT_OPEN_EVENT = "bingo:consent-open";

/**
 * Roda no <head> antes de qualquer script de anúncio: define o padrão do
 * Google Consent Mode v2 como negado e aplica a escolha salva, se houver.
 */
export const CONSENT_DEFAULT_SCRIPT = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = window.gtag || gtag;
gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
  functionality_storage: 'granted',
  security_storage: 'granted',
  wait_for_update: 500
});
try {
  if (localStorage.getItem('${CONSENT_KEY}') === 'all') {
    gtag('consent', 'update', {
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      analytics_storage: 'granted'
    });
  }
} catch (e) {}
`;

export function applyConsent(choice: ConsentChoice) {
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  const v = choice === "all" ? "granted" : "denied";
  w.gtag?.("consent", "update", {
    ad_storage: v,
    ad_user_data: v,
    ad_personalization: v,
    analytics_storage: v,
  });
}
