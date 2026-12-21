# me enROLÊi

Abra no celular: [dudu-initial.github.io/me-enrolei](https://dudu-initial.github.io/me-enrolei/).

Abra `index.html` com dois cliques no Windows ou no navegador do celular, caso copie a pasta para ele. O app é feito em HTML, CSS e JavaScript, sem dependências.

## Grupos compartilhados

A interface de grupos e o código do banco estão prontos, mas **grupos ainda não estão ativos no site publicado**: falta conectar um projeto Supabase. Até lá, a página informa a indisponibilidade e o sorteio individual continua funcionando. Não há simulação local de votos de outras pessoas.

Quando conectado, cada pessoa entra com um PIN por e-mail, o criador gera um link de convite para um e-mail específico e a pessoa compartilha esse link por conta própria. Uma rodada congela a lista de participantes; cada um vota uma vez. O sorteio acontece ao alcançar **teto(n/2)** votos e todos veem o mesmo resultado. Após o resultado, um participante pode compartilhar o orçamento editado. O banco valida acesso, opções e totais. Detalhes de ativação e testes em [`backend/ATIVACAO.md`](backend/ATIVACAO.md).

## Como usar

1. Escolha sua cidade.
2. Filtre e marque as sugestões que toparia. Em **Quanto posso gastar?**, informe um teto por pessoa ou para todo o grupo antes de sortear. Com R$ 0, entram apenas acessos confirmadamente gratuitos. O sorteio usa as selecionadas que cabem no filtro.
3. Sorteie ou toque em **Planejar custos** em um cartão. A referência de preço, a fonte e a data aparecem ao lado da calculadora. O resultado do sorteio também mostra o valor de acesso.
4. Ajuste a quantidade de pessoas, ingresso, comida, transporte e extras. Os totais mudam na hora. Os valores preenchidos são salvos por lugar e também entram no filtro por orçamento.
5. Se o grupo realmente foi ao local sorteado, toque em **Confirmar que fomos**. Só essa confirmação entra no ranking.
6. Apelidos aparecem no ranking local apenas se você preencher o campo e marcar a opção de inclusão.

O app guarda **referências pesquisadas em 19/12/2026**, sem consulta ao vivo. Valores publicados podem mudar. A faixa mostrada geralmente cobre apenas ingresso ou entrada, não é uma média de gasto total. Para caber no teto, o filtro usa o **maior valor da faixa** e soma consumo, transporte e extras que você preencher. Custos não pesquisados ficam fora da conta; eles **não são considerados gratuitos**. Lugares sem valor necessário confirmado ficam fora do filtro até você informar um custo no planejamento. Se o filtro ficar vazio, limpe o teto para acessar os cartões e editar os custos. Confira os preços antes de sair.

## Cidades e dados

Há **65 lugares em 13 cidades**: São Bernardo do Campo (7), Santo André (5), São Caetano do Sul (3), Diadema (2), São Paulo (12), Rio de Janeiro (5), Belo Horizonte (5), Curitiba (5), Porto Alegre (4), Brasília (4), Salvador (5), Recife (4) e Fortaleza (4). As fontes de cada lugar estão nos cartões e em [`FONTES-CATALOGO.md`](FONTES-CATALOGO.md). TikTok bloqueou a consulta automatizada e o Instagram exigiu login; não usamos vídeos como fonte confirmada nem republicamos conteúdo deles. Confira horários e funcionamento nos links antes de sair.

Atividades no mesmo lugar foram reunidas: por exemplo, caminhada no Estoril faz parte do Parque Natural Estoril, e o Borboletário faz parte do Jardim Botânico de Diadema. As sugestões ficam em `dados.js` e `dados-expandidos.js`; preços, aliases e IDs canônicos ficam em `precos.js`. As fotos ficam em `imagens/`. Cada cartão sem foto própria usa uma imagem real da mesma cidade, identificada como ilustrativa. Consulte `CREDITOS.md` para autores e licenças.

`app.js` cuida dos filtros, sorteio, orçamento, confirmação e ranking. As escolhas, orçamentos e confirmações ficam em `localStorage` neste navegador. O ranking é demonstrativo e não é compartilhado com outras pessoas ou aparelhos. Um ranking público exigiria servidor, autenticação e proteção contra registros falsos. Apagar os dados do navegador também apaga o ranking local.

## Uso no celular

A página adapta o layout para telas estreitas. Há manifesto e service worker para instalação como app e cache offline. A instalação exige **HTTPS ou localhost**. Ao abrir `index.html` diretamente, o site funciona, mas a instalação PWA e o cache do service worker não ficam disponíveis. Os links externos dos lugares sempre exigem internet.

## Para estudar

- `index.html` organiza a interface.
- `estilo.css` define aparência e ajustes responsivos.
- `dados.js` contém cidades e sugestões.
- `dados-expandidos.js` acrescenta os lugares pesquisados em dezembro de 2026.
- `precos.js` guarda referências de preço, datas, fontes e aliases. Atualize o valor somente depois de abrir a fonte oficial; use `null` se não conseguir confirmar o preço atual. Ao alterar dados em uma instalação PWA, aumente a versão `CACHE` em `sw.js` para renovar o conteúdo offline.
- `app.js` contém a lógica.
- `grupos.js` contém a interface de login e grupos; `backend/schema.sql` contém as regras de acesso e votação no servidor. Sem `backend-config.js` preenchido, a interface mostra o estado de ativação.
- `sw.js` e `manifest.webmanifest` permitem instalação e cache quando hospedado em origem segura.
- Na pasta local de trabalho, `versao-multicidades/`, `versao-anterior/` e `versao-inicial/` guardam cópias antigas. Elas não fazem parte do repositório público.

Experimente adicionar uma sugestão em `dados.js`, alterar uma cor em `estilo.css` ou acrescentar um custo de estacionamento à calculadora.

