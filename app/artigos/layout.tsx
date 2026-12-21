import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

// Todos os artigos precisam sair 100% estáticos do build.
export const ensureStatic = "navigation";

export default function ArtigosLayout({ children }: LayoutProps<"/artigos">) {
  return (
    <div className="flex-1 flex flex-col">
      <SiteHeader />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  );
}
