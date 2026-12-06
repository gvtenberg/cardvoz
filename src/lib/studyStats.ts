/**
 * Acertos, erros e revisão espaçada de cada ficha e do baralho.
 *
 * Cada ficha guarda quantas vezes foi respondida com "Acertei" e com "Errei",
 * a resposta mais recente e a revisão espaçada, no estilo do Anki (algoritmo
 * SM-2 com duas respostas: "Acertei" vale como "Bom" e "Errei" como "De novo"):
 * - "Acertei" numa ficha nova ou errada marca a revisão para daqui a 1 dia;
 * - "Acertei" numa ficha em revisão multiplica o intervalo pela facilidade da
 *   ficha (começa em 2,5: 1 dia, 3, 8, 20, 50, 125... até 1 ano);
 * - "Errei" volta a ficha para revisar na hora e, se ela estava em revisão,
 *   baixa a facilidade em 0,2 (mínimo 1,3).
 * O "Estudar" traz só as fichas da vez (studyCards): as novas, as erradas e as que têm
 * a revisão marcada para hoje ou antes. É o que faz a revisão espaçada aparecer para
 * quem usa: ficha acertada some da rodada até o dia de voltar.
 * A API faz a mesma conta (Card.RecordAnswer), com os mesmos casos de teste:
 * mude as duas juntas. Só inteiros (milissegundos e milésimos), para o
 * resultado ser igual em JavaScript e em C#.
 */

export interface CardStats {
  correctCount?: number;
  incorrectCount?: number;
  /** Quando a ficha foi respondida pela última vez (ISO); ausente = nunca */
  lastAnsweredAt?: string | null;
  lastWasCorrect?: boolean | null;
  /** Quando a ficha volta para a rodada do "Estudar" (ISO); ausente = nunca estudada */
  nextReviewAt?: string | null;
  /** Revisão espaçada: facilidade em milésimos (2500 = 2,5); ausente = 2500 */
  reviewEase?: number;
}

export const DEFAULT_REVIEW_EASE = 2500;
export const MIN_REVIEW_EASE = 1300;
/** Quanto a facilidade cai quando a pessoa erra uma ficha que estava em revisão */
const LAPSE_EASE_PENALTY = 200;
/** Nenhuma ficha fica mais de 1 ano sem voltar */
const MAX_REVIEW_INTERVAL_DAYS = 365;
const DAY = 24 * 60 * 60 * 1000;

/** Data + espera. Data inválida (dado estragado no aparelho) fica como está, sem quebrar a tela. */
function addMs(iso: string, ms: number): string {
  const time = Date.parse(iso);
  return Number.isNaN(time) ? iso : new Date(time + ms).toISOString();
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** Divisão de inteiros positivos arredondada para o mais próximo (meio para cima), sem erro de ponto flutuante. */
function roundDiv(a: number, b: number): number {
  const n = a + b / 2;
  return (n - (n % b)) / b;
}

export interface ReviewState {
  /** Intervalo em vigor, em dias (0 = nova, ou errada da última vez) */
  intervalDays: number;
  ease: number;
  nextReviewAt: string | null;
}

/**
 * Intervalo, facilidade e próxima revisão da ficha. O intervalo não é guardado:
 * são os dias entre a última resposta e a próxima revisão. Assim as fichas das
 * versões anteriores (caixa de Leitner) continuam de onde estavam, e as que só
 * têm a última resposta ganham o que dá para deduzir: errou = revisar na hora;
 * acertou = 1 dia.
 */
export function reviewState(card: CardStats): ReviewState {
  const rawEase = Number.isFinite(card.reviewEase) ? Math.round(card.reviewEase!) : DEFAULT_REVIEW_EASE;
  const ease = clamp(rawEase, MIN_REVIEW_EASE, DEFAULT_REVIEW_EASE);
  if (!card.lastAnsweredAt || typeof card.lastWasCorrect !== "boolean") {
    return { intervalDays: 0, ease, nextReviewAt: card.nextReviewAt ?? null };
  }
  if (!card.lastWasCorrect) return { intervalDays: 0, ease, nextReviewAt: card.nextReviewAt ?? card.lastAnsweredAt };

  const span = card.nextReviewAt ? Date.parse(card.nextReviewAt) - Date.parse(card.lastAnsweredAt) : NaN;
  // Quem acertou por último tem pelo menos 1 dia de intervalo
  const intervalDays = span > 0 ? clamp(roundDiv(span, DAY), 1, MAX_REVIEW_INTERVAL_DAYS) : 1;
  return { intervalDays, ease, nextReviewAt: card.nextReviewAt ?? addMs(card.lastAnsweredAt, intervalDays * DAY) };
}

/** Intervalo depois de um "Acertei" dado em `answeredAt`. */
function nextIntervalDays(state: ReviewState, lastAnsweredAt: string | null | undefined, answeredAt: string): number {
  // Ficha nova, ou errada da última vez: volta amanhã
  if (state.intervalDays <= 0) return 1;

  const at = Date.parse(answeredAt);
  const due = state.nextReviewAt ? Date.parse(state.nextReviewAt) : NaN;
  let next: number;
  if (at >= due) {
    // Na data ou atrasada: metade do atraso conta como intervalo cumprido,
    // e o intervalo sempre cresce pelo menos 1 dia
    next = Math.max(state.intervalDays + 1, roundDiv((2 * state.intervalDays * DAY + (at - due)) * state.ease, 2000 * DAY));
  } else {
    // Antes da data (ex.: "Estudar" com todas as fichas): conta só o tempo que
    // passou desde a última resposta, e o intervalo não encolhe. Estudar a
    // mesma ficha todo dia não a empurra para daqui a meses
    const elapsed = lastAnsweredAt ? at - Date.parse(lastAnsweredAt) : NaN;
    next = Math.max(state.intervalDays, elapsed > 0 ? roundDiv(elapsed * state.ease, 1000 * DAY) : 0);
  }
  return Math.min(next, MAX_REVIEW_INTERVAL_DAYS);
}

/** Soma uma resposta na ficha e recalcula a revisão. */
function answerCard<T extends CardStats>(card: T, wasCorrect: boolean, answeredAt: string): T {
  const counted = {
    ...card,
    correctCount: (card.correctCount ?? 0) + (wasCorrect ? 1 : 0),
    incorrectCount: (card.incorrectCount ?? 0) + (wasCorrect ? 0 : 1),
  };
  // Resposta antiga (de outro aparelho, por ex.) não troca a mais recente nem a revisão
  if (card.lastAnsweredAt && Date.parse(answeredAt) < Date.parse(card.lastAnsweredAt)) return counted;

  const state = reviewState(card);
  let intervalDays = 0;
  let ease = state.ease;
  if (wasCorrect) {
    intervalDays = nextIntervalDays(state, card.lastAnsweredAt, answeredAt);
  } else if (state.intervalDays > 0) {
    // Só o erro de uma ficha que estava em revisão a deixa mais difícil;
    // errar de novo antes de acertar não baixa a facilidade outra vez
    ease = Math.max(MIN_REVIEW_EASE, ease - LAPSE_EASE_PENALTY);
  }
  return {
    ...counted,
    lastAnsweredAt: answeredAt,
    lastWasCorrect: wasCorrect,
    reviewEase: ease,
    // Errou: 0 dias, volta a ser ficha da vez na hora
    nextReviewAt: addMs(answeredAt, intervalDays * DAY),
  };
}

/** Fim do dia de `now`, no horário do aparelho. */
function endOfDay(now: number): number {
  const day = new Date(now);
  day.setHours(23, 59, 59, 999);
  return day.getTime();
}

/**
 * Fichas da vez, na ordem do baralho: é a rodada do "Estudar". Entram as que nunca
 * foram estudadas e as que têm a revisão marcada para hoje ou antes (a errada entra na
 * hora). Vale o dia, e não a hora, como no Anki: quem estudou ontem às 20h encontra as
 * fichas hoje de manhã, sem esperar dar 20h. Data estragada no aparelho também entra:
 * do contrário a ficha nunca mais apareceria.
 */
export function studyCards<T extends CardStats>(cards: T[], now = Date.now()): T[] {
  const limit = endOfDay(now);
  return cards.filter((c) => {
    const next = reviewState(c).nextReviewAt;
    return next === null || !(Date.parse(next) > limit);
  });
}

/**
 * Quando a próxima ficha volta, para a tela dizer: "amanhã", "em 3 dias", "em 12 de
 * dezembro". null = nenhuma ficha esperando (baralho nunca estudado, ou todas da vez).
 */
export function nextReviewWhen(cards: CardStats[], now = Date.now()): string | null {
  const limit = endOfDay(now);
  let next = Infinity;
  for (const c of cards) {
    const at = Date.parse(reviewState(c).nextReviewAt ?? "");
    if (at > limit && at < next) next = at;
  }
  if (next === Infinity) return null;
  const days = Math.round((endOfDay(next) - limit) / DAY);
  if (days <= 1) return "amanhã";
  if (days < 7) return `em ${days} dias`;
  return `em ${new Date(next).toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}`;
}

export interface StudyAnswer {
  cardId: string;
  wasCorrect: boolean;
  answeredAt: string;
}

/** Soma as respostas de uma rodada nas fichas, da mais antiga para a mais nova (as não respondidas ficam iguais). */
export function applyAnswers<T extends CardStats & { id: string; aliases?: string[] }>(
  cards: T[],
  answers: StudyAnswer[]
): T[] {
  return cards.map((card) => {
    const mine = answers.filter((a) => a.cardId === card.id || card.aliases?.includes(a.cardId));
    if (mine.length === 0) return card;
    return [...mine]
      .sort((a, b) => Date.parse(a.answeredAt) - Date.parse(b.answeredAt))
      .reduce((current, a) => answerCard(current, a.wasCorrect, a.answeredAt), card);
  });
}

/** Fichas cuja resposta mais recente foi "Errei", na ordem do baralho. */
export function missedCards<T extends CardStats>(cards: T[]): T[] {
  return cards.filter((c) => c.lastWasCorrect === false);
}

export interface DeckStats {
  correct: number;
  incorrect: number;
  /** Fichas respondidas pelo menos uma vez */
  studiedCards: number;
  /** Fichas que a pessoa errou na última vez */
  missed: number;
  /** Fichas da vez: as que o "Estudar" traz agora (novas, erradas e as da data de revisão) */
  due: number;
  /** Quando a próxima ficha volta ("amanhã", "em 3 dias"...); null = nenhuma esperando */
  next: string | null;
}

export function deckStats(cards: CardStats[], now = Date.now()): DeckStats {
  let correct = 0;
  let incorrect = 0;
  let studiedCards = 0;
  for (const c of cards) {
    correct += c.correctCount ?? 0;
    incorrect += c.incorrectCount ?? 0;
    if ((c.correctCount ?? 0) + (c.incorrectCount ?? 0) > 0) studiedCards++;
  }
  return {
    correct,
    incorrect,
    studiedCards,
    missed: missedCards(cards).length,
    due: studyCards(cards, now).length,
    next: nextReviewWhen(cards, now),
  };
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * Frase do baralho, ouvida sem contexto visual: "No total, 45 acertos e 12
 * erros. 3 fichas para estudar agora." null = nunca estudado.
 */
export function deckStatsText(stats: DeckStats): string | null {
  if (stats.correct + stats.incorrect === 0) return null;
  const total = `No total, ${plural(stats.correct, "acerto", "acertos")} e ${plural(stats.incorrect, "erro", "erros")}.`;
  return `${total} ${dueText(stats.due, stats.next)}`;
}

/** "3 fichas para estudar agora." / "Nenhuma ficha para estudar agora: a próxima revisão é amanhã." */
export function dueText(due: number, next: string | null = null): string {
  if (due > 0) return `${plural(due, "ficha", "fichas")} para estudar agora.`;
  return next ? `Nenhuma ficha para estudar agora: a próxima revisão é ${next}.` : "Nenhuma ficha para estudar agora.";
}

/** Campos para a API, só os que existem (ficha nunca estudada não manda nada). */
export function statsPayload(card: CardStats): CardStats {
  const correctCount = card.correctCount ?? 0;
  const incorrectCount = card.incorrectCount ?? 0;
  if (correctCount + incorrectCount === 0) return {};
  return {
    correctCount,
    incorrectCount,
    ...(card.lastAnsweredAt && typeof card.lastWasCorrect === "boolean"
      ? {
          lastAnsweredAt: card.lastAnsweredAt,
          lastWasCorrect: card.lastWasCorrect,
          reviewEase: reviewState(card).ease,
          nextReviewAt: reviewState(card).nextReviewAt,
        }
      : {}),
  };
}
