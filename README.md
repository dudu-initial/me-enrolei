# me enROLÊi

Abra no celular: [dudu-initial.github.io/me-enrolei](https://dudu-initial.github.io/me-enrolei/).

Abra `index.html` com dois cliques no Windows ou no navegador do celular, caso copie a pasta para ele. O app é feito em HTML, CSS e JavaScript, sem dependências.

## Como usar

1. Escolha sua cidade.
2. Filtre e marque as sugestões que toparia. Em **Quanto posso gastar?**, informe um teto por pessoa ou para todo o grupo antes de sortear. Com R$ 0, entram apenas acessos confirmadamente gratuitos. O sorteio usa as selecionadas que cabem no filtro.
3. Sorteie ou toque em **Planejar custos** em um cartão. A referência de preço, a fonte e a data aparecem ao lado da calculadora. O resultado do sorteio também mostra o valor de acesso.
4. Ajuste a quantidade de pessoas, ingresso, comida, transporte e extras. Os totais mudam na hora. Os valores preenchidos são salvos por lugar e também entram no filtro por orçamento.
5. Se o grupo realmente foi ao local sorteado, toque em **Confirmar que fomos**. Só essa confirmação entra no ranking.
6. Apelidos aparecem no ranking local apenas se você preencher o campo e marcar a opção de inclusão.

O app guarda **referências pesquisadas em 19/12/2026**, sem consulta ao vivo. Valores publicados podem mudar. A faixa mostrada geralmente cobre apenas ingresso ou entrada, não é uma média de gasto total. Para caber no teto, o filtro usa o **maior valor da faixa** e soma consumo, transporte e extras que você preencher. Custos não pesquisados ficam fora da conta; eles **não são considerados gratuitos**. Lugares sem valor necessário confirmado ficam fora do filtro até você informar um custo no planejamento. Se o filtro ficar vazio, limpe o teto para acessar os cartões e editar os custos. Confira os preços antes de sair.

## Cidades e dados

Há 13 cidades cadastradas. São Bernardo do Campo tem quatro lugares iniciais, Santo André tem dois, São Paulo tem seis. São Caetano do Sul, Diadema, Rio de Janeiro, Belo Horizonte, Curitiba, Porto Alegre, Brasília, Salvador, Recife e Fortaleza têm um lugar inicial cada. Atividades no mesmo lugar foram reunidas: por exemplo, caminhada no Estoril faz parte do Parque Natural Estoril. As sugestões ficam em `dados.js`; preços, aliases e IDs canônicos ficam em `precos.js`. As fotos ficam em `imagens/`. Consulte `CREDITOS.md` para licenças, fontes oficiais e preços.

`app.js` cuida dos filtros, sorteio, orçamento, confirmação e ranking. As escolhas, orçamentos e confirmações ficam em `localStorage` neste navegador. O ranking é demonstrativo e não é compartilhado com outras pessoas ou aparelhos. Um ranking público exigiria servidor, autenticação e proteção contra registros falsos. Apagar os dados do navegador também apaga o ranking local.

## Uso no celular

A página adapta o layout para telas estreitas. Há manifesto e service worker para instalação como app e cache offline. A instalação exige **HTTPS ou localhost**. Ao abrir `index.html` diretamente, o site funciona, mas a instalação PWA e o cache do service worker não ficam disponíveis. Os links externos dos lugares sempre exigem internet.

## Para estudar

- `index.html` organiza a interface.
- `estilo.css` define aparência e ajustes responsivos.
- `dados.js` contém cidades e sugestões.
- `precos.js` guarda referências de preço, datas, fontes e aliases. Atualize o valor somente depois de abrir a fonte oficial; use `null` se não conseguir confirmar o preço atual. Ao alterar dados em uma instalação PWA, aumente a versão `CACHE` em `sw.js` para renovar o conteúdo offline.
- `app.js` contém a lógica.
- `sw.js` e `manifest.webmanifest` permitem instalação e cache quando hospedado em origem segura.
- Na pasta local de trabalho, `versao-multicidades/`, `versao-anterior/` e `versao-inicial/` guardam cópias antigas. Elas não fazem parte do repositório público.

Experimente adicionar uma sugestão em `dados.js`, alterar uma cor em `estilo.css` ou acrescentar um custo de estacionamento à calculadora.

