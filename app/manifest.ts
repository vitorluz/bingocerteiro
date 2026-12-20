import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Bingo sem engolir barriga",
    short_name: "Bingo",
    description: "Bingo de festa em tempo real pelo celular.",
    start_url: "/",
    display: "standalone",
    background_color: "#fff7e6",
    theme_color: "#f59e0b",
    lang: "pt-BR",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
