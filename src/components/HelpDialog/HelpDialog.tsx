"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Dialog } from "../Dialog";
import { Button } from "../Button";
import { Kbd } from "../Kbd";
import { setShortcutsEnabled, useShortcutsEnabled } from "@/lib/shortcuts";
import { APP_VERSION } from "@/lib/version";
import styles from "./HelpDialog.module.scss";

// Ordem dos assuntos; o da tela atual sobe para o começo
const SECTION_ORDER = ["estudar", "criar", "importar", "conta", "instalar", "teclado"] as const;
type SectionId = (typeof SECTION_ORDER)[number];

/** Escolhe a seção que vem primeiro conforme a tela em que a pessoa está. */
function sectionForPath(pathname: string): SectionId {
  const path = pathname.replace(/\/+$/, "");
  if (path.startsWith("/estudar")) return "estudar";
  if (path.endsWith("/novo") || path.endsWith("/adicionar")) return "criar";
  if (path.startsWith("/entrar") || path.startsWith("/cadastro") || path.startsWith("/perfil")) {
    return "conta";
  }
  return "estudar";
}

export interface HelpDialogProps {
  open: boolean;
  onClose: () => void;
}

export function HelpDialog({ open, onClose }: HelpDialogProps) {
  const pathname = usePathname() || "/";
  const current = sectionForPath(pathname);
  const shortcutsEnabled = useShortcutsEnabled();

  const sections: Record<SectionId, { title: string; content: React.ReactNode }> = {
    estudar: {
      title: "Estudar um baralho",
      content: (
        <>
          <ol className={styles.steps}>
            <li>Leia a pergunta e pense na resposta.</li>
            <li>
              Toque em <strong>Ver resposta</strong> para conferir.
            </li>
            <li>
              Toque em <strong>Acertei</strong> ou <strong>Errei</strong>. Se já
              souber, pode tocar em <strong>Acertei</strong> direto, sem abrir a
              resposta.
            </li>
            <li>A próxima pergunta é lida automaticamente pelo leitor de tela.</li>
          </ol>
          <p className={styles.text}>
            Se você sair no meio da rodada, as respostas que já deu ficam guardadas.
          </p>
          <p className={styles.text}>
            O CardVoz lembra quando revisar cada ficha, e o <strong>Estudar</strong> traz
            só as fichas da vez: as novas, as que você errou e as que chegaram no dia de
            revisar. Errou: a ficha volta na hora. Acertou: ela volta no dia seguinte e, a
            cada acerto, vai ficando mais longe (3 dias, 8 dias, 20 dias...), até 1 ano. A
            ficha que você já errou volta mais vezes. Quando não há nada para hoje, o
            CardVoz diz quando é a próxima revisão. Para estudar tudo mesmo assim, toque
            em <strong>Estudar todas</strong>, na página do baralho.
          </p>
        </>
      ),
    },
    criar: {
      title: "Criar baralhos e fichas",
      content: (
        <>
          <ol className={styles.steps}>
            <li>
              Em <strong>Meus baralhos</strong>, toque em <strong>Novo baralho</strong>{" "}
              e dê um nome.
            </li>
            <li>
              Dentro do baralho, toque em <strong>Adicionar fichas</strong> e
              escreva a pergunta e a resposta.
            </li>
            <li>
              Para corrigir, use <strong>Editar</strong> ou <strong>Excluir</strong> em
              cada ficha e <strong>Renomear baralho</strong> em Opções do baralho, no fim da
              página do baralho.
            </li>
            <li>
              Para achar uma ficha, escreva em <strong>Buscar fichas</strong>, na página
              do baralho. O CardVoz diz quantas encontrou.
            </li>
            <li>
              Para estudar outro idioma, toque em <strong>Idioma das fichas</strong> e
              escolha o idioma das perguntas e das respostas. Assim o leitor de tela
              pronuncia as palavras nesse idioma.
            </li>
          </ol>
          <p className={styles.text}>
            Tudo funciona sem conta e sem internet: as fichas ficam guardadas neste
            aparelho.
          </p>
        </>
      ),
    },
    importar: {
      title: "Importar e exportar arquivos",
      content: (
        <>
          <p className={styles.text}>
            Você pode trazer várias fichas de uma vez com um arquivo TXT, CSV ou
            JSON. O jeito mais simples é um arquivo de texto com uma ficha por
            linha, separando pergunta e resposta com ponto e vírgula:
          </p>
          <pre className={styles.example}>
            Capital do Brasil?; Brasília{"\n"}2 + 2?; 4
          </pre>
          <p className={styles.text}>
            Arquivos de exemplo:{" "}
            {/* aria-label: ouvido fora da frase, só "TXT" não diz que é para baixar */}
            <a
              href="/modelos/fichas-exemplo.txt"
              download
              className={styles.link}
              aria-label="Baixar exemplo em TXT"
            >
              TXT
            </a>
            ,{" "}
            <a
              href="/modelos/fichas-exemplo.csv"
              download
              className={styles.link}
              aria-label="Baixar exemplo em CSV"
            >
              CSV
            </a>{" "}
            e{" "}
            <a
              href="/modelos/fichas-exemplo.json"
              download
              className={styles.link}
              aria-label="Baixar exemplo em JSON"
            >
              JSON
            </a>
            .
          </p>
          <p className={styles.text}>
            Para guardar uma cópia ou levar para outro aparelho, toque em{" "}
            <strong>Exportar baralho</strong> na página do baralho, ou em{" "}
            <strong>Exportar todos</strong> em Meus baralhos. O arquivo baixado pode ser
            importado de novo em <strong>Importar arquivo</strong>.
          </p>
        </>
      ),
    },
    conta: {
      title: "Entrar e sair da conta",
      content: (
        <>
          <p className={styles.text}>
            Você não precisa de conta para usar o CardVoz: seus baralhos ficam guardados
            neste aparelho. Com uma conta, eles ficam guardados também na internet.
          </p>
          <ol className={styles.steps}>
            <li>
              Para criar sua conta, toque em <strong>Criar conta</strong> e escreva
              seu nome, seu e-mail e uma senha. Depois, entre com o mesmo e-mail e a
              mesma senha.
            </li>
            <li>
              Se preferir, toque em <strong>Entrar com Google</strong> e escolha sua
              conta. Na primeira vez, sua conta no CardVoz é criada sozinha.
            </li>
            <li>
              Marque <strong>Mostrar senha</strong> para conferir o que você digitou.
            </li>
            <li>
              Esqueceu a senha? Em <strong>Entrar</strong>, toque em{" "}
              <strong>Esqueci minha senha</strong>: chega um link no seu e-mail para criar
              uma nova.
            </li>
            <li>
              Ao criar a conta com senha, chega um e-mail com um link de confirmação.
              Confirmar não é obrigatório, mas permite entrar também com o Google na
              mesma conta. Se o link não chegar, peça outro no <strong>Perfil</strong>.
            </li>
            <li>
              No <strong>Perfil</strong>, <strong>Baixar meus dados</strong> salva tudo o
              que a conta guarda, e <strong>Excluir conta</strong> apaga a conta.
            </li>
            <li>
              Você continua conectado neste aparelho por até 30 dias, mesmo fechando o
              navegador.
            </li>
            <li>
              Sem internet, você continua estudando e editando. As alterações vão para
              a sua conta quando a conexão voltar.
            </li>
            <li>
              Se você tem baralhos neste aparelho, ao entrar o CardVoz pergunta se quer{" "}
              <strong>Levar para a conta</strong>. Se preferir depois, use o botão na
              página do baralho.
            </li>
            <li>
              Para sair, abra o <strong>Menu</strong> e toque em{" "}
              <strong>Sair da conta</strong>. No computador, essa opção fica no{" "}
              <strong>Perfil</strong>. Você escolhe se os baralhos continuam neste
              aparelho ou são apagados dele.
            </li>
          </ol>
          <p className={styles.text}>
            Se o Google mostrar um erro ao abrir o CardVoz de dentro de outro
            aplicativo, como o Instagram, abra o endereço no Chrome.
          </p>
        </>
      ),
    },
    instalar: {
      title: "Instalar no celular",
      content: (
        <>
          <p className={styles.text}>
            Instalado, o CardVoz abre direto da tela inicial, como um aplicativo, e
            funciona mesmo sem internet.
          </p>
          <ol className={styles.steps}>
            <li>
              No Android, abra o menu do Chrome (três pontos) e toque em{" "}
              <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong>.
            </li>
            <li>
              No iPhone, abra no Safari, toque em <strong>Compartilhar</strong> e depois
              em <strong>Adicionar à Tela de Início</strong>.
            </li>
          </ol>
        </>
      ),
    },
    teclado: {
      title: "Atalhos do teclado",
      content: (
        <>
          <p className={styles.text}>
            Vêm desligados porque o leitor de tela também usa essas teclas. Sem
            eles, use Tab e Enter nos botões.
          </p>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={shortcutsEnabled}
              onChange={(e) => setShortcutsEnabled(e.target.checked)}
            />
            <span>Usar atalhos de uma tecla no estudo</span>
          </label>
          <ul className={styles.shortcuts}>
            <li>
              <Kbd>Espaço</Kbd> <span>Ver resposta</span>
            </li>
            <li>
              <Kbd>1</Kbd> <span>Acertei</span>
            </li>
            <li>
              <Kbd>2</Kbd> <span>Errei</span>
            </li>
          </ul>
          <p className={styles.text}>
            No NVDA, os atalhos funcionam no modo de foco (NVDA + Espaço liga e
            desliga).
          </p>
        </>
      ),
    },
  };
  const order: SectionId[] = [current, ...SECTION_ORDER.filter((id) => id !== current)];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Como usar"
      footer={
        <Button variant="primary" size="md" onClick={onClose}>
          Entendi
        </Button>
      }
    >
      <p className={styles.intro}>
        O CardVoz funciona com o leitor de tela do seu aparelho (TalkBack ou NVDA). O
        assunto desta tela vem primeiro.
      </p>

      {/* Tudo aberto (pedido da cliente: nada de tocar duas vezes para ouvir).
          Cada assunto é um título, para o leitor de tela pular entre eles, e o
          da tela atual vem primeiro, também na ordem de leitura */}
      <div className={styles.sections}>
        {order.map((id) => (
          <section key={id} className={styles.section} aria-labelledby={`ajuda-${id}`}>
            <h3 id={`ajuda-${id}`} className={styles.sectionTitle}>
              {sections[id].title}
            </h3>
            {sections[id].content}
          </section>
        ))}
      </div>

      {/* Conferir a versão de qualquer tela, inclusive no app instalado */}
      <p className={styles.version}>{APP_VERSION}</p>
    </Dialog>
  );
}
