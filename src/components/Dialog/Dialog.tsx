"use client";

import React, { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import styles from "./Dialog.module.scss";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  /** Botões de ação exibidos no rodapé */
  footer?: React.ReactNode;
  /** Ação sem volta em andamento: Esc, "Fechar" e o toque no fundo não fecham */
  locked?: boolean;
}

/**
 * Diálogo modal acessível baseado no elemento nativo <dialog>.
 * O navegador cuida do foco preso, da tecla Esc e do anúncio para leitores de tela.
 */
export function Dialog({ open, onClose, title, children, footer, locked = false }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // O foco inicial continua no "Fechar": com o título focável (tabIndex abaixo), o
      // navegador passaria a começar pelo título
      closeRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Título que muda com o diálogo já aberto é uma pergunta nova (ex.: "Já existe
  // “Biologia” na sua conta."): o foco vai para ele, e o leitor de tela lê a pergunta
  const shown = useRef({ open, title });
  useEffect(() => {
    if (shown.current.open && open && shown.current.title !== title) titleRef.current?.focus();
    shown.current = { open, title };
  }, [open, title]);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(e) => {
        if (locked) e.preventDefault();
      }}
      onClose={() => {
        // O navegador fecha no segundo Esc mesmo com a ação em andamento: reabre
        if (locked && open) ref.current?.showModal();
        else onClose();
      }}
      onClick={(e) => {
        // Clique no fundo escurecido fecha o diálogo
        if (e.target === ref.current && !locked) onClose();
      }}
    >
      <div className={styles.panel}>
        <div className={styles.header}>
          <h2 id={titleId} ref={titleRef} tabIndex={-1} className={styles.title}>
            {title}
          </h2>
          <button
            ref={closeRef}
            type="button"
            className={styles.closeButton}
            onClick={() => {
              if (!locked) onClose();
            }}
            aria-label="Fechar"
            aria-disabled={locked || undefined}
          >
            <X aria-hidden="true" />
          </button>
        </div>
        <div className={styles.body}>{children}</div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </dialog>
  );
}
