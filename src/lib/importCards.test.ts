import { describe, expect, it } from "vitest";
import { toExported } from "./exportDecks";
import { parseImportText, readImportFile } from "./importCards";
import { MAX_CARD_TEXT, MAX_CARDS_PER_IMPORT, MAX_DECK_TITLE } from "./limits";

const card = { question: "O que é?", answer: "Mitocôndria" };

describe("modelos de arquivo (public/modelos)", () => {
  it("os três formatos dão as mesmas fichas", async () => {
    const { readFileSync } = await import("node:fs");
    const read = (name: string) => parseImportText(readFileSync(`public/modelos/${name}`, "utf8"), name).cards;
    const txt = read("fichas-exemplo.txt");
    expect(txt).toHaveLength(3);
    expect(txt[0]).toEqual({ question: "Qual organela produz energia (ATP) na célula?", answer: "Mitocôndria" });
    expect(read("fichas-exemplo.csv")).toEqual(txt);
    expect(read("fichas-exemplo.json")).toEqual(txt);
  });
});

describe("codificação do arquivo", () => {
  it("lê o CSV do Excel em português (Windows-1252) com os acentos certos", async () => {
    // Nestes caracteres, o byte do Windows-1252 é o próprio código do caractere
    const bytes = Uint8Array.from("Pergunta;Resposta\r\nO que é?;Mitocôndria", (c) => c.charCodeAt(0));
    const result = await readImportFile(new File([bytes], "fichas.csv"));
    expect(result.cards).toEqual([card]);
  });

  it("lê o Texto Unicode do Excel (UTF-16 com marca no início)", async () => {
    const text = "O que é?\tMitocôndria";
    const bytes = new Uint8Array(2 + text.length * 2);
    bytes.set([0xff, 0xfe]);
    for (let i = 0; i < text.length; i++) bytes.set([text.charCodeAt(i) & 0xff, text.charCodeAt(i) >> 8], 2 + i * 2);
    const result = await readImportFile(new File([bytes], "fichas.txt"));
    expect(result.cards).toEqual([card]);
  });

  it("continua lendo UTF-8, com ou sem marca no início", async () => {
    const utf8 = new TextEncoder().encode("O que é?;Mitocôndria");
    expect((await readImportFile(new File([utf8], "fichas.txt"))).cards).toEqual([card]);
    const marked = new Uint8Array([0xef, 0xbb, 0xbf, ...utf8]);
    expect((await readImportFile(new File([marked], "fichas.txt"))).cards).toEqual([card]);
  });

  it("tira o caractere nulo, que a conta não consegue guardar", () => {
    expect(parseImportText("O que\u0000 é?;Mitoc\u0000ôndria", "fichas.txt").cards).toEqual([card]);
    // No JSON ele pode vir escrito como \u0000 e só aparece depois de ler
    const json = '[{"pergunta":"O que\\u0000 é?","resposta":"Mitocôndria"}]';
    expect(parseImportText(json, "fichas.json").cards).toEqual([card]);
  });
});

describe("limites da conta na importação", () => {
  const deckOf = (title: string, count: number) =>
    toExported({ title, cards: Array.from({ length: count }, (_, i) => ({ question: `p${i}`, answer: "r" })) });

  it("arquivo de Exportar todos com mais fichas que o limite no total volta, se cada baralho couber", () => {
    const perDeck = MAX_CARDS_PER_IMPORT * 0.6;
    const file = JSON.stringify([deckOf("A", perDeck), deckOf("B", perDeck)]);
    const result = parseImportText(file, "cardvoz-baralhos.json");
    expect(result.decks?.map((d) => d.cards.length)).toEqual([perDeck, perDeck]);
  });

  it("baralho sozinho acima do limite é recusado dizendo qual é", () => {
    const file = JSON.stringify([deckOf("Pequeno", 1), deckOf("Grande", MAX_CARDS_PER_IMPORT + 1)]);
    expect(() => parseImportText(file, "cardvoz-baralhos.json")).toThrow(/“Grande” tem 1001 fichas/);
    const lines = Array.from({ length: MAX_CARDS_PER_IMPORT + 1 }, (_, i) => `p${i};r`).join("\n");
    expect(() => parseImportText(lines, "fichas.txt")).toThrow(/tem 1001 fichas/);
  });

  it("ficha com texto acima do limite é recusada dizendo qual é e o que fazer", () => {
    const long = "x".repeat(MAX_CARD_TEXT + 1);
    expect(() => parseImportText(`Capital do Brasil?; Brasília\nResumo da aula; ${long}`, "fichas.txt")).toThrow(
      /A resposta da ficha 2 \(“Resumo da aula”\) tem mais de 5000 caracteres\. Divida o texto/
    );
    const file = JSON.stringify([deckOf("A", 1), { titulo: "B", fichas: [{ pergunta: long, resposta: "r" }] }]);
    expect(() => parseImportText(file, "x.json")).toThrow(/A pergunta da ficha 1 do baralho “B” \(“x{40}\.\.\.”\)/);
    // No limite exato passa
    const exact = "x".repeat(MAX_CARD_TEXT);
    expect(parseImportText(`p; ${exact}`, "fichas.txt").cards[0].answer).toHaveLength(MAX_CARD_TEXT);
  });

  it("nome de baralho do arquivo é cortado no limite da conta", () => {
    const longTitle = "t".repeat(MAX_DECK_TITLE + 50);
    const file = JSON.stringify([deckOf(longTitle, 1), deckOf("B", 1)]);
    const result = parseImportText(file, "x.json");
    expect(result.decks?.[0].title).toHaveLength(MAX_DECK_TITLE);
    expect(result.title).toHaveLength(MAX_DECK_TITLE);
  });
});

describe("leitura de TXT e CSV", () => {
  it("TXT que começa com colchete não é tratado como JSON", () => {
    const result = parseImportText("[ENEM 2020] Qual a capital do Brasil?; Brasília", "fichas.txt");
    expect(result.cards).toEqual([{ question: "[ENEM 2020] Qual a capital do Brasil?", answer: "Brasília" }]);
    // JSON num arquivo .txt continua sendo lido como JSON, e o JSON com erro continua avisando
    expect(parseImportText('[["p","r"]]', "fichas.txt").cards).toEqual([{ question: "p", answer: "r" }]);
    expect(() => parseImportText('[\n  { "pergunta": "p" "resposta": "r" }\n]', "fichas.txt")).toThrow(/JSON/);
  });

  it("CSV: aspas no meio do campo ficam no texto; em volta do campo, continuam valendo", () => {
    const csv = [
      'Quem escreveu "Dom Casmurro"?;Machado de Assis',
      'Quanto mede uma tela de 5" em cm?;12,7',
      '"Diga: a;b";"Ele disse ""oi"""',
    ].join("\n");
    expect(parseImportText(csv, "fichas.csv").cards).toEqual([
      { question: 'Quem escreveu "Dom Casmurro"?', answer: "Machado de Assis" },
      { question: 'Quanto mede uma tela de 5" em cm?', answer: "12,7" },
      { question: "Diga: a;b", answer: 'Ele disse "oi"' },
    ]);
  });

  it("CSV: aspa solta na primeira linha não esconde o separador", () => {
    const csv = 'Quanto mede uma tela de 5" em cm?;12,7\nCapital do Brasil?;Brasília';
    expect(parseImportText(csv, "fichas.csv").cards).toEqual([
      { question: 'Quanto mede uma tela de 5" em cm?', answer: "12,7" },
      { question: "Capital do Brasil?", answer: "Brasília" },
    ]);
  });
});
