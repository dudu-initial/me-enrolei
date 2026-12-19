"use strict";
// Valores consultados em 19/12/2026. São referências publicadas, nunca uma cotação ao vivo.
// min/max são por pessoa para ingresso ou acesso ao local. Consumo e deslocamento não entram.
// Um preço ausente permanece null e não participa do filtro por orçamento.
const PRECO_CONSULTA = "19/12/2026";
const PRECOS = {
  "sbc-estoril": {min:null,max:null,escopo:"Ingresso",nota:"Tabela oficial de 2025 indicava R$ 15,00 inteira e gratuidade para munícipe credenciado. A própria resolução prevê reajuste em janeiro de 2026; valor atual não confirmado.",fonte:"https://www.saobernardo.sp.gov.br/documents/10181/2045904/NM%2B2518%2Bde%2B25.04.2025%2B-%2B%2BConteu%CC%81do%2BIntegral.pdf/96edc0b3-5834-1a2b-794a-f0693fd8d0da#page=19",referencia:"25/04/2025"},
  "sbc-chacara": {min:0,max:0,escopo:"Entrada",nota:"Entrada gratuita indicada no Guia da Cidade de agosto de 2025.",fonte:"https://www.saobernardo.sp.gov.br/documents/10181/2293544/GUIA_DA_CIDADE_AGOSTO_compressed.pdf/0a7f90e9-00d3-5ee7-7f23-c7903137e664#page=35",referencia:"08/2025"},
  "sbc-cinema": {min:null,max:null,escopo:"Ingresso",nota:"Preço varia por filme, dia, sala e benefício. Consulte a sessão no site do cinema.",fonte:"https://www.cinemark.com.br/cinema",referencia:"19/12/2026"},
  "sbc-gaia": {min:null,max:null,escopo:"Refeição",nota:"O cardápio oficial lista pratos, sem valores por pessoa.",fonte:"https://gaiarestaurante.com.br/cardapio/",referencia:"19/12/2026"},
  "sa-central": {min:0,max:0,escopo:"Entrada",nota:"Entrada gratuita no inventário turístico municipal.",fonte:"https://www3.santoandre.sp.gov.br/turismosantoandre/wp-content/uploads/2024/11/Anexo-I-Inventario-da-Oferta-Turistica-de-Santo-Andre-2024-1.pdf#page=115",referencia:"2024"},
  "scs-chico": {min:0,max:0,escopo:"Entrada",nota:"Entrada gratuita, conforme página da Prefeitura.",fonte:"https://saocaetanodosul.sp.gov.br/noticia/1549",referencia:"18/01/2021"},
  "sp-ibirapuera": {min:0,max:0,escopo:"Entrada",nota:"Entrada gratuita no site da administradora. Lanches e transporte à parte.",fonte:"https://hml.urbiaparques.com.br/parques/ibirapuera",referencia:"19/12/2026"},
  "sp-belas": {min:20,max:40,escopo:"Inteira, programação regular",nota:"R$ 20 segunda, R$ 34 terça e quarta, R$ 40 quinta a domingo. Filmes especiais podem ter outro valor.",fonte:"https://www.cinebelasartes.com.br/programacao-regular/",referencia:"19/12/2026"},
  "sp-pina": {min:40,max:40,escopo:"Inteira na bilheteria",nota:"Meia R$ 20. Compra online acrescenta R$ 2. Há dias e grupos com gratuidade.",fonte:"https://pinacoteca.org.br/visita/ingresso/",referencia:"19/12/2026"},
  "sp-villa": {min:0,max:0,escopo:"Entrada",nota:"Entrada gratuita. Aluguel de bicicleta, comida e transporte não incluídos.",fonte:"https://parquevillalobos.com.br/",referencia:"19/12/2026"},
  "sp-futebol": {min:25,max:25,escopo:"Inteira",nota:"Meia R$ 12,50; entrada gratuita às terças-feiras e para crianças até 7 anos.",fonte:"https://museudofutebol.org.br/horarios-e-ingressos/",referencia:"19/12/2026"},
  "rio-amanha": {min:40,max:40,escopo:"Inteira",nota:"Meia R$ 20; algumas gratuidades exigem comprovação.",fonte:"https://museudoamanha.org.br/visite/horarios-e-ingressos/",referencia:"19/12/2026"},
  "curitiba-jardim": {min:0,max:0,escopo:"Acesso",nota:"Acesso gratuito informado pela Prefeitura de Curitiba.",fonte:"https://www.curitiba.pr.gov.br/conteudo/jardim-botanico-municipal-de-curitiba/287",referencia:"19/12/2026"}
};
// Novos lugares: a fonte confirma o local, mas não pressupõe valor zero.
for(const item of NOVAS_SUGESTOES){
  PRECOS[item.id]={min:null,max:null,escopo:item.categoria==="Comer & jogar"?"Consumo":"Ingresso ou acesso",nota:"Valor atual não confirmado nesta pesquisa. Consulte o lugar antes de sair.",fonte:item.fonte,referencia:PRECO_CONSULTA};
}
for(const item of SUGESTOES){
  PRECOS[item.id] ||= {min:null,max:null,escopo:"Ingresso ou acesso",nota:"Valor atual não confirmado nesta pesquisa. Consulte o lugar antes de sair.",fonte:item.fonte,referencia:PRECO_CONSULTA};
}
PRECOS["sp-masp"]={min:85,max:85,escopo:"Inteira",nota:"Terça gratuita e sexta após 18h, com agendamento; meia e outras gratuidades dependem de condições.",fonte:"https://www.masp.org.br/visite",referencia:PRECO_CONSULTA};
PRECOS["rio-lage"]={min:0,max:0,escopo:"Entrada no parque",nota:"Entrada gratuita informada pela Riotur; consumo e atividades à parte.",fonte:"https://www.riotur.rio/o-que-fazer/parque-lage-corcovado",referencia:PRECO_CONSULTA};
const ID_CANONICO = {"sbc-trilha":"sbc-estoril","sp-cafe":"sp-belas","sp-jogos":"sp-villa"};
const ALIASES = {
  sbc: {"caminhada no estoril":"sbc-estoril","parque estoril":"sbc-estoril","parque natural municipal estoril":"sbc-estoril"},
  sp: {"cine belas artes":"sp-belas","café depois do filme":"sp-belas","jogos no parque":"sp-villa","parque villa lobos":"sp-villa"}
};
function canonico(id){return ID_CANONICO[id] || id;}
function normalizarNome(nome){return nome.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("pt-BR").replace(/[^a-z0-9]+/g," ").trim();}


