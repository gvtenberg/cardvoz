# Histórico de versões do CardVoz

A versão aparece no rodapé da página inicial e no fim da Ajuda, com o código do commit publicado (ex.: "Versão 0.5.0 (fcd98c7)"). Assim dá para conferir se o deploy novo chegou ao Render sem entrar na conta.

O número segue `MAJOR.MINOR.PATCH`. Fica em `0.x` até a validação com a cliente; a `1.0.0` marca o app pronto para as usuárias. Funcionalidade nova sobe o MINOR; só correção sobe o PATCH.

## 0.16.0 — 04/12/2026

Revisão geral: auditoria do site, da API, do banco e do painel, com as correções abaixo. A parte que depende da API pede a `cardvoz-api` da mesma revisão publicada antes (ficha sem duplicar, "Senha incorreta." no campo e sessão que não cai sozinha).

**A revisão espaçada passa a aparecer**

- **O "Estudar" traz só as fichas da vez:** as novas, as que você errou e as que chegaram no dia de revisar. Antes ele trazia todas as fichas sempre, então a ficha acertada voltava no mesmo dia e a revisão espaçada, que já funcionava por baixo, não aparecia para quem usava.
- **A tela diz quando as fichas voltam:** "Próxima revisão: amanhã" no fim da rodada (lido junto com o resultado), na página do baralho e no cartão de cada baralho em Meus baralhos, que também mostra quantas fichas há para estudar agora.
- Sem nenhuma ficha para hoje, o Estudar avisa que você está em dia, diz quando é a próxima revisão e oferece **"Estudar todas mesmo assim"**. Na página do baralho há **"Estudar todas"**, para a véspera de uma prova.
- A revisão vale pelo dia, e não pela hora: quem estudou ontem à noite encontra as fichas hoje de manhã.
- O botão "Revisar agora" deixou de existir: virou o próprio Estudar. No fim da rodada, **"Estudar as que errei"** traz de novo as fichas erradas. Os links antigos continuam funcionando.

**Estudo**

- **Sair no meio da rodada guarda o que já foi respondido.** Antes, tocar em "Sair", fechar a aba ou usar o Voltar depois de 40 de 50 fichas descartava as 40 respostas, sem aviso.
- "Sair" virou **"Sair do estudo"** (ouvido sem a tela, parecia "Sair da conta") e "Sessão concluída!" virou **"Rodada concluída!"** ("sessão" é a palavra do login).
- A resposta recém-revelada não fica mais atrás da barra de botões em fichas longas, e os três números do resumo cabem em telas de 320px.

**Leitor de tela**

- **Cada página tem título próprio** ("Meus baralhos | CardVoz", "Estudar | CardVoz"...), anunciado ao trocar de página, e o foco vai para o conteúdo novo. Antes todas se chamavam igual e a troca era muda.
- **Depois de excluir uma ficha, o foco vai para a ficha vizinha**, e não para o topo da página.
- "Levar para sua conta?": a pergunta do baralho repetido recebe o foco e é lida. Escolher um arquivo leva o foco ao resultado. "Importar arquivo" e "Como funciona" levam o foco à seção.
- Avisos repetidos ("Arquivo baixado", o mesmo e-mail em "Esqueci minha senha") são anunciados de novo. Entrar e criar conta confirmam: "Você entrou na sua conta.".
- Em Adicionar fichas, o erro aparece no campo certo ("Escreva a resposta.") e leva o foco até ele. Texto de ficha em outro idioma é lido no idioma certo também nos diálogos de editar e excluir.

**Arquivos**

- **Arquivos do Excel em português chegam com os acentos certos** ("CSV separado por vírgulas" e "Texto Unicode"). Antes, "Mitocôndria" virava "Mitoc�ndria".
- O arquivo de **"Exportar todos" volta a ser importado** com mais de 1000 fichas no total: o limite é por baralho.
- Arquivo de texto que começa com "[" ou "{" não é mais confundido com JSON, e aspas no meio do texto de um CSV ficam na ficha.
- Pergunta ou resposta com mais de 5000 caracteres e nome de baralho com mais de 200 são recusados na hora, dizendo qual ficha. Antes, a ficha era salva no aparelho e a conta a recusava depois, com um aviso que não dizia o motivo.

**Conta e sincronização**

- Mexer num baralho **enquanto ele era enviado** para a conta não perde mais a mudança (ficha nova sumia, ficha excluída voltava).
- Estudar um baralho logo depois de importar fichas não perde mais a rodada inteira, e um estudo que ainda não tinha sido enviado não se perde ao sair da conta mantendo os baralhos.
- Baralho com mais de 1000 fichas pode ser levado para a conta. "Ficar com o da conta" não apaga mais o baralho do aparelho se a conta já não o tiver.
- Voltar para o CardVoz (trocar de aba ou reabrir o app) envia o que ficou pendente. Entrar com outra conta no mesmo aparelho não mistura mais os baralhos das duas.
- **Excluir conta:** "Senha incorreta." aparece no campo, e "Cancelar" não fecha mais o diálogo com a exclusão já em andamento. "Entrar com Google" não fica travado ao voltar do Google com o botão Voltar.
- Link antigo de baralho (com o nome no endereço) continua abrindo.
- Quando a API avisa que um serviço não está disponível (por exemplo, o envio de e-mail ainda não configurado), "Esqueci minha senha" e "Enviar link de confirmação" mostram esse aviso. Antes aparecia só "Tente de novo", que não resolvia.

**Outros**

- **Endereço que não existe** mostra "Página não encontrada", em português, sem pedir login.
- O `npm run telas` confere também a Ajuda, o menu, a resposta revelada, o resumo da rodada e o Perfil com sessão, e falha quando nenhum navegador está instalado (antes dizia "tudo certo" sem conferir nada).

## 0.15.0 — 16/11/2026

- **Revisão espaçada no estilo do Anki:** cada ficha passa a ter o próprio ritmo, em vez dos seis intervalos fixos de antes. Acertou uma ficha nova ou que tinha errado: ela volta em 1 dia. Acertou na data: o intervalo é multiplicado pela facilidade da ficha (3 dias, 8, 20, 50, 125... até 1 ano). Errou: ela volta na hora e passa a crescer mais devagar, então a ficha difícil volta mais vezes. Os botões continuam os mesmos, "Acertei" e "Errei".
- **Estudar antes da data não empurra mais as fichas para longe:** em "Estudar" (todas as fichas), só conta o tempo que passou desde a última resposta. Antes, cada "Acertei" subia um nível, mesmo no mesmo dia.
- As fichas já estudadas continuam de onde estavam: o intervalo de cada uma são os dias entre a última resposta e a próxima revisão, que já estavam guardados. O arquivo exportado leva também a `facilidade` da ficha; arquivos antigos continuam sendo lidos.
- Precisa da API com a mesma regra (`feat/revisao-tipo-anki`) e da migration `20261116000000_revisao_tipo_anki.sql`. Com a API anterior, o site calcula a revisão nova no aparelho, mas a conta ainda devolve os intervalos antigos.

## 0.14.0 — 12/11/2026

- **Painel Admin sem entrar de novo:** no Perfil, o botão agora se chama "Abrir painel Admin" e abre o painel já logado na mesma conta, com senha ou com o Google. Precisa da API com o passe do painel (`POST /api/auth/admin-pass`) e do painel 0.2.0; sem eles, o painel pede o login como antes.

## 0.13.0 — 12/11/2026

- **Entrar com o Google mais rápido:** a API do plano gratuito dorme quando ninguém usa, e a volta do Google ficava uns 20 segundos em "Entrando...". Agora as telas Entrar e Criar conta acordam a API assim que abrem, enquanto a pessoa escolhe a conta.
- **Painel da equipe no Perfil:** quem é admin vê no Perfil o botão "Abrir o painel da equipe".

## 0.12.1 — 13/11/2026

Correções na fila de envio para a conta (vistas no code-review antes da publicação).

- Se a resposta de "criar baralho" ou "Levar para a conta" se perdesse e a pessoa editasse o baralho antes da nova tentativa, a conta ficava com a versão antiga e a cópia do aparelho voltava a ela (ficha nova sumia, ficha excluída voltava). Agora as diferenças vão para a conta logo em seguida.
- Fichas importadas de um arquivo exportado, num baralho que ainda esperava a internet, chegavam à conta sem acertos e erros.
- Estudar sem conta um baralho que veio da conta e depois entrar de novo apagava os acertos e erros dessas rodadas. Agora elas vão para a conta.
- Envio de estudo de antes da 0.11 que tinha parado no meio não conta mais duas vezes as respostas já enviadas. Um "Levar para a conta" de antes da 0.11 parado no meio é completado, sem perder as fichas que faltavam.

## 0.12.0 — 13/11/2026

Revisão antes da publicação (code-review, segurança, crítica de UX e padronização visual).

- **Segurança:** o retorno depois de entrar (`/entrar/?voltar=`) não leva mais para outro site com um tab ou quebra de linha escondidos no endereço (`/%09/site-falso.com`). Isso permitiria mandar a pessoa, logo depois do login, para uma página falsa que pedisse a senha de novo.
- **Revisar agora** no cartão de cada baralho em Meus baralhos. O nome do baralho deixou de ser link: no leitor de tela, cada cartão tem uma parada a menos (o nome e "Ver fichas" levavam ao mesmo lugar).
- **Opções do baralho:** Renomear, Idioma das fichas, Exportar e Levar para a conta ficam juntos, com título próprio; **Excluir baralho** fica separado, por último, para não ser tocado no lugar de Renomear.
- **"Estudar todas"**, na tela "Nenhuma ficha para revisar agora", não fazia nada. Agora começa a rodada com todas as fichas.
- **Contorno visível nos botões** secundários, suaves e de excluir, e nos botões Ajuda, Menu, tema e Fechar: o contorno ia de 1,1:1 a 1,5:1 e agora passa de 3:1 (WCAG 1.4.11). Um teste confere o contraste das cores a cada mudança.
- A lista se chama **Meus baralhos**, como no menu e nos links de voltar.
- Os botões de salvar em Novo baralho e Adicionar fichas não perdem mais o foco durante o envio (`aria-disabled` no lugar de `disabled`).
- Se a API devolver uma resposta fora do formato, as cópias da conta não são mais apagadas do aparelho.
- `npm run telas` confere também os diálogos do Perfil (Sair da conta e Excluir conta).

## 0.11.0 — 13/11/2026

- **Confirmação de e-mail:** o cadastro com senha manda um link (`/confirmar-email/`). Confirmar não é obrigatório; com o e-mail confirmado, entrar com o Google no mesmo endereço entra na mesma conta, em vez de dar erro. O Perfil mostra se o e-mail está confirmado e tem "Enviar link de confirmação".
- **Abrir mais rápido:** a API fica acordada (Action a cada 10 minutos na `cardvoz-api`), sem a espera de até 1 minuto em "Verificando sua sessão...".
- **Código mais simples:** saiu o caminho antigo usado enquanto a API não tinha as rotas novas. Criar, levar para a conta, estudar e atualizar os baralhos usam uma chamada cada, e repetir um envio não duplica nada.
- Depende da API e da migration `20261113000000_confirmar_email.sql`.

## 0.10.0 — 12/11/2026

- **Revisão espaçada** (pedido da cliente): o CardVoz lembra quando revisar cada ficha. Errou, ela volta na hora; acertou, volta depois de 1 dia, 3 dias, 1 semana, 2 semanas, 1 mês e 3 meses. **Revisar agora** substitui "Estudar só as que errei" na página do baralho e no fim da rodada; sem fichas da vez, o aviso diz a data da próxima revisão. Em Meus baralhos, cada baralho diz quantas fichas há para revisar.
- **Idioma das fichas guardado na conta**: aparece nos outros aparelhos.
- **Exportar e importar** levam também os acertos, os erros e a revisão de cada ficha.
- **Esqueci minha senha**: link por e-mail (válido por 1 hora) para criar uma senha nova. Serve também para quem entra com o Google criar uma senha. Depende do envio de e-mail configurado na API.
- **Perfil**: **Baixar meus dados** e **Excluir conta** (LGPD). Política de privacidade atualizada.
- Depende da API e das migrations `20261112000000_revisao_espacada.sql` e `20261112000100_redefinir_senha.sql`. Com a API antiga, a revisão funciona no aparelho e o idioma fica só nele.

## 0.9.0 — 11/11/2026

- **Acertos e erros** (pedido da cliente): o CardVoz guarda quantas vezes cada ficha foi acertada e errada. A página do baralho, que funciona como a matéria, mostra o total ("No total, 45 acertos e 12 erros. 3 fichas para revisar: você errou na última vez."). Funciona sem conta (no aparelho) e com conta (também no banco); ao levar um baralho para a conta, os números vão junto.
- **Estudar só as que errei:** na página do baralho e no fim da rodada, revisa só as fichas erradas na última vez. Acertou, a ficha sai da lista.
- Menos chamadas à API (parte 4 do modo sem login): o site manda o id gerado no aparelho em `POST /api/decks/import` e `POST /api/study-sessions/complete`, para um envio repetido não duplicar. As rotas estão na branch `feat/estatisticas-das-fichas` da `cardvoz-api`.
- Novo baralho e Adicionar fichas: **Como montar o arquivo** vem antes de **Escolher arquivo** e virou um botão grande (56px de altura, letra de 20px), no lugar do link pequeno no fim da seção. Os exemplos para baixar também viraram botões ("Baixar exemplo em TXT", "em CSV", "em JSON"). Pedido da cliente.
- Contraste revisado nos dois temas. Ajustados os pares que ficavam abaixo de 7:1: botão "Acertei" (5,7:1 → 7,2:1), texto "Errei" no tom suave (6,1:1 → 7,4:1), azul de links sobre o fundo creme (6,9:1 → 7,5:1), texto secundário sobre os fundos suaves (6,8:1 → 7,4:1), azul de links sobre a superfície secundária no tema escuro (6,4:1 → 7,2:1) e a inicial verde dos baralhos (6,9:1 → 7,9:1).
- Contorno de campos, da área "Escolher arquivo" e das caixas de marcar mais escuro (claro) e mais claro (escuro): passou de 1,7:1 para ≥ 3,3:1, o mínimo da WCAG 1.4.11 para achar os controles na tela.

## 0.8.1 — 01/11/2026

- Diálogos de editar ficha e renomear baralho cabem na tela do celular, com o botão "Fechar" visível (issues #10 e #11). A causa era a fileira de botões no fim da página do baralho ("Idioma das fichas", "Exportar baralho", "Renomear baralho", "Excluir baralho"), mais larga que a tela: a página ganhava rolagem lateral e os diálogos esticavam junto. Agora os botões ficam empilhados no celular.
- Nome de baralho ou ficha com palavra longa sem espaço (ex.: um link) quebra a linha em vez de passar da largura da tela.
- `npm run telas`: confere todas as telas no Chromium e no Firefox, de 320 a 412px, procurando rolagem lateral, texto abaixo de 16px e diálogos fora da tela.
- `AGENTS.md` com os combinados da equipe (seção 16), para quem não usa o Claude Code seguir as mesmas regras.

## 0.8.0 — 30/10/2026

- Busca de fichas na página do baralho (RF09): procura na pergunta e na resposta, sem diferenciar acentos, e anuncia quantas fichas encontrou.
- Idioma das fichas: num baralho de inglês ou espanhol, a pessoa escolhe o idioma das perguntas e das respostas, e o leitor de tela pronuncia nesse idioma. Português é o padrão. O idioma vai junto na exportação; por enquanto fica só no aparelho.
- Botões "Editar" e "Excluir" de cada ficha anunciam o número e o começo da pergunta.
- Mensagens de confirmação que se explicam sozinhas ("Ficha 2 de “Biologia” atualizada.").
- Quantidade de fichas anunciada antes da lista ("Fichas (12)").
- Guia de uso (`docs/guia-de-uso.md`) e baralho exportado de exemplo (`docs/exemplos/`).
- Ajuda, perguntas frequentes e README atualizados (busca, idioma).

## 0.7.0 — 30/10/2026

- Ajuda com todos os assuntos abertos (sem toque duplo), cada um com um título; o assunto da tela atual vem primeiro. Novos textos: editar fichas, usar sem internet, exportar.
- Perguntas frequentes atualizadas: instalar no celular e nova pergunta "Funciona sem internet?".
- Política de privacidade revisada para o estado atual (uso sem conta, dados no aparelho, escolha ao sair, exportar) e com os três integrantes da equipe.
- *Campus* em itálico e com inicial maiúscula em todo o site.
- Vocabulário padronizado: "fichas" em vez de "cartões" na página inicial.
- Diálogos de editar ficha e renomear baralho com os campos padrão do projeto (rótulo visível, erro anunciado e foco no campo com problema, contraste AAA).
- Código sem uso removido (componentes Badge e Card, cn(), aviso entre páginas antigo, importação em lote antiga e a dependência clsx).

## 0.6.0 — 30/10/2026

Leitura mais contínua com o TalkBack (pedidos da cliente):

- Matérias da página inicial lidas como uma frase curta ("Exemplos: Biologia, Inglês, ... e muitas outras"), sem ler nome por nome.
- Perguntas frequentes sempre abertas: sem tocar duas vezes para ouvir a resposta; cada pergunta continua sendo um título, para pular entre elas.
- "Funciona com TalkBack e NVDA" lido numa frase só.
- Recursos e passos de "Como funciona" lidos de uma vez (título e texto juntos); subtítulos decorativos removidos.
- Demonstração da página inicial: o tema entra no anúncio da pergunta, sem repetir "1 de 3".
- Estudo: contador e placar visuais não repetem o que o leitor de tela já anuncia.
- Lista de baralhos: nome e quantidade de fichas lidos juntos.
- Página do baralho: pergunta e resposta de cada ficha lidas de uma vez.

## 0.5.0 — 30/10/2026

- Modo sem login: criar, importar, editar e estudar baralhos sem conta, guardados no aparelho.
- Baralhos da conta guardados no aparelho para estudar e editar sem internet, com fila de alterações enviada quando a conexão volta.
- Ao entrar, levar os baralhos do aparelho para a conta (com escolha em caso de nome repetido); ao sair, manter ou apagar os baralhos do aparelho.
- Exportar e importar baralhos em JSON (um ou todos).
- Abrir o site sem internet (service worker) e instalar na tela inicial do celular.
- Estudo enviado de uma vez no fim da rodada (menos chamadas à API).
- Testes automáticos (Vitest) no CI.
- Versão no rodapé e na Ajuda.

## 0.4.0 — 29/10/2026

- Editar e excluir fichas, renomear baralho.
- Baralhos prontos (compartilhados pela equipe) na lista de baralhos.

## 0.3.0 — 23/10/2026

- Login com e-mail e senha e página de cadastro.

## 0.2.0 — 21/10/2026

- Login com Google, página de perfil e menu no cabeçalho.
- Atalhos de uma tecla do estudo opcionais (desligados por padrão).

## 0.1.0 — até 10/10/2026

- Site inicial: landing page, baralhos, fichas, importação de arquivo e estudo com leitor de tela.
