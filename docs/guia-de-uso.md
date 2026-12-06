# Guia de uso do CardVoz

O CardVoz é um site de fichas de estudo (perguntas e respostas) feito para pessoas cegas e com baixa visão. Funciona com o leitor de tela do seu aparelho: **TalkBack** no Android e **NVDA** no Windows. O site não tem voz própria; quem lê é o seu leitor de tela.

**Endereço:** https://cardvoz.onrender.com

Na primeira visita do dia, o site pode demorar até um minuto para abrir, porque o servidor gratuito "acorda". Depois fica rápido.

---

## 1. Começar

1. Abra o endereço no navegador do celular (Chrome no Android) ou do computador.
2. Toque em **Começar a estudar**. Você não precisa criar conta: seus baralhos ficam guardados no próprio aparelho.
3. Em qualquer tela, o botão **Ajuda**, no topo, explica o que fazer. O assunto da tela atual aparece primeiro.

## 2. Criar um baralho e as fichas

1. Em **Meus baralhos**, toque em **Novo baralho**, escreva um nome (por exemplo, "Biologia") e toque em **Criar baralho**.
2. Na página do baralho, toque em **Adicionar fichas**.
3. Escreva a **Pergunta** e a **Resposta** e toque em **Salvar ficha**. O CardVoz avisa "1ª ficha salva", "2ª ficha salva"... e o cursor volta para a pergunta, para você escrever a próxima.
4. Quando terminar, toque em **Concluir**.

Dica: os campos aceitam o ditado por voz do teclado do celular.

## 3. Importar fichas de um arquivo

Se você já tem uma lista de perguntas, em **Importar arquivo** escolha um arquivo:

- **TXT:** uma ficha por linha, com pergunta e resposta separadas por ponto e vírgula. Exemplo: `Capital do Brasil?; Brasília`
- **CSV:** planilha com as colunas pergunta e resposta. No Excel, "Salvar como" CSV funciona, e os acentos chegam certos.
- **JSON:** o arquivo exportado pelo próprio CardVoz.

Cada baralho pode receber até 1000 fichas por arquivo, e cada pergunta ou resposta, até 5000 caracteres. Se passar, o CardVoz diz qual baralho ou ficha passou do limite.

Antes do botão **Escolher arquivo** fica **Como montar o arquivo**: ao abrir, ele explica o formato e traz os botões para baixar um exemplo em TXT, CSV ou JSON. Os mesmos exemplos estão na Ajuda e em `public/modelos/` neste repositório.

## 4. Estudar

1. Na página do baralho, toque em **Estudar**. O leitor de tela lê a primeira pergunta sozinho.
2. Pense na resposta e toque em **Ver resposta** para conferir.
3. Toque em **Acertei** ou **Errei**. O botão **Acertei** fica sempre no mesmo lugar, à direita, e funciona mesmo sem abrir a resposta.
4. Para parar antes do fim, toque em **Sair do estudo**: as respostas que você já deu ficam guardadas.
5. No fim, o CardVoz diz quantas você acertou e quando é a próxima revisão. Se errou alguma, toque em **Estudar as que errei** para vê-las de novo; **Estudar todas de novo** repete o baralho inteiro.

### Acertos, erros e revisão

Cada baralho funciona como uma matéria: a página dele mostra quantas vezes você acertou e errou no total e quantas fichas há para estudar agora (ex.: "No total, 45 acertos e 12 erros. 3 fichas para estudar agora."). Quando não há nenhuma, diz quando elas voltam ("a próxima revisão é amanhã").

O CardVoz lembra quando revisar cada ficha (revisão espaçada), e o **Estudar** traz só as **fichas da vez**: as novas, as que você errou e as que chegaram no dia de revisar. A ficha que você acertou hoje não aparece de novo até o dia de voltar:

| Resposta | Próxima revisão |
|---|---|
| Errei | na hora |
| Acertei uma ficha nova, ou uma que tinha errado | em 1 dia |
| Acertei na data da revisão | cada vez mais longe: 3 dias, 8 dias, 20 dias, 50 dias, 4 meses, 10 meses e, no máximo, 1 ano |

- **Cada ficha tem o próprio ritmo.** A ficha que você já errou cresce mais devagar e volta mais vezes; a que você sempre acerta vai ficando para mais longe.
- **Vale o dia, não a hora.** Quem estudou ontem à noite encontra as fichas hoje de manhã.
- **Estudar antes da data não atrapalha.** Em **Estudar todas** (na página do baralho, para a véspera de uma prova), o CardVoz conta só o tempo que passou desde a última resposta. Estudar o baralho inteiro todo dia não empurra as fichas para daqui a meses.
- **Revisou com atraso e acertou?** A ficha ganha um intervalo um pouco maior, porque você lembrou por mais tempo que o combinado.
- É o mesmo jeito de marcar as revisões do Anki, com os dois botões do CardVoz: "Acertei" e "Errei".

- Em **Meus baralhos**, o cartão de cada baralho mostra quantas fichas há para estudar agora ou, se você está em dia, quando é a próxima revisão ("amanhã", "em 3 dias").
- Se você tocar em **Estudar** sem nenhuma ficha da vez, o CardVoz avisa que você está em dia, diz quando é a próxima revisão e oferece **Estudar todas mesmo assim**.
- Sem conta, os números ficam neste aparelho. Com conta, ficam também na conta e aparecem nos outros aparelhos. Ao levar um baralho do aparelho para a conta, os números vão junto.

No computador, dá para ligar atalhos de uma tecla na Ajuda: Espaço mostra a resposta, 1 marca "Acertei" e 2 marca "Errei".

## 5. Corrigir, buscar e organizar

Na página do baralho:

- **Editar** e **Excluir** ficam em cada ficha. O leitor de tela diz o número e o começo da pergunta, para você saber qual está alterando.
- **Buscar fichas** procura na pergunta e na resposta, sem se importar com acentos, e diz quantas fichas encontrou.
- **Opções do baralho**, no fim da página, tem **Renomear baralho**, **Idioma das fichas** e **Exportar baralho**. **Excluir baralho** fica separado, por último.

## 6. Baralhos de outro idioma

Num baralho de inglês ou espanhol, toque em **Idioma das fichas** e escolha o idioma das perguntas e das respostas. Assim o leitor de tela troca a voz e pronuncia "irregular verbs" em inglês, e não com a pronúncia do português. Português é o padrão.

## 7. Guardar uma cópia e levar para outro aparelho

- **Exportar baralho** (na página do baralho) ou **Exportar todos** (em Meus baralhos) baixa um arquivo com suas fichas.
- O arquivo leva também os acertos, os erros e a data da próxima revisão de cada ficha. Para trazer de volta, use **Importar arquivo**: o histórico volta junto. Um exemplo de baralho exportado está em `docs/exemplos/cardvoz-ingles-basico.json`.

## 8. Conta (opcional)

Com uma conta, seus baralhos ficam guardados também na internet, e você pode usá-los em outro aparelho.

- Entre com **e-mail e senha** ou com **Entrar com Google**. Marque **Mostrar senha** para conferir o que digitou.
- Se você já tinha baralhos no aparelho, o CardVoz pergunta se quer **levá-los para a conta**.
- Ao **Sair da conta**, você escolhe se os baralhos continuam no aparelho ou são apagados dele. Eles continuam guardados na conta.
- Ao criar a conta com senha, chega um **link de confirmação** no e-mail. Confirmar não é obrigatório, mas permite entrar também com o Google na mesma conta. Se não chegar, use **Enviar link de confirmação** no Perfil.
- **Esqueci minha senha** (na tela de entrar) manda um link para o seu e-mail, válido por 1 hora, para criar uma senha nova. Quem entra com o Google também pode usá-lo para criar uma senha.
- No **Perfil**, **Baixar meus dados** salva em um arquivo tudo o que a conta guarda, e **Excluir conta** apaga a conta e tudo o que ela guarda (pede o seu e-mail e a senha para confirmar).

## 9. Sem internet e na tela inicial

- Depois de abrir o CardVoz uma vez, ele funciona **sem internet**: dá para estudar, criar e editar. Com conta, as alterações vão para ela quando a conexão voltar.
- Para abrir como um aplicativo, **instale na tela inicial**: no Android, menu do Chrome (três pontos) e **Instalar app**; no iPhone, Safari, **Compartilhar** e **Adicionar à Tela de Início**. O próprio CardVoz sugere isso depois do primeiro estudo.

## 10. Versão e contato

A versão aparece no rodapé da página inicial e no fim da Ajuda. Dúvidas, sugestões ou pedidos sobre seus dados: fale com a equipe do projeto (Élida Cristina, Gutemberg Oliveira e Heitor Oliveira, do IFTO, *Campus* Palmas). A política de privacidade está no rodapé do site.
