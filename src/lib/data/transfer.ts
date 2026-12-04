/**
 * Levar baralhos do aparelho para a conta, decidir repetidos e o que acontece
 * com as cópias ao sair. As telas (diálogos) ficam em components/AccountTransfer
 * e components/LogoutDialog.
 */
import { ApiError, type DeckDetailResponse } from "@/lib/api";
import { MAX_CARDS_PER_IMPORT } from "@/lib/limits";
import { getSavedAccount } from "@/lib/local/account";
import {
  findLocalDeck,
  fromApiDeck,
  listLocalDecks,
  removeLocalDeck,
  saveLocalDeck,
  updateLocalDeck,
  type LocalDeck,
} from "@/lib/local/decks";
import {
  clearQueue,
  enqueue,
  hasEditsPendingFor,
  languagesInput,
  readQueue,
  reconcileCreated,
} from "@/lib/local/queue";
import { readJson, writeJson } from "@/lib/local/storage";
import { statsPayload } from "@/lib/studyStats";
import { isCurrentAccount, setActiveAccount } from "./index";

export type TransferApi = Pick<
  typeof import("@/lib/api"),
  "importDeck" | "getDeck" | "deleteDeck"
>;

/** Baralho da conta que "repete" um do aparelho (mesma origem ou mesmo nome). */
export type Duplicate = { remoteId: string; remoteTitle: string } | null;

export type Choice = "levar" | "ficarAparelho" | "ficarConta" | "manterDois";

/** Baralhos que vieram desta conta e não mudaram fora dela voltam a ser da conta, sem perguntar. */
export function relinkUnchanged(userId: string): number {
  let count = 0;
  for (const deck of listLocalDecks()) {
    if (deck.kind === "aparelho" && deck.account?.userId === userId && !deck.editedOffAccount) {
      // O que foi estudado sem login vai para a conta como estudo comum
      for (const study of deck.offAccountStudies ?? []) {
        enqueue(userId, { type: "estudo", deckId: deck.id, ...study });
      }
      updateLocalDeck(deck.id, (d) => ({ ...d, kind: "conta", offAccountStudies: undefined }));
      count++;
    }
  }
  return count;
}

/** O que sobra para oferecer ao entrar: tudo que é só do aparelho. */
export function uploadCandidates(_userId: string): LocalDeck[] {
  return listLocalDecks().filter((d) => d.kind === "aparelho");
}

const normalize = (title: string) => title.trim().toLocaleLowerCase("pt-BR");

export function findDuplicate(local: LocalDeck, userId: string): Duplicate {
  // Veio desta conta e foi editado depois de sair: o original ainda está na conta
  if (local.account?.userId === userId && local.account.remoteId) {
    return { remoteId: local.account.remoteId, remoteTitle: local.title };
  }
  const sameName = listLocalDecks().find(
    (d) => d.kind === "conta" && d.account?.userId === userId && normalize(d.title) === normalize(local.title)
  );
  return sameName ? { remoteId: sameName.id, remoteTitle: sameName.title } : null;
}

/** Troca o baralho do aparelho pela versão que acabou de chegar na conta. */
function replaceWithRemote(local: LocalDeck, remote: DeckDetailResponse, userId: string) {
  // A pessoa saiu da conta enquanto o envio terminava: não traz a conta de volta ao aparelho
  if (!isCurrentAccount(userId)) return;
  // O id antigo continua abrindo o baralho, a não ser que ele seja o id de um baralho da conta
  const keepOld = local.id !== local.account?.remoteId;
  const aliases = keepOld ? [...local.aliases, local.id] : local.aliases;
  removeLocalDeck(local.id);
  // O idioma escolhido no aparelho (foi junto no envio)
  saveLocalDeck({
    ...fromApiDeck(remote, userId),
    aliases,
    questionLang: local.questionLang ?? null,
    answerLang: local.answerLang ?? null,
  });
}

async function upload(local: LocalDeck, title: string, userId: string, api: TransferApi) {
  const cards = [...local.cards].sort((a, b) => a.displayOrder - b.displayOrder);
  // Id do baralho na conta, guardado antes do envio: se a resposta se perder, a
  // próxima tentativa manda o mesmo id e a API devolve o baralho já criado, sem
  // duplicar. Não usa o id do aparelho: num baralho que veio de uma conta, ele é o
  // id de um baralho que já existe
  const remoteId = local.upload?.remoteId || crypto.randomUUID();
  updateLocalDeck(local.id, (d) => ({ ...d, upload: { remoteId } }));
  const created = await api.importDeck({
    id: remoteId,
    title,
    category: local.category,
    ...languagesInput(local.questionLang, local.answerLang),
    // O histórico estudado sem login vai junto, para não recomeçar do zero. A API aceita
    // até MAX_CARDS_PER_IMPORT por pedido: as que passam disso faltam na resposta e a
    // conferência abaixo as põe na fila, uma a uma
    cards: cards
      .slice(0, MAX_CARDS_PER_IMPORT)
      .map((c) => ({ question: c.question, answer: c.answer, ...statsPayload(c) })),
  });

  // A pessoa saiu da conta enquanto o envio terminava: não traz a conta de volta ao aparelho
  if (!isCurrentAccount(userId)) return;
  // Compara com o baralho como está agora: uma tentativa anterior (resposta perdida,
  // ou um envio pela metade de antes da 0.11) devolve o que a conta guardou naquela
  // vez, sem as edições feitas depois. As diferenças vão para a fila
  const fresh = findLocalDeck(local.id) ?? local;
  const sorted = [...fresh.cards].sort((a, b) => a.displayOrder - b.displayOrder);
  const { ids, changed } = reconcileCreated(userId, created, {
    title,
    questionLang: fresh.questionLang,
    answerLang: fresh.answerLang,
    cards: sorted.map((c) => ({ localId: c.id, question: c.question, answer: c.answer, ...statsPayload(c) })),
  });
  if (!changed) {
    replaceWithRemote(fresh, created, userId);
    return;
  }
  // Fica com o conteúdo do aparelho, já como cópia da conta: as fichas que a conta
  // tem passam a usar o id dela, e as outras esperam a fila
  const keepOld = fresh.id !== fresh.account?.remoteId && fresh.id !== created.id;
  removeLocalDeck(fresh.id);
  saveLocalDeck({
    ...fresh,
    id: created.id,
    title,
    aliases: keepOld ? [...fresh.aliases, fresh.id] : fresh.aliases,
    kind: "conta",
    account: { userId, remoteId: created.id, remoteUpdatedAt: created.updatedAt ?? null },
    editedOffAccount: false,
    upload: null,
    // Já foram junto, no histórico das fichas: religar de novo os contaria duas vezes
    offAccountStudies: undefined,
    cards: fresh.cards.map((c) => {
      const remoteId = ids.get(c.id);
      return remoteId ? { ...c, id: remoteId, aliases: [...(c.aliases ?? []), c.id] } : c;
    }),
  });
}

export async function transferDeck(
  local: LocalDeck,
  choice: Choice,
  userId: string,
  api: TransferApi,
  duplicate: Duplicate
): Promise<void> {
  switch (choice) {
    case "levar":
      return upload(local, local.title, userId, api);

    case "manterDois":
      return upload(local, `${local.title} (do aparelho)`, userId, api);

    case "ficarAparelho": {
      if (duplicate) {
        try {
          await api.deleteDeck(duplicate.remoteId);
        } catch (error) {
          // Já não existe na conta: segue levando o do aparelho
          if (!(error instanceof ApiError && error.status === 404)) throw error;
        }
        const copy = findLocalDeck(duplicate.remoteId);
        if (copy && copy.id === duplicate.remoteId && copy.kind === "conta") removeLocalDeck(copy.id);
      }
      return upload(findLocalDeck(local.id) ?? local, local.title, userId, api);
    }

    case "ficarConta": {
      // Busca antes de apagar o do aparelho: se a conta já não tem o baralho (excluído
      // em outro aparelho), este é o único que existe e vai para a conta em vez de sumir
      const remote = duplicate ? await api.getDeck(duplicate.remoteId) : null;
      if (duplicate && !remote) return upload(local, local.title, userId, api);
      removeLocalDeck(local.id);
      if (remote) saveLocalDeck(fromApiDeck(remote, userId));
      return;
    }
  }
}

const LEAVE_KEY = "cardvoz.motivoSaida.v1";
export type LeaveReason = "manual" | "sessao";

const isReason = (v: unknown): v is LeaveReason => v === "manual" || v === "sessao";

/** Como os baralhos da conta viraram do aparelho: a pessoa saiu ou a sessão terminou. */
export function leaveReason(): LeaveReason | null {
  return readJson<LeaveReason | null>(LEAVE_KEY, null, isReason);
}

/** Sair mantendo: as cópias viram baralhos do aparelho, livres para editar sem login. */
export function convertCopiesToDevice(userId: string, reason: LeaveReason = "manual"): void {
  try {
    writeJson(LEAVE_KEY, reason);
  } catch {}
  const queued = readQueue(userId);
  for (const deck of listLocalDecks()) {
    if (deck.kind !== "conta" || deck.account?.userId !== userId) continue;
    const neverSent = !deck.account.remoteId;
    // Alterações que não chegaram à conta já estão aplicadas aqui: na volta, a pessoa decide
    const pending = hasEditsPendingFor(userId, deck.id);
    // Estudo que não chegou à conta: fica guardado no baralho e volta para a fila quando
    // ele for religado (relinkUnchanged). Sem isso, a cópia da conta chegaria por cima e
    // apagaria os acertos e erros. Baralho editado ou nunca enviado leva o histórico
    // nas próprias fichas, ao ser levado para a conta
    const studies =
      neverSent || pending
        ? []
        : queued.flatMap((i) =>
            i.type === "estudo" && i.deckId === deck.id
              ? [{ startedAt: i.startedAt, completedAt: i.completedAt, answers: i.answers.slice(i.sentAnswers ?? 0) }]
              : []
          );
    updateLocalDeck(deck.id, (d) => ({
      ...d,
      kind: "aparelho",
      account: neverSent ? null : d.account,
      editedOffAccount: pending && !neverSent,
      ...(studies.length > 0 ? { offAccountStudies: [...(d.offAccountStudies ?? []), ...studies] } : {}),
    }));
  }
  clearQueue();
}

/**
 * Outra conta entrou sem a anterior ter saído (a sessão dela estava em erro ou ainda
 * sendo conferida): os baralhos da anterior viram do aparelho, como no fim de sessão.
 * Sem isso ficariam na lista como cópias de uma conta que não está mais ativa, e a
 * fila dela seria apagada pela primeira alteração da conta nova.
 */
export function leavePreviousAccount(nextUserId: string): void {
  const previous = getSavedAccount();
  if (!previous || previous.id === nextUserId) return;
  // Como no "Sair da conta": primeiro desliga a conta, para uma sincronização dela
  // ainda em andamento parar de gravar
  setActiveAccount(null);
  convertCopiesToDevice(previous.id, "sessao");
}

/** Sair apagando: as cópias saem do aparelho (continuam na conta). */
export function removeAccountCopies(userId: string): void {
  for (const deck of listLocalDecks()) {
    if (deck.kind !== "conta" || deck.account?.userId !== userId) continue;
    if (deck.account.remoteId) {
      removeLocalDeck(deck.id);
    } else {
      // Criado sem internet e nunca enviado: só existe aqui, então não é apagado
      updateLocalDeck(deck.id, (d) => ({ ...d, kind: "aparelho", account: null }));
    }
  }
  clearQueue();
}

// --- Pergunta ao entrar -------------------------------------------------------

const OFFER_KEY = "cardvoz.oferecerLevar";

/**
 * Marca que a pessoa acabou de entrar (senha, cadastro ou Google). Restaurar a
 * sessão ao abrir o site não conta: a pergunta aparece uma vez por login.
 */
export function markOfferTransfer(): void {
  try {
    sessionStorage.setItem(OFFER_KEY, "1");
  } catch {}
}

export function takeOfferTransfer(): boolean {
  try {
    const marked = sessionStorage.getItem(OFFER_KEY) === "1";
    sessionStorage.removeItem(OFFER_KEY);
    return marked;
  } catch {
    return false;
  }
}

// Pedido de levar vindo de uma página (botão no baralho), atendido pelo AccountTransfer
const REQUEST_EVENT = "cardvoz:levar";

export function requestTransfer(deckIds: string[]): void {
  window.dispatchEvent(new CustomEvent(REQUEST_EVENT, { detail: deckIds }));
}

export function onTransferRequest(listener: (deckIds: string[]) => void): () => void {
  const handler = (event: Event) => listener((event as CustomEvent<string[]>).detail);
  window.addEventListener(REQUEST_EVENT, handler);
  return () => window.removeEventListener(REQUEST_EVENT, handler);
}
