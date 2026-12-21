/** URL pública do site, sem barra no final. Defina SITE_URL no deploy. */
export const SITE_URL = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
export const SITE_NAME = "Bingo sem engolir barriga";

/**
 * Imagem de compartilhamento padrão (app/opengraph-image.jpg). Páginas que definem o próprio
 * `openGraph` precisam incluí-la: o Next substitui o objeto do layout inteiro, inclusive a imagem.
 */
export const OG_IMAGE = {
  url: "/opengraph-image.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "Bingo sem engolir barriga: bolas e cartelas de bingo coloridas, com o endereço bingocerteiro.com.br",
};

/** E-mail de contato exibido nas páginas legais. Defina CONTACT_EMAIL no deploy. */
export const CONTACT_EMAIL = process.env.CONTACT_EMAIL ?? "";

/** Data da última revisão da política de privacidade e dos termos. */
export const LEGAL_UPDATED_AT = "2026-12-20";
