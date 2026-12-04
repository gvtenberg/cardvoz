import type { Metadata } from "next";

// Título próprio de cada página: é o nome da aba e o que o leitor de tela anuncia
// ao trocar de página (o Next só anuncia quando o título muda)
export const metadata: Metadata = { title: "Meus baralhos | CardVoz" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
