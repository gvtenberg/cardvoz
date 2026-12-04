# Testes pendentes: só a fonte dos cartões do GitHub (formato no AGENTS.md, seção 14)

## Entrar e Perfil
> No site publicado (https://cardvoz.onrender.com), de preferência no celular.
### T01 – Entrar com o Google sem demora (v0.13.0)
F: Sem usar o site por uns 30 minutos, abra Entrar, toque em "Entrar com Google" e escolha a conta.
E: Depois de escolher a conta, "Entrando..." dura poucos segundos e Meus baralhos aparece. Comente quantos segundos levou.
### T02 – Link do painel no Perfil (v0.13.0)
F: Entre com uma conta de admin e abra Perfil; toque em "Abrir painel Admin".
E: Aparece a seção "Painel Admin" e o botão abre o painel de administração.
### T03 – Perfil sem o painel para quem não é admin (v0.13.0)
F: Entre com uma conta comum (sem admin) e abra Perfil.
E: A seção "Painel Admin" não aparece.
### T04 – Esqueci minha senha (v0.10.0)
F: Em Entrar, toque em "Esqueci minha senha", escreva o e-mail de uma conta com senha e abra o link que chegar (veja também o spam).
E: O e-mail chega em poucos minutos; o link abre "Criar uma nova senha" e depois dá para entrar com a senha nova.
### T05 – Confirmar o e-mail (v0.11.0)
F: Crie uma conta com e-mail e senha, abra o link de confirmação do e-mail e depois o Perfil.
E: O Perfil mostra o e-mail como "(confirmado)"; depois disso, "Entrar com Google" com o mesmo e-mail entra na mesma conta.
### T06 – Baixar meus dados e Excluir conta (v0.10.0)
F: Use uma conta criada só para o teste (excluir não tem volta). No Perfil, toque em "Baixar meus dados"; depois em "Excluir conta", confirme com o e-mail e a senha.
E: Um arquivo é baixado; a conta é excluída e os baralhos dela somem do aparelho.

## Baralhos sem login
> Numa aba anônima ou num aparelho que nunca entrou na conta.
### T07 – Criar, importar, editar e estudar sem conta (v0.5.0)
F: Sem entrar, crie um baralho, importe um arquivo de exemplo, edite uma ficha, estude e recarregue a página.
E: Tudo continua lá depois de recarregar, e a lista avisa que os baralhos estão só neste aparelho.
### T08 – Exportar e importar de volta (v0.5.0)
F: Em Meus baralhos, use "Exportar todos"; depois importe o arquivo baixado em Novo baralho > Importar arquivo.
E: Os baralhos voltam com as mesmas fichas e os mesmos acertos e erros.
### T09 – Abrir sem internet (v0.5.0)
F: Abra Meus baralhos e um baralho com internet; ligue o modo avião e abra o site de novo.
E: A lista e o baralho abrem e dá para estudar.
### T10 – Instalar o CardVoz no Android (v0.5.0)
F: No Chrome do Android, termine um estudo e volte para Meus baralhos.
E: Aparece o cartão "Instalar o CardVoz", e tocar nele instala o app na tela inicial.

## Entrar e sair com baralhos no aparelho
### T11 – Levar os baralhos para a conta (v0.5.0)
F: Sem login, crie um baralho com o mesmo nome de um que já está na conta; entre na conta e teste as opções do diálogo. Repita tocando em "Agora não" e depois use o botão na página do baralho.
E: O diálogo pergunta o que fazer com o baralho repetido e cada opção faz o que diz; com "Agora não", o botão da página do baralho leva depois.
### T12 – Editar sem internet com a conta (v0.12.1)
F: Logado, ligue o modo avião, adicione e exclua fichas e estude; desligue o modo avião.
E: Sem internet aparece o aviso de alterações esperando; com internet, "Alterações enviadas" e nada some nem volta.
### T13 – Sair da conta: Manter e Apagar (v0.5.0)
F: No Perfil, toque em "Sair da conta" e escolha "Manter"; entre de novo e saia escolhendo "Apagar". No celular, abra Menu > Sair e cancele.
E: "Manter" deixa os baralhos no aparelho, "Apagar" tira; ao cancelar, o leitor de tela volta para o botão Menu.

## Estudo
### T14 – Estudar só as fichas da vez (v0.16.0)
F: Estude um baralho errando algumas fichas; volte a Meus baralhos e toque em "Estudar" nesse baralho.
E: O cartão mostra quantas fichas há para estudar agora, e a rodada traz só as que você errou (as que acertou ficam para outro dia).
### T15 – Baralhos prontos (v0.12.0)
F: Logado, em Meus baralhos, adicione um baralho da seção "Baralhos prontos".
E: Ele entra nos seus baralhos e a seção passa a mostrar "Já está nos seus baralhos." no lugar do botão.

## Leitor de tela e baixa visão
> Com o TalkBack ligado; o ideal é a cliente usar e dar a opinião.
### T16 – Estudar com o TalkBack (v0.6.0)
F: Estude um baralho tocando em "Ver resposta", "Acertei" e "Errei" até o fim.
E: O TalkBack lê sozinho cada pergunta, a resposta e o resultado final, sem precisar procurar na tela.
### T17 – Lista e página do baralho com o TalkBack (v0.12.0)
F: Percorra Meus baralhos e a página de um baralho deslizando o dedo.
E: Nome e quantidade de fichas são lidos juntos, sem paradas repetidas, e os botões dizem de qual baralho são.
### T18 – Zoom de 200% e tema escuro (v0.12.0)
F: Aumente o zoom para 200% e ligue o tema escuro; percorra Meus baralhos, um baralho, o estudo, a Ajuda e o Perfil.
E: Tudo cabe na tela sem rolar para o lado, e os textos e contornos dos botões continuam fáceis de ver.

## Painel Admin
> Depende da API e do painel publicados com o passe do painel.
### T19 – Abrir painel Admin já logado (v0.14.0)
F: Entre no site com uma conta de admin (Google ou senha), abra Perfil e toque em "Abrir painel Admin".
E: O botão tem esse nome, e o painel abre direto na página inicial dele, sem pedir login.
### T20 – Passe usado de novo (v0.14.0)
F: Depois do T19, saia do painel, volte ao Perfil do site pelo "Voltar" do navegador e toque de novo em "Abrir painel Admin".
E: O botão não fica travado em "Abrindo o painel..." e o painel abre logado de novo.

## Revisão espaçada (estilo do Anki)
> Depende da API publicada com a revisão nova. Use um baralho novo, que você nunca estudou.
### T21 – Ficha acertada volta no dia seguinte (v0.16.0)
F: Estude um baralho novo acertando todas as fichas e volte a Meus baralhos; no dia seguinte, a qualquer hora, abra Meus baralhos de novo.
E: No primeiro dia, o fim da rodada e o cartão do baralho dizem "Próxima revisão: amanhã", e tocar em "Estudar" avisa que não há ficha para estudar agora. No dia seguinte, o cartão mostra todas as fichas para estudar agora.
### T22 – Ficha errada volta na hora (v0.16.0)
F: Estude o baralho errando uma ficha de propósito; no fim da rodada, toque em "Estudar as que errei" e acerte a ficha.
E: A rodada traz só a ficha errada; depois de acertar, o fim da rodada diz "Próxima revisão: amanhã".
### T23 – Estudar todas no mesmo dia não afasta a revisão (v0.16.0)
F: No mesmo dia do T21, abra a página do baralho, toque em "Estudar todas" e acerte tudo; no dia seguinte, abra Meus baralhos.
E: As fichas aparecem para estudar no dia seguinte do mesmo jeito (antes, estudar duas vezes empurrava a revisão para dali a 3 dias).

## Revisão geral (dezembro)
> No site publicado, de preferência no celular com o TalkBack ligado. Os testes T29 e T30 dependem da API publicada com a mesma revisão.
### T24 – Sair no meio do estudo guarda as respostas (v0.16.0)
F: Num baralho novo com pelo menos 4 fichas, toque em Estudar, responda 2 fichas (uma "Acertei" e uma "Errei") e toque em "Sair do estudo".
E: A página do baralho mostra 1 acerto e 1 erro e diz que há 3 fichas para estudar agora: a que você errou e as 2 que não respondeu.
### T25 – O leitor de tela avisa a troca de página (v0.16.0)
F: Com o TalkBack ligado, em Meus baralhos toque em "Ver fichas" de um baralho; depois em "Adicionar fichas"; depois volte.
E: A cada troca, o TalkBack diz o nome da página nova ou começa a ler o conteúdo dela, sem você precisar procurar. Comente o que ele falou.
### T26 – Excluir várias fichas seguidas (v0.16.0)
F: Com o TalkBack ligado, na página de um baralho com 5 fichas ou mais, exclua a ficha 2 e, logo em seguida, exclua outra.
E: Depois de cada exclusão, o TalkBack diz que a ficha foi excluída e o foco fica no botão "Editar" da ficha vizinha, e não no topo da página.
### T27 – Importar planilha salva pelo Excel (v0.16.0)
F: No Excel, monte duas colunas (pergunta e resposta) com palavras acentuadas, como "Mitocôndria" e "Função"; salve como "CSV (separado por vírgulas)" e importe em Novo baralho.
E: As fichas aparecem com os acentos certos, sem o símbolo de interrogação no lugar das letras.
### T28 – Endereço que não existe (v0.16.0)
F: Sem estar logado, abra um endereço errado do site, como https://cardvoz.onrender.com/pagina-errada/.
E: Aparece "Página não encontrada", com o botão "Ir para Meus baralhos". O site não pede login.
### T29 – Senha errada em Excluir conta (v0.16.0)
F: Com uma conta de teste que tem senha, abra Perfil, toque em "Excluir conta", escreva o e-mail certo e uma senha errada e confirme.
E: Aparece "Senha incorreta." junto do campo da senha, e a conta não é excluída.
### T30 – A conta não sai sozinha ao recarregar (v0.16.0)
F: Logado, abra Meus baralhos e recarregue a página 5 vezes seguidas, sem esperar terminar de carregar; depois feche e abra o navegador.
E: Você continua na sua conta, sem precisar entrar de novo.
### T31 – Painel: o que foi escrito não se perde (painel v0.3.0)
F: No painel Admin, abra um baralho compartilhado, mude uma ficha e, sem salvar, use o Voltar do navegador; abra o mesmo baralho de novo.
E: A mudança volta, com o aviso "Recuperamos o que você tinha escrito e não salvou". "Cancelar" e "Sair sem salvar" descartam.
