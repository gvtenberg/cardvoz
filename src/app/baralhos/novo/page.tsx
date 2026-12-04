"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Input, Button, FileImport } from "@/components";
import { errorMessage } from "@/lib/api";
import { createDeck, createDecks } from "@/lib/data";
import type { ImportResult } from "@/lib/importCards";
import { MAX_DECK_TITLE } from "@/lib/limits";
import { routes } from "@/lib/routes";
import styles from "./page.module.scss";

export default function NovoBaralhoPage() {
  const router = useRouter();
  const nameRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [imported, setImported] = useState<ImportResult | null>(null);
  const [status, setStatus] = useState({ message: "", isError: false });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImport = (result: ImportResult | null) => {
    // Sugere o nome do arquivo se a pessoa ainda não digitou um nome
    if (result && !name.trim()) {
      setName(result.title);
      setNameError("");
    }
    setImported(result);
  };

  // Arquivo de "Exportar todos": cada baralho do arquivo vira um baralho
  const importedDecks = imported?.decks && imported.decks.length > 1 ? imported.decks : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Trava no lugar de disabled: o botão desativado perderia o foco do leitor de tela
    if (isSubmitting) return;
    if (importedDecks) {
      setIsSubmitting(true);
      try {
        // Tudo ou nada: se faltar espaço no meio, nenhum fica pela metade
        createDecks(importedDecks);
        setStatus({ message: `${importedDecks.length} baralhos importados.`, isError: false });
        setTimeout(() => router.push(routes.decks), 800);
      } catch (error) {
        setIsSubmitting(false);
        setStatus({
          message: errorMessage(error, "Não foi possível importar os baralhos. Tente novamente."),
          isError: true,
        });
      }
      return;
    }
    const title = name.trim();
    const nameProblem = !title
      ? "Escreva um nome para o baralho."
      : title.length > MAX_DECK_TITLE
        ? `O nome pode ter no máximo ${MAX_DECK_TITLE} caracteres.`
        : "";
    if (nameProblem) {
      setNameError(nameProblem);
      nameRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    setNameError("");
    try {
      // Salva no aparelho na hora; com conta, a fila envia depois
      const cards = imported?.cards ?? [];
      // O idioma vem do arquivo exportado pelo CardVoz, se houver
      const created = createDeck({
        title,
        cards,
        questionLang: imported?.questionLang ?? null,
        answerLang: imported?.answerLang ?? null,
      });
      setStatus({
        message:
          cards.length > 0
            ? `Baralho criado com ${cards.length} ${cards.length === 1 ? "ficha" : "fichas"}.`
            : "Baralho criado.",
        isError: false,
      });

      setTimeout(() => {
        router.push(routes.deck(created.id));
      }, 800);
    } catch (error) {
      setIsSubmitting(false);
      setStatus({
        message: errorMessage(error, "Não foi possível salvar o baralho. Tente novamente."),
        isError: true,
      });
    }
  };

  const count = imported?.cards.length ?? 0;
  const submitLabel = isSubmitting
    ? "Salvando..."
    : importedDecks
      ? `Importar ${importedDecks.length} baralhos`
      : count > 0
        ? `Criar baralho com ${count} ${count === 1 ? "ficha" : "fichas"}`
        : "Criar baralho";

  return (
    <main id="main-content" tabIndex={-1} className={styles.main}>
      <nav aria-label="Navegação estrutural">
        <Link href={routes.decks} className={styles.backLink}>
          <ArrowLeft aria-hidden="true" />
          <span>Meus baralhos</span>
        </Link>
      </nav>

      <h1 className={styles.title}>Novo baralho</h1>

      <p
        role="status"
        className={status.message ? (status.isError ? styles.statusError : styles.status) : "sr-only"}
      >
        {status.message}
      </p>

      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        {/* No arquivo com vários baralhos, os nomes vêm do próprio arquivo */}
        <div className={styles.panel} hidden={Boolean(importedDecks)}>
          <Input
            ref={nameRef}
            id="nome-baralho"
            name="nome-baralho"
            label="Nome do baralho"
            required
            value={name}
            error={nameError}
            onChange={(e) => {
              setName(e.target.value);
              if (nameError) setNameError("");
            }}
            placeholder="Ex.: Farmacologia"
            autoComplete="off"
          />
        </div>

        {/* tabIndex: "Importar arquivo" (endereço com #importar) leva o foco para cá,
            e o leitor de tela não cai no começo da página, igual a "Novo baralho" */}
        <section id="importar" tabIndex={-1} className={styles.panel} aria-labelledby="importar-titulo">
          <div>
            <h2 id="importar-titulo" className={styles.panelTitle}>
              Importar fichas de um arquivo
            </h2>
            <p className={styles.panelText}>Opcional. Você também pode escrever as fichas depois.</p>
          </div>
          <FileImport value={imported} onChange={handleImport} disabled={isSubmitting} />
        </section>

        <div className={styles.actions}>
          <Button type="submit" variant="primary" size="lg" block aria-disabled={isSubmitting || undefined}>
            {submitLabel}
          </Button>
          <Button href={routes.decks} variant="ghost" size="md" block>
            Cancelar
          </Button>
        </div>
      </form>
    </main>
  );
}
