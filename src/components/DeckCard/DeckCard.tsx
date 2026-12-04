import React from "react";
import { Play } from "lucide-react";
import { routes } from "@/lib/routes";
import { Button } from "../Button";
import { Skeleton } from "../Skeleton";
import styles from "./DeckCard.module.scss";

export interface DeckProps {
  id: string | number;
  slug?: string;
  title: string;
  category: string;
  cardCount: number;
  /** Fichas da vez: as que o "Estudar" traz agora */
  dueCount?: number;
  /** Quando a próxima ficha volta ("amanhã", "em 3 dias"); null = nenhuma esperando */
  nextReview?: string | null;
  lastStudied?: string;
  description?: string | null;
}

const TONES = [styles.tone0, styles.tone1, styles.tone2, styles.tone3, styles.tone4];

export function DeckCard({ deck }: { deck: DeckProps }) {
  const targetSlug = deck.slug || String(deck.id);
  const tone = TONES[Math.abs(Number(deck.id) || deck.title.length) % TONES.length];
  const showCategory = deck.category && deck.category.toLowerCase() !== "geral";
  const due = deck.dueCount ?? 0;

  return (
    <article className={styles.deckCard} aria-labelledby={`deck-title-${deck.id}`}>
      <div className={styles.top}>
        <span className={`${styles.avatar} ${tone}`} aria-hidden="true">
          {deck.title.trim().charAt(0).toUpperCase() || "?"}
        </span>
        <div className={styles.info}>
          {/* Título sem link: o leitor de tela para no nome e depois só nos botões.
              Com link, o nome e "Ver fichas" eram duas paradas para o mesmo lugar */}
          <h2 id={`deck-title-${deck.id}`} className={styles.title}>
            {deck.title}
            {/* O leitor de tela lê nome e quantidade de uma vez */}
            <span className="sr-only">
              , {deck.cardCount} {deck.cardCount === 1 ? "ficha" : "fichas"}
              {showCategory && `, ${deck.category}`}
              {due > 0 ? `, ${due} para estudar agora` : deck.nextReview && `, próxima revisão ${deck.nextReview}`}
            </span>
          </h2>
          <p className={styles.meta} aria-hidden="true">
            {deck.cardCount} {deck.cardCount === 1 ? "ficha" : "fichas"}
            {showCategory && ` · ${deck.category}`}
          </p>
          {/* A revisão espaçada à vista: o que há para hoje ou quando as fichas voltam */}
          {due > 0 ? (
            <p className={styles.due} aria-hidden="true">
              {due} para estudar agora
            </p>
          ) : (
            deck.nextReview && (
              <p className={styles.meta} aria-hidden="true">
                Próxima revisão: {deck.nextReview}
              </p>
            )
          )}
        </div>
      </div>

      <div className={styles.actions}>
        <Button
          href={routes.study(targetSlug)}
          variant="primary"
          size="md"
          block
          aria-label={`Estudar ${deck.title}`}
        >
          <Play style={{ fill: "currentColor" }} aria-hidden="true" />
          <span>Estudar</span>
        </Button>
        <Button
          href={routes.deck(targetSlug)}
          variant="secondary"
          size="md"
          block
          aria-label={`Ver fichas de ${deck.title}`}
        >
          Ver fichas
        </Button>
      </div>
    </article>
  );
}

/** Versão de carregamento do cartão, com o mesmo tamanho do cartão real. */
export function DeckCardSkeleton() {
  return (
    <div className={styles.deckCard} aria-hidden="true">
      <div className={styles.top}>
        <Skeleton width="3.5rem" height="3.5rem" radius="1.5rem" />
        <div className={`${styles.info} ${styles.skeletonInfo}`}>
          <Skeleton width="70%" height="1.5rem" />
          <Skeleton width="40%" height="1.125rem" />
        </div>
      </div>
      <div className={styles.actions}>
        <Skeleton height="3.5rem" radius="9999px" />
        <Skeleton height="3.5rem" radius="9999px" />
      </div>
    </div>
  );
}
