import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, type DeckDetailResponse } from "@/lib/api";
import { findLocalDeck, listLocalDecks, saveLocalDeck, type LocalDeck } from "@/lib/local/decks";
import { MAX_CARDS_PER_IMPORT } from "@/lib/limits";
import { saveAccount } from "@/lib/local/account";
import { enqueue, pendingCount, readQueue } from "@/lib/local/queue";
import {
  convertCopiesToDevice,
  findDuplicate,
  leavePreviousAccount,
  relinkUnchanged,
  removeAccountCopies,
  transferDeck,
  uploadCandidates,
  type TransferApi,
} from "./transfer";
import { setActiveAccount } from "./index";

const USER = "u1";

// As transferências só gravam enquanto a conta continua ativa
beforeEach(() => setActiveAccount({ id: USER, name: "Ana", email: "ana@x.com" }));

function deck(id: string, change: Partial<LocalDeck> = {}): LocalDeck {
  const d: LocalDeck = {
    id,
    aliases: [],
    title: "Biologia",
    category: "Geral",
    description: null,
    sourceDeckId: null,
    createdAt: "2026-10-30T00:00:00Z",
    updatedAt: "2026-10-30T00:00:00Z",
    cards: ["a", "b", "c", "d", "e"].map((q, i) => ({
      id: `${id}-${q}`, question: q, answer: "r", displayOrder: i + 1, createdAt: "x",
    })),
    kind: "aparelho",
    account: null,
    editedOffAccount: false,
    upload: null,
    ...change,
  };
  saveLocalDeck(d);
  return d;
}

function remote(id: string, questions: string[], title = "Biologia"): DeckDetailResponse {
  return {
    id, slug: id, title, category: "Geral", cardCount: questions.length, createdAt: "x", updatedAt: "t",
    cards: questions.map((q, i) => ({ id: `${id}-r${i}`, deckId: id, question: q, answer: "r", displayOrder: i + 1, createdAt: "x" })),
  };
}

function fakeApi() {
  return {
    // A API devolve o baralho criado com o id pedido e as fichas na ordem enviada
    importDeck: vi.fn().mockImplementation(async (d: { id: string; title: string; cards: { question: string }[] }) =>
      remote(d.id, d.cards.map((c) => c.question), d.title)
    ),
    getDeck: vi.fn().mockResolvedValue(null),
    deleteDeck: vi.fn().mockResolvedValue(undefined),
  } satisfies Record<keyof TransferApi, unknown>;
}

const fromAccount = (remoteId: string) => ({ userId: USER, remoteId, remoteUpdatedAt: "t" });

describe("levar para a conta", () => {
  it("religa só os baralhos da mesma conta que não foram editados", () => {
    deck("r1", { account: fromAccount("r1") });
    deck("r2", { account: fromAccount("r2"), editedOffAccount: true });
    deck("r3", { account: { ...fromAccount("r3"), userId: "outra" } });
    deck("l1");

    expect(relinkUnchanged(USER)).toBe(1);
    expect(findLocalDeck("r1")?.kind).toBe("conta");
    expect(uploadCandidates(USER).map((d) => d.id).sort()).toEqual(["l1", "r2", "r3"]);
  });

  it("acha repetido pela origem e pelo nome, sem diferenciar maiúsculas", () => {
    const edited = deck("r2", { account: fromAccount("r2"), editedOffAccount: true });
    expect(findDuplicate(edited, USER)).toMatchObject({ remoteId: "r2" });

    deck("c1", { kind: "conta", account: fromAccount("c1"), title: "Biologia" });
    const local = deck("l1", { title: "biologia " });
    expect(findDuplicate(local, USER)).toMatchObject({ remoteId: "c1", remoteTitle: "Biologia" });

    const other = deck("l2", { title: "Química" });
    expect(findDuplicate(other, USER)).toBeNull();
  });

  it("leva o baralho numa chamada e vira cópia da conta", async () => {
    const local = deck("l1");
    const api = fakeApi();

    await transferDeck(local, "levar", USER, api, null);

    expect(api.importDeck).toHaveBeenCalledTimes(1);
    const sent = api.importDeck.mock.calls[0][0];
    expect(sent.cards.map((c: { question: string }) => c.question)).toEqual(["a", "b", "c", "d", "e"]);
    // Id novo: o do aparelho pode ser o de um baralho que já existe na conta
    expect(sent.id).not.toBe("l1");
    const moved = findLocalDeck("l1");
    expect(moved?.id).toBe(sent.id);
    expect(moved?.kind).toBe("conta");
    expect(moved?.aliases).toContain("l1");
  });

  it("leva os acertos e erros estudados sem login", async () => {
    const local = deck("l1");
    saveLocalDeck({
      ...local,
      cards: local.cards.map((c, i) =>
        i === 0 ? { ...c, correctCount: 2, incorrectCount: 1, lastAnsweredAt: "t", lastWasCorrect: false } : c
      ),
    });
    const api = fakeApi();
    await transferDeck(findLocalDeck("l1")!, "levar", USER, api, null);
    const cards = api.importDeck.mock.calls[0][0].cards;
    expect(cards[0]).toMatchObject({ question: "a", correctCount: 2, incorrectCount: 1, lastWasCorrect: false });
    expect(cards[1]).not.toHaveProperty("correctCount");
  });

  it("resposta perdida: tenta de novo com o mesmo id, sem duplicar", async () => {
    const local = deck("l1");
    const api = fakeApi();
    api.importDeck.mockRejectedValueOnce(new ApiError(0, "resposta perdida"));
    await expect(transferDeck(local, "levar", USER, api, null)).rejects.toThrow();
    const firstId = api.importDeck.mock.calls[0][0].id;
    expect(findLocalDeck("l1")?.upload).toEqual({ remoteId: firstId });

    await transferDeck(findLocalDeck("l1")!, "levar", USER, api, null);
    expect(api.importDeck.mock.calls[1][0].id).toBe(firstId);
    expect(findLocalDeck(firstId)?.kind).toBe("conta");
  });

  it("manter os dois leva com o nome do aparelho", async () => {
    const local = deck("l1");
    const api = fakeApi();
    await transferDeck(local, "manterDois", USER, api, { remoteId: "c1", remoteTitle: "Biologia" });
    expect(api.importDeck.mock.calls[0][0].title).toBe("Biologia (do aparelho)");
  });

  it("ficar com o do aparelho apaga o da conta antes de levar", async () => {
    deck("c1", { kind: "conta", account: fromAccount("c1") });
    const local = deck("l1");
    const api = fakeApi();
    await transferDeck(local, "ficarAparelho", USER, api, { remoteId: "c1", remoteTitle: "Biologia" });
    expect(api.deleteDeck).toHaveBeenCalledWith("c1");
    expect(api.deleteDeck.mock.invocationCallOrder[0]).toBeLessThan(api.importDeck.mock.invocationCallOrder[0]);
    expect(findLocalDeck("c1")).toBeNull();
  });

  it("ficar com o da conta descarta o do aparelho", async () => {
    const local = deck("l1");
    const api = fakeApi();
    api.getDeck.mockResolvedValue(remote("c1", ["x"]));
    await transferDeck(local, "ficarConta", USER, api, { remoteId: "c1", remoteTitle: "Biologia" });
    expect(findLocalDeck("l1")).toBeNull();
    expect(findLocalDeck("c1")?.kind).toBe("conta");
    expect(api.importDeck).not.toHaveBeenCalled();
  });
});

describe("sair da conta", () => {
  it("manter: as cópias viram do aparelho; as com alteração pendente ficam marcadas", () => {
    deck("c1", { kind: "conta", account: fromAccount("c1") });
    deck("c2", { kind: "conta", account: fromAccount("c2") });
    enqueue(USER, { type: "renomearBaralho", deckId: "c2", title: "x" });

    convertCopiesToDevice(USER);

    expect(findLocalDeck("c1")).toMatchObject({ kind: "aparelho", editedOffAccount: false, account: { remoteId: "c1" } });
    expect(findLocalDeck("c2")?.editedOffAccount).toBe(true);
    expect(pendingCount(USER)).toBe(0);
  });

  it("apagar: some com as cópias, mas guarda o que nunca chegou à conta", () => {
    deck("c1", { kind: "conta", account: fromAccount("c1") });
    deck("novo-offline", { kind: "conta", account: { userId: USER, remoteId: "", remoteUpdatedAt: null } });
    deck("l1");

    removeAccountCopies(USER);

    expect(listLocalDecks().map((d) => d.id).sort()).toEqual(["l1", "novo-offline"]);
    expect(findLocalDeck("novo-offline")).toMatchObject({ kind: "aparelho", account: null });
  });
});

describe("oferecer levar ao entrar", () => {
  it("a marca de login vale uma vez só", async () => {
    const { markOfferTransfer, takeOfferTransfer } = await import("./transfer");
    expect(takeOfferTransfer()).toBe(false);
    markOfferTransfer();
    expect(takeOfferTransfer()).toBe(true);
    expect(takeOfferTransfer()).toBe(false);
  });
});

describe("sair da conta: estudo pendente", () => {
  it("um estudo pendente não conta como edição do baralho", () => {
    deck("c1", { kind: "conta", account: fromAccount("c1") });
    enqueue(USER, { type: "estudo", deckId: "c1", startedAt: "a", completedAt: "b", answers: [] });
    convertCopiesToDevice(USER);
    expect(findLocalDeck("c1")?.editedOffAccount).toBe(false);
  });
});

describe("retomadas e motivo da saída", () => {


  it("guarda se a saída foi pela pessoa ou pelo fim da sessão", async () => {
    const { leaveReason } = await import("./transfer");
    deck("c1", { kind: "conta", account: fromAccount("c1") });
    convertCopiesToDevice(USER, "manual");
    expect(leaveReason()).toBe("manual");
    convertCopiesToDevice(USER, "sessao");
    expect(leaveReason()).toBe("sessao");
  });
});

describe("levar para a conta: tentativa anterior", () => {
  it("baralho editado depois de uma tentativa sem resposta fica como está no aparelho", async () => {
    // A conta guardou a, b, c, d, e na primeira vez; depois, "e" foi trocada por "f"
    const local = deck("l1", { upload: { remoteId: "R" } });
    const edited = { ...local, cards: [...local.cards.slice(0, 4), { ...local.cards[4], id: "l1-f", question: "f" }] };
    saveLocalDeck(edited);
    const api = fakeApi();
    api.importDeck.mockResolvedValue(remote("R", ["a", "b", "c", "d", "e"]));

    await transferDeck(edited, "levar", USER, api, null);

    const copy = findLocalDeck("R");
    expect(copy?.kind).toBe("conta");
    expect(copy?.cards.map((c) => c.question)).toEqual(["a", "b", "c", "d", "f"]);
    expect(copy?.cards[0].id).toBe("R-r0");
    expect(readQueue(USER).map((i) => i.type).sort()).toEqual(["criarFicha", "excluirFicha"]);
  });

  it("estudo feito sem login num baralho da conta vai para a fila ao religar", () => {
    deck("r1", {
      account: fromAccount("r1"),
      offAccountStudies: [{ startedAt: "a", completedAt: "b", answers: [{ cardId: "r1-a", wasCorrect: true, answeredAt: "b" }] }],
    });

    relinkUnchanged(USER);

    expect(readQueue(USER)).toMatchObject([{ type: "estudo", deckId: "r1", answers: [{ cardId: "r1-a" }] }]);
    expect(findLocalDeck("r1")?.offAccountStudies).toBeUndefined();
  });
});

describe("correções da auditoria", () => {
  it("estudo que não chegou à conta fica guardado ao sair mantendo e volta para a fila ao entrar", () => {
    deck("c1", { kind: "conta", account: fromAccount("c1") });
    enqueue(USER, {
      type: "estudo", deckId: "c1", startedAt: "a", completedAt: "b",
      answers: [{ cardId: "c1-a", wasCorrect: true, answeredAt: "b" }],
    });

    convertCopiesToDevice(USER);
    expect(pendingCount(USER)).toBe(0);
    expect(findLocalDeck("c1")?.offAccountStudies).toHaveLength(1);

    // Ao entrar de novo, o baralho é religado e o estudo vai para a conta
    relinkUnchanged(USER);
    expect(readQueue(USER)).toMatchObject([{ type: "estudo", deckId: "c1", answers: [{ cardId: "c1-a" }] }]);
  });

  it("outra conta entra sem a anterior ter saído: os baralhos da anterior viram do aparelho", () => {
    saveAccount({ id: USER, name: "Ana", email: "ana@x.com" });
    deck("c1", { kind: "conta", account: fromAccount("c1") });
    enqueue(USER, { type: "renomearBaralho", deckId: "c1", title: "x" });

    // A mesma conta de novo (renovação da sessão): nada muda
    leavePreviousAccount(USER);
    expect(findLocalDeck("c1")?.kind).toBe("conta");
    expect(pendingCount(USER)).toBe(1);

    leavePreviousAccount("u2");
    // Deixa de ser cópia de uma conta que não está ativa; a alteração não enviada
    // fica marcada para a dona decidir quando voltar
    expect(findLocalDeck("c1")).toMatchObject({ kind: "aparelho", editedOffAccount: true });
    expect(pendingCount(USER)).toBe(0);
  });

  it("baralho com mais fichas do que cabem num pedido: leva as primeiras e o resto vai pela fila", async () => {
    const cards = Array.from({ length: MAX_CARDS_PER_IMPORT + 2 }, (_, i) => ({
      id: `l1-${i}`, question: `q${i}`, answer: "r", displayOrder: i + 1, createdAt: "x",
    }));
    const local = deck("l1", { cards, offAccountStudies: [{ startedAt: "a", completedAt: "b", answers: [] }] });
    const api = fakeApi();

    await transferDeck(local, "levar", USER, api, null);

    const sent = api.importDeck.mock.calls[0][0];
    expect(sent.cards).toHaveLength(MAX_CARDS_PER_IMPORT);
    const copy = findLocalDeck(sent.id);
    expect(copy?.kind).toBe("conta");
    // O histórico já foi nas fichas: os estudos guardados não podem ir de novo depois
    expect(copy?.offAccountStudies).toBeUndefined();
    expect(copy?.cards).toHaveLength(MAX_CARDS_PER_IMPORT + 2);
    expect(readQueue(USER)).toMatchObject([
      { type: "criarFicha", deckId: sent.id, question: `q${MAX_CARDS_PER_IMPORT}` },
      { type: "criarFicha", deckId: sent.id, question: `q${MAX_CARDS_PER_IMPORT + 1}` },
    ]);
  });

  it("ficar com o da conta quando a conta já não tem o baralho: o do aparelho não some", async () => {
    const local = deck("c1", { account: fromAccount("c1"), editedOffAccount: true });
    const api = fakeApi();
    // Sem internet: nada é apagado antes de a conta responder
    api.getDeck.mockRejectedValueOnce(new ApiError(0, "sem internet"));
    await expect(transferDeck(local, "ficarConta", USER, api, { remoteId: "c1", remoteTitle: "Biologia" })).rejects.toThrow();
    expect(findLocalDeck("c1")?.cards).toHaveLength(5);

    // Excluído da conta em outro aparelho (getDeck devolve null): vai para a conta
    await transferDeck(local, "ficarConta", USER, api, { remoteId: "c1", remoteTitle: "Biologia" });
    const sent = api.importDeck.mock.calls[0][0];
    expect(findLocalDeck(sent.id)).toMatchObject({ kind: "conta", title: "Biologia" });
    expect(findLocalDeck(sent.id)?.cards).toHaveLength(5);
  });
});
