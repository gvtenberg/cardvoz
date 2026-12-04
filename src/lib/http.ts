/**
 * Base comum das chamadas à API C# (usada por api.ts e pela sessão de login).
 */

/**
 * Como o site é estático, o navegador chama a API direto. A URL é gravada no
 * build (NEXT_PUBLIC_API_URL) e a API precisa liberar o domínio do site no CORS
 * (variável CORS_ALLOWED_ORIGINS da cardvoz-api). Em produção use HTTPS.
 */
export function getApiBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "http://localhost:5000/api"
  );
}

let woke = false;

/**
 * Acorda a API (e o banco) antes de precisar dela. No plano gratuito do Render a
 * API dorme depois de um tempo parado e a primeira chamada espera ela subir. Chamada
 * ao abrir Entrar e Cadastro: enquanto a pessoa escolhe a conta no Google ou digita
 * a senha, a API acorda, e o "Entrando..." da volta não fica parado. Uma vez por
 * página; "no-cors" e "keepalive" porque a resposta não importa e a ida ao Google
 * troca de página logo em seguida.
 */
export function wakeApi(): void {
  if (woke || typeof fetch === "undefined") return;
  woke = true;
  fetch(`${getApiBaseUrl()}/health`, { mode: "no-cors", cache: "no-store", keepalive: true }).catch(() => {
    // Sem internet ou API fora do ar: a chamada de verdade mostra a mensagem
  });
}

/** Mensagem para quando a API nem respondeu (sem internet, API fora do ar). */
export const OFFLINE_MESSAGE =
  "Não foi possível falar com o CardVoz. Confira sua internet e tente de novo.";

/**
 * Erro de uma chamada à API, com o status HTTP (0 = sem resposta) e as
 * mensagens por campo dos erros 400 (chaves como a API manda: "Title", "Question"...).
 */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fieldErrors: Record<string, string[]> = {}
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const STATUS_MESSAGES: Record<number, string> = {
  401: "Sua sessão terminou. Entre de novo.",
  404: "Não encontramos o que você procurou.",
  429: "Muitas tentativas. Aguarde um minuto e tente de novo.",
};

/** Converte uma resposta de erro da API num ApiError com a mensagem dela. */
export async function toApiError(response: Response): Promise<ApiError> {
  let message = STATUS_MESSAGES[response.status] ?? "Algo deu errado no CardVoz. Tente de novo.";
  let fieldErrors: Record<string, string[]> = {};
  try {
    const body = await response.json();
    if (typeof body?.message === "string") message = body.message;
    if (body?.errors && typeof body.errors === "object") fieldErrors = body.errors;
  } catch {
    // Resposta sem corpo (ex.: 401 de token vencido)
  }
  return new ApiError(response.status, message, fieldErrors);
}

/** fetch que transforma falha de rede num ApiError com status 0. */
export async function safeFetch(url: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    throw new ApiError(0, OFFLINE_MESSAGE);
  }
}

/** Texto de erro para mostrar na tela: sem conexão, limite de tentativas e serviço indisponível têm mensagem própria. */
export function errorMessage(error: unknown, fallback: string): string {
  // 503: a API diz o que falta ("O envio de e-mail ainda não está configurado. Peça
  // ajuda à equipe"). Com o texto padrão, a pessoa ficava em "Tente de novo" sem fim
  if (error instanceof ApiError && (error.status === 0 || error.status === 429 || error.status === 503)) {
    return error.message;
  }
  // Espaço do aparelho cheio: a mensagem diz o que fazer (exportar e apagar)
  if (error instanceof Error && error.name === "StorageFullError") return error.message;
  return fallback;
}
