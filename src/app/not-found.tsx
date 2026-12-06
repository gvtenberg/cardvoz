import type { Metadata } from "next";
import { Button } from "@/components";
import { routes } from "@/lib/routes";
// Mesmo visual da tela de entrar
import styles from "./entrar/page.module.scss";

export const metadata: Metadata = { title: "Página não encontrada | CardVoz" };

/** Endereço que não existe (link antigo ou digitado errado). Abre sem login. */
export default function NotFound() {
  return (
    <main id="main-content" tabIndex={-1} className={styles.main}>
      <div>
        <h1 className={styles.title}>Página não encontrada</h1>
        <p className={styles.lead}>
          Este endereço não existe no CardVoz. Confira o link ou vá para os seus baralhos.
        </p>
      </div>
      <Button href={routes.decks} variant="primary" size="lg" block>
        Ir para Meus baralhos
      </Button>
    </main>
  );
}
