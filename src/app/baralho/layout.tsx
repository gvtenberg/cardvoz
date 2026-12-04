import type { Metadata } from "next";

// Título da aba e anúncio do leitor de tela ao chegar (ver baralhos/layout.tsx).
// O nome do baralho vem do aparelho, depois de a página abrir: fica no <h1>
export const metadata: Metadata = { title: "Baralho | CardVoz" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
