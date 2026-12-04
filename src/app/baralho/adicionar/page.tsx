"use client";

import React, { Suspense, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Textarea, Button, FileImport, LoadingStatus, Skeleton } from "@/components";
import { errorMessage } from "@/lib/api";
import { addCards, useDeck } from "@/lib/data";
import { langAttr } from "@/lib/languages";
import { MAX_CARD_TEXT } from "@/lib/limits";
import type { ImportResult } from "@/lib/importCards";
import { routes } from "@/lib/routes";
import styles from "./page.module.scss";

/** Problema da pergunta ou da resposta (vazia ou maior que o limite da API); "" = nenhum */
function textError(text: string, field: "pergunta" | "resposta"): string {
  if (!text) return `Escreva a ${field}.`;
  if (text.length > MAX_CARD_TEXT) return `A ${field} pode ter no máximo ${MAX_CARD_TEXT} caracteres.`;
  return "";
}

function NovoCartaoContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const deckIdOrSlug = searchParams.get("id") || "";
  const questionRef = useRef<HTMLTextAreaElement>(null);
  const answerRef = useRef<HTMLTextAreaElement>(null);

  const { deck, loading: deckLoading, error: deckError } = useDeck(deckIdOrSlug);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [questionError, setQuestionError] = useState("");
  const [answerError, setAnswerError] = useState("");
  const [status, setStatus] = useState({ message: "", isError: false });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedCount, setSavedCount] = useState(0);

  const [imported, setImported] = useState<ImportResult | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  const targetSlug = deck?.id || deckIdOrSlug;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Trava no lugar de disabled: o botão desativado perderia o foco do leitor de tela
    if (!deck || isSubmitting || isImporting) return;
    const typedQuestion = question.trim();
    const typedAnswer = answer.trim();
    const questionProblem = textError(typedQuestion, "pergunta");
    const answerProblem = textError(typedAnswer, "resposta");
    setQuestionError(questionProblem);
    setAnswerError(answerProblem);
    // O foco vai para o primeiro campo com problema
    if (questionProblem) return questionRef.current?.focus();
    if (answerProblem) return answerRef.current?.focus();

    setIsSubmitting(true);
    try {
      addCards(deck.id, [{ question: typedQuestion, answer: typedAnswer }]);

      // Mantém a pessoa na página para escrever a próxima ficha
      // O número muda a cada ficha para o leitor de tela anunciar de novo
      setSavedCount(savedCount + 1);
      setQuestion("");
      setAnswer("");
      setStatus({
        message: `${savedCount + 1}ª ficha salva em “${deck.title}”. Escreva a próxima ou toque em Concluir.`,
        isError: false,
      });
      questionRef.current?.focus();
    } catch (error) {
      setStatus({
        message: errorMessage(error, "Não foi possível salvar a ficha. Tente novamente."),
        isError: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImport = () => {
    if (!imported || !deck || isSubmitting || isImporting) return;
    const total = imported.cards.length;
    setIsImporting(true);
    try {
      // Salva no aparelho na hora; com conta, a fila envia depois
      addCards(deck.id, imported.cards);
      setStatus({
        message: `${total} ${total === 1 ? "ficha adicionada" : "fichas adicionadas"} ao baralho.`,
        isError: false,
      });
      setTimeout(() => router.push(routes.deck(targetSlug)), 800);
    } catch (error) {
      setIsImporting(false);
      setStatus({
        message: errorMessage(error, "Não foi possível adicionar as fichas. Tente novamente."),
        isError: true,
      });
    }
  };

  // Sem baralho não há onde salvar: no lugar do formulário, a mensagem e a saída
  if (deckError || (!deckLoading && !deck)) {
    return (
      <main id="main-content" tabIndex={-1} className={styles.main}>
        <nav aria-label="Navegação estrutural">
          <Link href={routes.decks} className={styles.backLink}>
            <ArrowLeft aria-hidden="true" />
            <span>Meus baralhos</span>
          </Link>
        </nav>
        <h1 className={styles.title}>{deckError ? "O baralho não carregou" : "Baralho não encontrado"}</h1>
        <p role="alert" className={styles.error}>
          {deckError || "Este baralho não existe mais ou o endereço está incorreto."}
        </p>
        {deckError ? (
          <Button variant="primary" onClick={() => window.location.reload()}>
            Tentar de novo
          </Button>
        ) : (
          <Button href={routes.decks} variant="primary">
            Voltar aos meus baralhos
          </Button>
        )}
      </main>
    );
  }

  const importCount = imported?.cards.length ?? 0;
  const busy = isSubmitting || isImporting;

  return (
    <main id="main-content" tabIndex={-1} className={styles.main}>
      <nav aria-label="Navegação estrutural">
        <Link href={routes.deck(targetSlug)} className={styles.backLink}>
          <ArrowLeft aria-hidden="true" />
          <span>{deck ? deck.title : "Voltar ao baralho"}</span>
        </Link>
      </nav>

      <div>
        <h1 className={styles.title}>Adicionar fichas</h1>
        {deckLoading && (
          <>
            <LoadingStatus>Carregando baralho...</LoadingStatus>
            <Skeleton width="14rem" height="1.25rem" className={styles.subtitleSkeleton} />
          </>
        )}
        {deck && <p className={styles.subtitle}>Em {deck.title}</p>}
      </div>

      <p role="status" className={status.message ? (status.isError ? styles.error : styles.status) : "sr-only"}>
        {status.message}
      </p>

      <form onSubmit={handleSubmit} className={styles.panel} noValidate>
        {/* lang: teclado, corretor e leitor de tela no idioma do baralho */}
        <Textarea
          lang={langAttr(deck?.questionLang)}
          ref={questionRef}
          id="pergunta"
          name="pergunta"
          label="Pergunta"
          required
          rows={3}
          value={question}
          error={questionError}
          onChange={(e) => {
            setQuestion(e.target.value);
            if (questionError) setQuestionError("");
          }}
          placeholder="Ex.: Qual organela produz energia na célula?"
        />

        <Textarea
          lang={langAttr(deck?.answerLang)}
          ref={answerRef}
          id="resposta"
          name="resposta"
          label="Resposta"
          required
          rows={3}
          value={answer}
          error={answerError}
          onChange={(e) => {
            setAnswer(e.target.value);
            if (answerError) setAnswerError("");
          }}
          placeholder="Ex.: A mitocôndria."
        />

        <div className={styles.actions}>
          <Button type="submit" variant="primary" size="lg" block aria-disabled={busy || !deck || undefined}>
            {isSubmitting ? "Salvando..." : "Salvar ficha"}
          </Button>
          <Button href={routes.deck(targetSlug)} variant="secondary" size="md" block>
            {savedCount > 0 ? "Concluir" : "Cancelar"}
          </Button>
        </div>
      </form>

      <section className={styles.panel} aria-labelledby="importar-titulo">
        <div>
          <h2 id="importar-titulo" className={styles.panelTitle}>
            Ou importe várias de um arquivo
          </h2>
          <p className={styles.panelText}>As fichas do arquivo entram no fim deste baralho.</p>
        </div>

        <FileImport value={imported} onChange={setImported} disabled={busy} />

        {importCount > 0 && (
          <Button
            variant="primary"
            size="lg"
            block
            onClick={handleImport}
            aria-disabled={busy || !deck || undefined}
          >
            {`Adicionar ${importCount} ${importCount === 1 ? "ficha" : "fichas"}`}
          </Button>
        )}
      </section>
    </main>
  );
}

// useSearchParams exige Suspense no site estático
export default function NovoCartaoPage() {
  return (
    <Suspense
      fallback={
        <main id="main-content" tabIndex={-1} className={styles.main}>
          <h1 className={styles.title}>Adicionar fichas</h1>
          <LoadingStatus>Carregando...</LoadingStatus>
        </main>
      }
    >
      <NovoCartaoContent />
    </Suspense>
  );
}
