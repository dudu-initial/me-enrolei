"use strict";
// Lugares adicionais verificados em páginas públicas em 19/12/2026.
// Cada ID representa um lugar, mesmo quando a descrição sugere várias atividades nele.
const NOVAS_SUGESTOES = [
  {id:"sbc-crianca",cidade:"sbc",nome:"Cidade da Criança",categoria:"Cultura",bairro:"Jardim do Mar",descricao:"Parque temático para escolher atrações em família; confira ingressos antes.",fonte:"https://www.cidadedacrianca.com.br/"},
  {id:"sbc-salvador",cidade:"sbc",nome:"Parque Salvador Arena",categoria:"Ao ar livre",bairro:"Rudge Ramos",descricao:"Caminhada e pausa ao ar livre perto do Mercado Municipal.",fonte:"https://www.consorcioabc.sp.gov.br/pagina/112/abctur/"},
  {id:"sbc-pinacoteca",cidade:"sbc",nome:"Pinacoteca de São Bernardo",categoria:"Cultura",bairro:"Jardim do Mar",descricao:"Arte visual no acervo municipal; confira a programação.",fonte:"https://cadastro.museus.gov.br/museus/pinacoteca-de-sao-bernardo-do-campo/"},
  {id:"sa-vila",cidade:"sa",nome:"Vila de Paranapiacaba",categoria:"Cultura",bairro:"Paranapiacaba",descricao:"Caminhe pela vila ferroviária; museus e trilhas têm regras próprias.",fonte:"https://www3.santoandre.sp.gov.br/turismosantoandre/vila-ferroviaria-paranapiacaba/"},
  {id:"sa-nascentes",cidade:"sa",nome:"Parque Nascentes de Paranapiacaba",categoria:"Ao ar livre",bairro:"Paranapiacaba",descricao:"Trilhas na Mata Atlântica somente com monitor credenciado.",fonte:"https://www3.santoandre.sp.gov.br/turismosantoandre/parque-nascentes-de-paranapiacaba-2/"},
  {id:"sa-sesc",cidade:"sa",nome:"Sesc Santo André",categoria:"Cultura",bairro:"Vila Guiomar",descricao:"Exposições, teatro, atividades e comedoria; veja a programação.",fonte:"https://www.sescsp.org.br/unidades/santo-andre/"},
  {id:"scs-treviso",cidade:"scs",nome:"Parque Província de Treviso",categoria:"Ao ar livre",bairro:"Fundação",descricao:"Área verde com caminhada, ciclovia e espaços de lazer.",fonte:"https://desenvolve.saocaetanodosul.sp.gov.br/service/15"},
  {id:"scs-museu",cidade:"scs",nome:"Museu Histórico Municipal",categoria:"Cultura",bairro:"Fundação",descricao:"História de São Caetano no antigo Palacete De Nardi.",fonte:"https://www.fpm.org.br/Sobre/Museu/1"},
  {id:"diadema-jardim",cidade:"diadema",nome:"Jardim Botânico de Diadema",categoria:"Ao ar livre",bairro:"Inamar",descricao:"Trilhas e Borboletário no mesmo jardim; confirme agendamento da visita guiada.",fonte:"https://www.consorcioabc.sp.gov.br/pagina/112/abctur/"},
  {id:"sp-tomie",cidade:"sp",nome:"Instituto Tomie Ohtake",categoria:"Cultura",bairro:"Pinheiros",descricao:"Exposições de arte e arquitetura contemporânea.",fonte:"https://www.institutotomieohtake.org.br/visite/"},
  {id:"sp-sesc-pompeia",cidade:"sp",nome:"Sesc Pompeia",categoria:"Cultura",bairro:"Pompeia",descricao:"Passeio pela arquitetura de Lina Bo Bardi e programação cultural.",fonte:"https://www.sescsp.org.br/unidades/pompeia/"},
  {id:"sp-farol",cidade:"sp",nome:"Farol Santander",categoria:"Cultura",bairro:"Centro",descricao:"Exposições e vista do centro histórico; atividades variam.",fonte:"https://www.farolsantander.com.br/sp"},
  {id:"sp-masp",cidade:"sp",nome:"MASP",categoria:"Cultura",bairro:"Bela Vista",descricao:"Arte na Paulista; há dias e condições de gratuidade.",fonte:"https://www.masp.org.br/visite"},
  {id:"sp-ccbb",cidade:"sp",nome:"CCBB São Paulo",categoria:"Cultura",bairro:"Centro Histórico",descricao:"Exposições, cinema e teatro em um prédio histórico.",fonte:"https://ccbb.com.br/sao-paulo/servicos/"},
  {id:"sp-rosas",cidade:"sp",nome:"Casa das Rosas",categoria:"Cultura",bairro:"Bela Vista",descricao:"Museu e jardim na Paulista; o jardim tem acesso livre.",fonte:"https://casadasrosas.org.br/visite/"},
  {id:"rio-lage",cidade:"rio",nome:"Parque Lage",categoria:"Ao ar livre",bairro:"Jardim Botânico",descricao:"Jardins e casarão aos pés do Corcovado; trilha exige preparo.",fonte:"https://www.riotur.rio/o-que-fazer/parque-lage-corcovado"},
  {id:"rio-selaron",cidade:"rio",nome:"Escadaria Selarón",categoria:"Cultura",bairro:"Lapa",descricao:"Mosaicos coloridos em uma caminhada pela Lapa.",fonte:"https://riotur.rio/editorial/boulevard-selaron-escadaria-selaron/"},
  {id:"rio-mar",cidade:"rio",nome:"Museu de Arte do Rio",categoria:"Cultura",bairro:"Centro",descricao:"Exposições e vista da região portuária.",fonte:"https://museudeartedorio.org.br/visite/horarios-e-ingresso/"},
  {id:"rio-jardim",cidade:"rio",nome:"Jardim Botânico do Rio",categoria:"Ao ar livre",bairro:"Jardim Botânico",descricao:"Trilhas entre coleções de plantas; consulte o ingresso.",fonte:"https://www.riotur.rio/o-que-fazer?categoria=atracao"},
  {id:"bh-mercado",cidade:"bh",nome:"Mercado Central de Belo Horizonte",categoria:"Comer & jogar",bairro:"Centro",descricao:"Queijos, doces e comida mineira; escolha quanto consumir.",fonte:"https://www.mercadocentral.com.br/"},
  {id:"bh-baile",cidade:"bh",nome:"Casa do Baile",categoria:"Cultura",bairro:"Pampulha",descricao:"Arquitetura e exposições junto à Lagoa da Pampulha.",fonte:"https://prefeitura.pbh.gov.br/fundacao-municipal-de-cultura/museus/casadobaile"},
  {id:"bh-parque",cidade:"bh",nome:"Parque Municipal Américo Renné Giannetti",categoria:"Ao ar livre",bairro:"Centro",descricao:"Alamedas e árvores centenárias no centro de BH.",fonte:"https://portalbelohorizonte.com.br/node/4804"},
  {id:"bh-kubitschek",cidade:"bh",nome:"Museu Casa Kubitschek",categoria:"Cultura",bairro:"Pampulha",descricao:"Casa modernista e acervo no Conjunto da Pampulha.",fonte:"https://portalbelohorizonte.com.br/o-que-fazer/arte-e-cultura/museus/museu-casa-kubitschek"},
  {id:"curitiba-barigui",cidade:"curitiba",nome:"Parque Barigui",categoria:"Ao ar livre",bairro:"Bigorrilho",descricao:"Caminhada, ciclovia e pausa à beira do lago.",fonte:"https://www.curitiba.pr.gov.br/conteudo/parque-barigui-de-curitiba/292"},
  {id:"curitiba-opera",cidade:"curitiba",nome:"Ópera de Arame",categoria:"Cultura",bairro:"Abranches",descricao:"Arquitetura sobre o lago no Parque das Pedreiras.",fonte:"https://linhaturismo.curitiba.pr.gov.br/detalhes-atracao-turistica?id=16"},
  {id:"curitiba-mon",cidade:"curitiba",nome:"Museu Oscar Niemeyer",categoria:"Cultura",bairro:"Centro Cívico",descricao:"Arte e arquitetura no museu conhecido como Olho.",fonte:"https://www.museuoscarniemeyer.org.br/visite"},
  {id:"curitiba-tangua",cidade:"curitiba",nome:"Parque Tanguá",categoria:"Ao ar livre",bairro:"Taboão",descricao:"Mirante, jardins e lago em antigas pedreiras.",fonte:"https://locais.curitiba.pr.gov.br/parque-municipal-tangua/1552/"},
  {id:"poa-orla",cidade:"poa",nome:"Orla Moacyr Scliar",categoria:"Ao ar livre",bairro:"Centro Histórico",descricao:"Caminhada e pôr do sol à margem do Guaíba.",fonte:"https://www.prefeitura.poa.br/smamus/orla-moacyr-scliar"},
  {id:"poa-quintana",cidade:"poa",nome:"Casa de Cultura Mario Quintana",categoria:"Cultura",bairro:"Centro Histórico",descricao:"Salas culturais no antigo Hotel Majestic.",fonte:"https://www.ccmq.com.br/visitacao/"},
  {id:"poa-capitolio",cidade:"poa",nome:"Cinemateca Capitólio",categoria:"Cultura",bairro:"Centro Histórico",descricao:"Cinema de repertório; confira sessões e recesso.",fonte:"https://prefeitura.poa.br/smc/espacos-culturais"},
  {id:"brasilia-torre",cidade:"brasilia",nome:"Torre de TV e feira",categoria:"Cultura",bairro:"Eixo Monumental",descricao:"Mirante e feira de artesanato; confira o acesso ao mirante.",fonte:"https://www.turismo.df.gov.br/documents/5622729/8427770/Guia-Roteiros-Brasilia-Portugues_.pdf#page=36"},
  {id:"brasilia-pontao",cidade:"brasilia",nome:"Pontão do Lago Sul",categoria:"Ao ar livre",bairro:"Lago Sul",descricao:"Passeio à beira do Lago Paranoá; restaurantes à parte.",fonte:"https://www.turismo.df.gov.br/documents/5622729/8427770/Mapa_CAT-A3_v2_verso.pdf#page=1"},
  {id:"brasilia-ccbb",cidade:"brasilia",nome:"CCBB Brasília",categoria:"Cultura",bairro:"Setor de Clubes Sul",descricao:"Exposições e apresentações; confira a programação.",fonte:"https://ccbb.com.br/brasilia/normas-de-visitacao/"},
  {id:"salvador-farol",cidade:"salvador",nome:"Farol da Barra",categoria:"Cultura",bairro:"Barra",descricao:"Visite o forte e o Museu Náutico; ingresso a confirmar.",fonte:"https://www.salvadordabahia.com/experiencias/farol-da-barra/"},
  {id:"salvador-casa",cidade:"salvador",nome:"Casa do Rio Vermelho",categoria:"Cultura",bairro:"Rio Vermelho",descricao:"Memorial de Jorge Amado e Zélia Gattai.",fonte:"https://www.salvadordabahia.com/experiencias/casa-do-rio-vermelho/"},
  {id:"salvador-elevador",cidade:"salvador",nome:"Elevador Lacerda",categoria:"Cultura",bairro:"Comércio",descricao:"Ligação entre Cidade Baixa e Cidade Alta com vista da baía.",fonte:"https://www.salvadordabahia.com/experiencias/elevador-lacerda/"},
  {id:"salvador-porto",cidade:"salvador",nome:"Praia do Porto da Barra",categoria:"Ao ar livre",bairro:"Barra",descricao:"Banho de mar e pôr do sol; consumo e aluguel à parte.",fonte:"https://www.salvadordabahia.com/experiencias/praia-do-porto-da-barra/"},
  {id:"recife-frevo",cidade:"recife",nome:"Paço do Frevo",categoria:"Cultura",bairro:"Recife Antigo",descricao:"Música, dança e memória do frevo em um centro cultural.",fonte:"https://www2.recife.pe.gov.br/servico/paco-do-frevo"},
  {id:"recife-sertao",cidade:"recife",nome:"Cais do Sertão",categoria:"Cultura",bairro:"Recife Antigo",descricao:"Museu interativo dedicado às culturas do sertão.",fonte:"https://visit.recife.pe.gov.br/lugar/cais-do-sertao/"},
  {id:"recife-jaqueira",cidade:"recife",nome:"Parque da Jaqueira",categoria:"Ao ar livre",bairro:"Jaqueira",descricao:"Caminhada, piquenique e espaços de convivência.",fonte:"https://visit.recife.pe.gov.br/lugar/parque-da-jaqueira/"},
  {id:"fortaleza-coco",cidade:"fortaleza",nome:"Parque Estadual do Cocó",categoria:"Ao ar livre",bairro:"Cocó",descricao:"Trilhas e atividades ambientais no parque urbano.",fonte:"https://www.sema.ce.gov.br/2026/03/13/vem-pro-parque-reune-diversao-oficinas-ambientais-e-espetaculo-infantil-no-fim-de-semana-no-parque-do-coco/"},
  {id:"fortaleza-peixes",cidade:"fortaleza",nome:"Mercado dos Peixes",categoria:"Comer & jogar",bairro:"Mucuripe",descricao:"Escolha frutos do mar no mercado; consumo varia.",fonte:"https://fortaleza.ce.gov.br/noticias/ferias-de-julho-em-fortaleza-bicicletar-oferece-dicas-de-passeios-turisticos"},
  {id:"fortaleza-theatro",cidade:"fortaleza",nome:"Theatro José de Alencar",categoria:"Cultura",bairro:"Centro",descricao:"Arquitetura histórica, visitas e espetáculos.",fonte:"https://mapacultural.secult.ce.gov.br/espaco/317/"}
];
SUGESTOES.push(...NOVAS_SUGESTOES);
// Quando não há foto licenciada do próprio lugar, usamos uma vista real da cidade.
// A legenda visível deixa claro o que a foto mostra.
const FOTOS_DA_CIDADE={
  sbc:["estoril.jpg","Parque Natural Estoril"],sa:["parque-central.jpg","Parque Central"],
  scs:["chico-mendes.jpg","Espaço Verde Chico Mendes"],diadema:["diadema-nova.jpg","vista de Diadema"],
  sp:["ibirapuera.jpg","Parque Ibirapuera"],rio:["museu-amanha.jpg","Museu do Amanhã"],
  bh:["praca-liberdade.jpg","Praça da Liberdade"],curitiba:["jardim-curitiba.jpg","Jardim Botânico"],
  poa:["farroupilha.jpg","Parque Farroupilha"],brasilia:["catedral-brasilia.jpg","Catedral Metropolitana"],
  salvador:["pelourinho.jpg","Pelourinho"],recife:["marco-zero.jpg","Marco Zero"],
  fortaleza:["dragao-mar.jpg","Centro Dragão do Mar"]
};
for(const item of SUGESTOES){
  if(!item.imagem){[item.imagem,item.imagemIlustrativa]=FOTOS_DA_CIDADE[item.cidade];}
}
