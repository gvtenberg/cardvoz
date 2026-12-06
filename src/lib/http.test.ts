import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("wakeApi", () => {
  it("chama /health uma vez só, sem esperar resposta nem mostrar erro", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError("sem internet"));
    vi.stubGlobal("fetch", fetchMock);
    const { wakeApi, getApiBaseUrl } = await import("./http");

    wakeApi();
    wakeApi();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      `${getApiBaseUrl()}/health`,
      expect.objectContaining({ mode: "no-cors", keepalive: true })
    );
  });
});

describe("errorMessage", () => {
  it("mostra a mensagem da API quando ela diz o que houve (sem conexão, limite, serviço indisponível)", async () => {
    const { ApiError, errorMessage } = await import("./http");
    const padrao = "Não foi possível enviar o link. Tente de novo.";
    // 503: "O envio de e-mail ainda não está configurado" explica mais do que "Tente de novo"
    expect(errorMessage(new ApiError(503, "O envio de e-mail ainda não está configurado."), padrao)).toBe(
      "O envio de e-mail ainda não está configurado."
    );
    expect(errorMessage(new ApiError(429, "Muitas tentativas."), padrao)).toBe("Muitas tentativas.");
    expect(errorMessage(new ApiError(0, "Confira sua internet."), padrao)).toBe("Confira sua internet.");
    // Nos outros erros vale o texto da tela, que diz o que fazer ali
    expect(errorMessage(new ApiError(500, "Algo deu errado."), padrao)).toBe(padrao);
    expect(errorMessage(new Error("qualquer"), padrao)).toBe(padrao);
  });
});
