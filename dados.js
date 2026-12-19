"use strict";
// Para ampliar a cobertura, acrescente uma cidade e sugestões com fonte verificável.
const CIDADES = [
  {id:"sbc", nome:"São Bernardo do Campo", estado:"SP"},
  {id:"sa", nome:"Santo André", estado:"SP"},
  {id:"scs", nome:"São Caetano do Sul", estado:"SP"},
  {id:"diadema", nome:"Diadema", estado:"SP"},
  {id:"sp", nome:"São Paulo", estado:"SP"},
  {id:"rio", nome:"Rio de Janeiro", estado:"RJ"},
  {id:"bh", nome:"Belo Horizonte", estado:"MG"},
  {id:"curitiba", nome:"Curitiba", estado:"PR"},
  {id:"poa", nome:"Porto Alegre", estado:"RS"},
  {id:"brasilia", nome:"Brasília", estado:"DF"},
  {id:"salvador", nome:"Salvador", estado:"BA"},
  {id:"recife", nome:"Recife", estado:"PE"},
  {id:"fortaleza", nome:"Fortaleza", estado:"CE"}
];
const SUGESTOES = [
  {id:"sbc-estoril", cidade:"sbc", nome:"Parque Natural Estoril", categoria:"Ao ar livre", bairro:"Riacho Grande", descricao:"Natureza e paisagens da represa Billings. A caminhada é uma das opções no parque.", imagem:"estoril.jpg", fonte:"https://www.saobernardo.sp.gov.br/documents/10181/20848/Parque%2BEstoril%2B-%2Bpode%2Bn%C3%A3o%2Bpode.pdf/3363ae4c-da5e-415e-954d-4c59b139dc71"},
  {id:"sbc-chacara", cidade:"sbc", nome:"Chácara Silvestre", categoria:"Cultura", bairro:"Nova Petrópolis", descricao:"Patrimônio e cultura popular em São Bernardo.", fonte:"https://saobernardo.sp.gov.br/web/cultura/historia-da-cidade"},
  {id:"sbc-cinema", cidade:"sbc", nome:"Cinema no Golden Square", categoria:"Cultura", bairro:"Vila Marlene", descricao:"Escolha um filme e estime ingressos e lanches para o grupo.", imagem:"golden-square.jpg", fonte:"https://www.ingresso.com/cinema/cinemark-golden-square"},
  {id:"sbc-gaia", cidade:"sbc", nome:"Almoço no Gaia", categoria:"Comer & jogar", bairro:"Demarchi", descricao:"Frango com polenta e conversa à mesa.", fonte:"https://gaiarestaurante.com.br/"},
  {id:"sa-central", cidade:"sa", nome:"Parque Central", categoria:"Ao ar livre", bairro:"Vila Assunção", descricao:"Caminhos, lago e áreas verdes no coração da cidade.", imagem:"parque-central.jpg", fonte:"https://www3.santoandre.sp.gov.br/turismosantoandre/parque-central/"},
  {id:"sa-sabina", cidade:"sa", nome:"Sabina Escola Parque", categoria:"Cultura", bairro:"Vila Eldízia", descricao:"Ciência e experiências para aprender brincando.", fonte:"https://www3.santoandre.sp.gov.br/turismosantoandre/sabina/"},
  {id:"scs-chico", cidade:"scs", nome:"Espaço Verde Chico Mendes", categoria:"Ao ar livre", bairro:"Cerâmica", descricao:"Um passeio entre árvores e jardins.", imagem:"chico-mendes.jpg", fonte:"https://saocaetanodosul.sp.gov.br/noticia/2385"},
  {id:"diadema-paco", cidade:"diadema", nome:"Parque do Paço", categoria:"Ao ar livre", bairro:"Centro", descricao:"Uma volta no parque próximo ao Paço Municipal.", fonte:"https://www.cmdiadema.sp.gov.br/legislacao/leis_integra.php?chave=448224"},
  {id:"sp-ibirapuera", cidade:"sp", nome:"Piquenique no Ibirapuera", categoria:"Ao ar livre", bairro:"Vila Mariana", descricao:"Canga, lanche e um cantinho no parque.", imagem:"ibirapuera.jpg", fonte:"https://hml.urbiaparques.com.br/parques/ibirapuera"},
  {id:"sp-belas", cidade:"sp", nome:"Sessão no Cine Belas Artes", categoria:"Cultura", bairro:"Consolação", descricao:"Escolha um filme em um cinema de rua. Dá para combinar com um café depois.", imagem:"belas-artes.jpg", fonte:"https://www.cinebelasartes.com.br/"},
  {id:"sp-pina", cidade:"sp", nome:"Tarde na Pinacoteca", categoria:"Cultura", bairro:"Luz", descricao:"Arte e arquitetura no museu.", imagem:"pinacoteca.jpg", fonte:"https://pinacoteca.org.br/visita/planeje-sua-visita/"},
  {id:"sp-villa", cidade:"sp", nome:"Passeio no Villa-Lobos", categoria:"Ao ar livre", bairro:"Alto de Pinheiros", descricao:"Caminhe ou leve sua bicicleta e jogos. Aluguel e lanches ficam à parte.", imagem:"villa-lobos.jpg", fonte:"https://parquevillalobos.com.br/"},
  {id:"sp-beco", cidade:"sp", nome:"Passeio no Beco do Batman", categoria:"Ao ar livre", bairro:"Vila Madalena", descricao:"Arte urbana pelas ruas da região.", imagem:"beco-batman.jpg", fonte:"https://prefeitura.sp.gov.br/web/pinheiros/w/cultura-na-subpi-beco-do-batman"},
  {id:"sp-futebol", cidade:"sp", nome:"Museu do Futebol", categoria:"Cultura", bairro:"Pacaembu", descricao:"Histórias do esporte dentro do estádio.", imagem:"museu-futebol.jpg", fonte:"https://museudofutebol.org.br/"},
  {id:"rio-amanha", cidade:"rio", nome:"Museu do Amanhã", categoria:"Cultura", bairro:"Centro", descricao:"Ciência e futuros possíveis na Praça Mauá.", imagem:"museu-amanha.jpg", fonte:"https://museudoamanha.org.br/visite/horarios-e-ingressos/"},
  {id:"bh-liberdade", cidade:"bh", nome:"Praça da Liberdade", categoria:"Ao ar livre", bairro:"Funcionários", descricao:"Jardins e arquitetura no Circuito Liberdade.", imagem:"praca-liberdade.jpg", fonte:"https://portalbelohorizonte.com.br/node/4826"},
  {id:"curitiba-jardim", cidade:"curitiba", nome:"Jardim Botânico", categoria:"Ao ar livre", bairro:"Jardim Botânico", descricao:"Passeio pela estufa e seus jardins.", imagem:"jardim-curitiba.jpg", fonte:"https://linhaturismo.curitiba.pr.gov.br/detalhes-atracao-turistica?id=5"},
  {id:"poa-farroupilha", cidade:"poa", nome:"Parque Farroupilha", categoria:"Ao ar livre", bairro:"Bom Fim", descricao:"Uma tarde na Redenção.", imagem:"farroupilha.jpg", fonte:"https://prefeitura.poa.br/smamus/parque-farroupilha-redencao"},
  {id:"brasilia-catedral", cidade:"brasilia", nome:"Catedral Metropolitana", categoria:"Cultura", bairro:"Plano Piloto", descricao:"Arquitetura marcante no centro da capital.", imagem:"catedral-brasilia.jpg", fonte:"https://www.turismo.df.gov.br/documents/d/setur/rota-acessivel-arquitetonica-v4-capa-b-2-1-1-pdf"},
  {id:"salvador-pelo", cidade:"salvador", nome:"Passeio no Pelourinho", categoria:"Cultura", bairro:"Centro Histórico", descricao:"Caminhe pelas ruas e espaços históricos.", imagem:"pelourinho.jpg", fonte:"https://www.salvadordabahia.com/centro-historico/"},
  {id:"recife-marco", cidade:"recife", nome:"Marco Zero", categoria:"Ao ar livre", bairro:"Recife Antigo", descricao:"Conheça a praça e as ruas do Recife Antigo.", imagem:"marco-zero.jpg", fonte:"https://recentro.recife.pe.gov.br/parque-de-esculturas-francisco-brennand/"},
  {id:"fortaleza-dragao", cidade:"fortaleza", nome:"Centro Dragão do Mar", categoria:"Cultura", bairro:"Praia de Iracema", descricao:"Escolha uma programação cultural no centro.", imagem:"dragao-mar.jpg", fonte:"https://dragaodomar.org.br/"}
];





