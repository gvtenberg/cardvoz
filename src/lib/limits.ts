/**
 * Limites da API (DTOs da cardvoz-api). Conferidos no aparelho para o erro aparecer
 * na hora e no campo certo: recusado só no envio, vira um aviso que não diz qual
 * ficha nem por quê. Mudou na API, mude aqui.
 */
export const MAX_DECK_TITLE = 200;
export const MAX_CARD_TEXT = 5000;
/** Fichas num pedido de importação (um baralho pode ter mais; o resto vai depois) */
export const MAX_CARDS_PER_IMPORT = 1000;
