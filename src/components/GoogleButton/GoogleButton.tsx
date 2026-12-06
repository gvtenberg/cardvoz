"use client";

import { useEffect, useState } from "react";
import { Button } from "../Button";
import { isGoogleConfigured, startGoogleLogin } from "@/lib/auth/google";

export interface GoogleButtonProps {
  /** Página para onde voltar depois de entrar (caminho interno) */
  voltar: string | null;
  /** Chamado ao tocar, antes de sair para o Google (ex.: limpar mensagens da página) */
  onStart?: () => void;
  /** Chamado se o Google não abrir, com o texto para a página mostrar */
  onError: (message: string) => void;
}

/**
 * "Entrar com Google", usado em /entrar/ e /cadastro/. Não aparece quando o site
 * foi gerado sem NEXT_PUBLIC_GOOGLE_CLIENT_ID: o login com senha continua funcionando.
 */
export function GoogleButton({ voltar, onStart, onError }: GoogleButtonProps) {
  const [redirecting, setRedirecting] = useState(false);

  // Desistir no Google e tocar em Voltar reabre esta página como estava, com o botão
  // ainda em "Abrindo o Google...": libera de novo (mesmo caso do painel, no Perfil)
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => {
      if (event.persisted) setRedirecting(false);
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  if (!isGoogleConfigured()) return null;

  const handleClick = () => {
    // Trava no lugar de disabled: o botão desativado perderia o foco do leitor de tela
    if (redirecting) return;
    onStart?.();
    setRedirecting(true);
    startGoogleLogin(voltar).catch(() => {
      setRedirecting(false);
      onError("Não foi possível abrir o Google. Tente de novo.");
    });
  };

  return (
    <Button variant="secondary" size="lg" block onClick={handleClick} aria-disabled={redirecting || undefined}>
      {redirecting ? "Abrindo o Google..." : "Entrar com Google"}
    </Button>
  );
}
