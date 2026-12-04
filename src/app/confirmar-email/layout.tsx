import type { Metadata } from "next";

// Título da aba e anúncio do leitor de tela ao chegar (ver baralhos/layout.tsx)
export const metadata: Metadata = { title: "Confirmar e-mail | CardVoz" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
