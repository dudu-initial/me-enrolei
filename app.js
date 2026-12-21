"use strict";
const $ = seletor => document.querySelector(seletor);
const moeda = valor => new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(valor);
const chave = "sorteador-role-v3";
const estadoInicial = () => ({cidade:"sbc", personalizadas:[], selecionadas:SUGESTOES.map(x=>x.id), orcamentos:{}, visitas:[]});
let estado = estadoInicial();
try {
  const salvo = JSON.parse(localStorage.getItem(chave));
  if (salvo && typeof salvo === "object") {
    estado = {...estado, ...salvo};
    if (!CIDADES.some(x=>x.id===estado.cidade)) estado.cidade="sbc";
    for (const campo of ["personalizadas","selecionadas","visitas"]) if(!Array.isArray(estado[campo])) estado[campo]=[];
    if (!estado.orcamentos || typeof estado.orcamentos !== "object") estado.orcamentos={};
  } else {
    // Mantém as ideias personalizadas da versão anterior em São Paulo.
    const anterior = JSON.parse(localStorage.getItem("sorteador-role-v2"));
    if (anterior && Array.isArray(anterior.personalizadas)) {
      estado.personalizadas = anterior.personalizadas.filter(x=>x && typeof x.nome==="string").map((x,i)=>({
        id:"importada-"+i, cidade:"sp", nome:x.nome, categoria:"Minhas ideias", bairro:"Sua escolha", descricao:"Ideia salva na versão anterior."
      }));
      const mapa={ibirapuera:"sp-ibirapuera",belas:"sp-belas",pinacoteca:"sp-pina",villa:"sp-villa",beco:"sp-beco",futebol:"sp-futebol",cafe:"sp-cafe",jogos:"sp-jogos"};
      if (Array.isArray(anterior.selecionadas)) {
        estado.selecionadas=estado.selecionadas.filter(id=>!id.startsWith("sp-"));
        estado.selecionadas.push(...anterior.selecionadas.map(id=>mapa[id] || estado.personalizadas.find(x=>x.id==="importada-"+anterior.personalizadas.findIndex(y=>y.id===id))?.id).filter(Boolean));
      } else estado.selecionadas.push(...estado.personalizadas.map(x=>x.id));
    }
  }
} catch { $("#aviso").textContent="Não foi possível recuperar as escolhas salvas."; }
// IDs antigos continuam apontando para o mesmo lugar após unir atividades duplicadas.
estado.selecionadas=[...new Set(estado.selecionadas.map(canonico))];
estado.visitas=estado.visitas.map(v=>({...v,id:canonico(v.id),nome:SUGESTOES.find(x=>x.id===canonico(v.id))?.nome||v.nome}));
for(const [id,valor] of Object.entries(estado.orcamentos)) {
  const destino=canonico(id);
  if(destino!==id){estado.orcamentos[destino] ||= valor;delete estado.orcamentos[id];}
}
function idPorNome(cidade,nome){
  const chaveNome=normalizarNome(nome);
  const alias=Object.entries(ALIASES[cidade]||{}).find(([texto])=>normalizarNome(texto)===chaveNome);
  return alias?.[1] || SUGESTOES.find(x=>x.cidade===cidade && normalizarNome(x.nome)===chaveNome)?.id;
}
estado.personalizadas=estado.personalizadas.filter(x=>!idPorNome(x.cidade,x.nome));
if(!estado.catalogoExpandido){
  estado.selecionadas=[...new Set([...estado.selecionadas,...NOVAS_SUGESTOES.map(x=>x.id)])];
  estado.catalogoExpandido=true;
}
const grade=$("#grade");
let filtro="Todas";
let plano=null;
let sorteado=null;
function salvar() {
  try {localStorage.setItem(chave,JSON.stringify(estado));}
  catch {$("#aviso").textContent="O navegador não permitiu salvar os dados.";}
}
function todos() {return [...SUGESTOES,...estado.personalizadas].filter(x=>x.cidade===estado.cidade);}
function valorCampo(id){const texto=$("#"+id).value;const valor=Number(texto);return texto==="" || !Number.isFinite(valor) || valor<0 ? null : valor;}
function custoConhecido(item,pessoas=1){
  const salvo=estado.orcamentos[item.id]||{};
  const referencia=PRECOS[item.id];
  const digitado=(campo)=>salvo[campo]!==undefined && salvo[campo]!=="" ? Number(salvo[campo]) : null;
  const refeicao=item.categoria==="Comer & jogar";
  let base=refeicao?digitado("comida"):digitado("ingresso");
  if(base===null && !refeicao)base=referencia?.max ?? null;
  if(base===null || !Number.isFinite(base) || base<0)return null;
  const adicionais=refeicao?(digitado("ingresso")||0):(digitado("comida")||0);
  return base+adicionais+(digitado("transporte")||0)+(digitado("extras")||0)/pessoas;
}
function limite(){const v=valorCampo("limite-valor");return v!==null && Number.isFinite(v)&&v>=0?v:null;}
function pessoasLimite(){return Math.max(1,Math.min(1000,Math.floor(Number($("#limite-pessoas").value))||1));}
function visiveis(){
  const teto=limite(),pessoas=pessoasLimite();
  return todos().filter(x=>(filtro==="Todas"||x.categoria===filtro) && (teto===null || (custoConhecido(x,pessoas)!==null && custoConhecido(x,pessoas)*($("#limite-tipo").value==="grupo"?pessoas:1)<=teto+0.00001)));
}
function ativos(){return visiveis().filter(x=>estado.selecionadas.includes(x.id));}
window.roleSnapshot=()=>({cidade:estado.cidade,opcoes:ativos().filter(x=>SUGESTOES.some(y=>y.id===x.id)).map(x=>x.id)});
window.roleMostrarPlano=id=>{const item=SUGESTOES.find(x=>x.id===id);if(!item)return;estado.cidade=item.cidade;mostrarCidade();definirPlano(item);};
function limparSorteio(){
  sorteado=null;
  $("#resultado-chamada").textContent="A sorte está esperando.";
  $("#resultado-nome").textContent="Qual vai ser?";
  $("#resultado-link").hidden=true;
  $("#resultado-preco").textContent="";
  $("#participantes-area").hidden=true;
}
function definirPlano(item) {
  plano=item;
  $("#plano-nome").textContent="Estimativa para "+item.nome;
  const referencia=PRECOS[item.id];
  const caixa=$("#preco-referencia");
  caixa.replaceChildren();
  const titulo=elemento("strong","",textoReferencia(item));
  const detalhe=elemento("p","",(referencia?.escopo||"Custo")+". "+(referencia?.nota||"Sem preço publicado nesta seleção.")+" Consulta: "+PRECO_CONSULTA+". Referência: "+(referencia?.referencia||"não disponível")+".");
  caixa.append(titulo,detalhe);
  if(referencia?.fonte){const link=elemento("a","",referencia.max===null?"Consultar página do lugar ↗":"Ver fonte do valor ↗");link.href=referencia.fonte;link.target="_blank";link.rel="noopener noreferrer";caixa.append(link);}
  const salvo=estado.orcamentos[item.id] || {};
  for (const id of ["pessoas","ingresso","comida","transporte","extras"]) {
    $("#"+id).value = salvo[id] ?? (id==="pessoas" ? 2 : id==="ingresso" && referencia?.max!==null && referencia?.max!==undefined ? referencia.max : "");
  }
  atualizarOrcamento(false);
}
function textoReferencia(item){
  const ref=PRECOS[item.id];
  if(!ref || ref.max===null)return "Valor necessário desconhecido";
  if(ref.max===0)return "Acesso gratuito";
  return (ref.min===ref.max?moeda(ref.max):moeda(ref.min)+" a "+moeda(ref.max))+" por pessoa · "+ref.escopo;
}
function numero(id){const valor=Number($("#"+id).value);return Number.isFinite(valor)&&valor>=0?valor:0;}
function atualizarOrcamento(guardar=true){
  const pessoas=Math.max(1,Math.min(1000,Math.floor(numero("pessoas"))||1));
  const obrigatorio=plano?.categoria==="Comer & jogar"?"comida":"ingresso";
  const base=plano?valorCampo(obrigatorio):null;
  if (guardar && plano) {
    estado.orcamentos[plano.id]=Object.fromEntries(["pessoas","ingresso","comida","transporte","extras"].map(id=>[id,$("#"+id).value]));
    salvar();
  }
  if(base===null){
    $("#total-grupo").textContent="—";$("#total-pessoa").textContent="—";
    $("#custo-aviso").textContent="Preencha o custo de "+(obrigatorio==="comida"?"comida":"ingresso ou acesso")+" para calcular. Desconhecido não é gratuito.";
    return;
  }
  const porPessoa=numero("ingresso")+numero("comida")+numero("transporte");
  const total=pessoas*porPessoa+numero("extras");
  $("#total-grupo").textContent=moeda(total);
  $("#total-pessoa").textContent=moeda(total/pessoas);
  $("#custo-aviso").textContent = numero("pessoas")<1 ? "Informe ao menos uma pessoa. O cálculo considera uma pessoa até você corrigir." : "Total com os valores preenchidos. Campos vazios de consumo e transporte não entram no cálculo.";
}
function elemento(tipo,classe,texto){
  const x=document.createElement(tipo);
  if(classe)x.className=classe;
  if(texto)x.textContent=texto;
  return x;
}
function criarCard(item) {
  const card=elemento("article","card");
  if(item.imagem){
    const img=elemento("img");
    img.src="imagens/"+item.imagem;
    img.alt=item.imagemIlustrativa?"Imagem ilustrativa: "+item.imagemIlustrativa:"Foto de "+item.nome+" em "+CIDADES.find(c=>c.id===item.cidade).nome;
    img.loading="lazy";
    card.append(img);
    if(item.imagemIlustrativa)card.append(elemento("span","card-foto-nota","Imagem ilustrativa · "+item.imagemIlustrativa));
  } else card.append(elemento("div","card-sem-foto","✳"));
  const corpo=elemento("div","card-corpo");
  const meta=elemento("div","card-meta");
  meta.append(elemento("span","",item.categoria),elemento("span","",item.bairro));
  const preco=PRECOS[item.id];
  const precoTexto=preco?.max===null || !preco ? "Custo a confirmar" : textoReferencia(item);
  const acoes=elemento("div","card-acoes");
  const marcado=estado.selecionadas.includes(item.id);
  const selecionar=elemento("button","selecionar",marcado?"✓ Selecionado":"+ Selecionar");
  selecionar.type="button";
  selecionar.setAttribute("aria-pressed",String(marcado));
  selecionar.setAttribute("aria-label",(marcado?"Retirar ":"Selecionar ")+item.nome+" do sorteio");
  selecionar.addEventListener("click",()=>{
    estado.selecionadas=marcado?estado.selecionadas.filter(id=>id!==item.id):[...estado.selecionadas,item.id];
    salvar();limparSorteio();mostrar();
  });
  const planejar=elemento("button","planejar-link","Planejar custos");
  planejar.type="button";
  planejar.addEventListener("click",()=>{
    definirPlano(item);
    $("#titulo-planejamento").scrollIntoView({behavior:"smooth",block:"start"});
  });
  acoes.append(selecionar,planejar);
  if(item.fonte){
    const fonte=elemento("a","card-link","Ver lugar ↗");
    fonte.href=item.fonte;fonte.target="_blank";fonte.rel="noopener noreferrer";
    acoes.append(fonte);
  } else {
    const remover=elemento("button","remover","Remover");
    remover.type="button";
    remover.addEventListener("click",()=>{
      estado.personalizadas=estado.personalizadas.filter(x=>x.id!==item.id);
      estado.selecionadas=estado.selecionadas.filter(id=>id!==item.id);
      if(plano?.id===item.id){plano=null;$("#plano-nome").textContent="Escolha um rolê para planejar."; }
      salvar();limparSorteio();mostrar();
    });
    acoes.append(remover);
  }
  corpo.append(meta,elemento("h3","",item.nome),elemento("p","card-desc",item.descricao),elemento("p","card-preco",precoTexto),acoes);
  card.append(corpo);
  return card;
}
function mostrar(){
  grade.replaceChildren(...visiveis().map(criarCard));
  $("#vazio").hidden=visiveis().length>0;
  $("#vazio").textContent=limite()!==null ? "Nenhum rolê com custo confirmado cabe neste limite. Aumente ou limpe o teto para planejar o custo de outros lugares." : "Nenhuma ideia neste filtro. Escolha outra categoria ou adicione a sua.";
  const total=ativos().length;
  const teto=limite();
  $("#limite-resumo").textContent=teto===null ? "Sem limite de gasto. Valores desconhecidos continuam disponíveis." : visiveis().length+" "+(visiveis().length===1?"lugar cabe":"lugares cabem")+" no limite de "+moeda(teto)+" "+($("#limite-tipo").value==="grupo"?"para o grupo":"por pessoa")+".";
  $("#contador").textContent=String(total);
  $("#resumo").textContent=total?total+(total===1?" ideia participa":" ideias participam")+" deste sorteio.":"Selecione ao menos uma ideia neste filtro.";
  $("#sortear").disabled=total===0;
  atualizarRanking();
}
function atualizarRanking(){
  const visitas=estado.visitas.filter(v=>v.cidade===estado.cidade);
  const grupos=new Map();
  for(const v of visitas){const k=v.id;const g=grupos.get(k)||{nome:v.nome,total:0};g.total++;grupos.set(k,g);}
  const lugares=[...grupos.values()].sort((a,b)=>b.total-a.total||a.nome.localeCompare(b.nome,"pt-BR"));
  $("#ranking-lugares").replaceChildren(...(lugares.length?lugares.map(x=>elemento("li","",x.nome+" — "+x.total+(x.total===1?" saída":" saídas"))):[elemento("li","","Ainda sem saídas confirmadas nesta cidade.")]));
  const pessoas=new Map();
  for(const v of visitas) if(v.publicar) for(const nome of v.apelidos){pessoas.set(nome,(pessoas.get(nome)||0)+1);}
  const lista=[...pessoas].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"pt-BR"));
  $("#ranking-pessoas").replaceChildren(...(lista.length?lista.map(([nome,total])=>elemento("li","",nome+" — "+total+(total===1?" saída":" saídas"))):[elemento("li","","Ninguém optou por aparecer ainda.")]));
}
function mostrarCidade(){
  $("#cidade").value=estado.cidade;
  const imagemLocal=SUGESTOES.find(x=>x.cidade===estado.cidade && x.imagem);
  $("#hero-imagem").hidden=!imagemLocal;
  if(imagemLocal){$("#hero-imagem").src="imagens/"+imagemLocal.imagem;$("#hero-imagem").alt=imagemLocal.imagemIlustrativa?"Imagem ilustrativa: "+imagemLocal.imagemIlustrativa:"Foto de "+imagemLocal.nome+" em "+CIDADES.find(c=>c.id===estado.cidade).nome;}
  filtro="Todas";
  document.querySelectorAll(".filtro").forEach(b=>{
    const on=b.dataset.filtro===filtro;b.classList.toggle("ativo",on);b.setAttribute("aria-pressed",String(on));
  });
  limparSorteio();
  plano=null;
  $("#plano-nome").textContent="Sorteie um rolê ou escolha “Planejar custos” em um cartão.";
  $("#preco-referencia").textContent="A referência pesquisada aparece aqui após escolher um rolê.";
  for(const id of ["ingresso","comida","transporte","extras"])$("#"+id).value="";
  $("#total-grupo").textContent="—";$("#total-pessoa").textContent="—";
  $("#custo-aviso").textContent="Escolha um lugar para começar. Confira preços antes de sair.";
  $("#apelidos").value="";$("#adesao").checked=false;
  mostrar();
}
for(const cidade of CIDADES){
  const opcao=elemento("option","",cidade.nome+" · "+cidade.estado);
  opcao.value=cidade.id;$("#cidade").append(opcao);
}
$("#cidade").addEventListener("change",()=>{
  estado.cidade=$("#cidade").value;
  salvar();mostrarCidade();
});
document.querySelectorAll(".filtro").forEach(b=>b.addEventListener("click",()=>{
  filtro=b.dataset.filtro;
  document.querySelectorAll(".filtro").forEach(x=>{const on=x===b;x.classList.toggle("ativo",on);x.setAttribute("aria-pressed",String(on));});
  limparSorteio();mostrar();
}));
for(const id of ["limite-valor","limite-tipo","limite-pessoas"]){$("#"+id).addEventListener("input",()=>{limparSorteio();mostrar();});$("#"+id).addEventListener("change",()=>{limparSorteio();mostrar();});}
$("#sortear").addEventListener("click",()=>{
  const opcoes=ativos();
  if(!opcoes.length)return;
  sorteado=opcoes[Math.floor(Math.random()*opcoes.length)];
  definirPlano(sorteado);
  $("#resultado-chamada").textContent="O plano escolhido é...";
  $("#resultado-nome").textContent=sorteado.nome;
  $("#resultado-preco").textContent=textoReferencia(sorteado)+" · referência em Planejar custos";
  const link=$("#resultado-link");link.hidden=!sorteado.fonte;if(sorteado.fonte)link.href=sorteado.fonte;
  $("#participantes-area").hidden=false;
  $("#resultado").scrollIntoView({behavior:"smooth",block:"nearest"});
});
$("#confirmar").addEventListener("click",()=>{
  if(!sorteado)return;
  const apelidos=$("#apelidos").value.split(",").map(x=>x.trim()).filter(Boolean).slice(0,30);
  const publicar=$("#adesao").checked && apelidos.length>0;
  estado.visitas.push({id:sorteado.id,nome:sorteado.nome,cidade:estado.cidade,apelidos:publicar?[...new Set(apelidos)]:[],publicar,data:new Date().toISOString()});
  $("#resultado-chamada").textContent="Saída confirmada! O ranking foi atualizado.";
  $("#participantes-area").hidden=true;
  sorteado=null;
  salvar();atualizarRanking();
});
$("#form").addEventListener("submit",e=>{
  e.preventDefault();
  const campo=$("#novo");const nome=campo.value.trim();if(!nome)return;
  if(idPorNome(estado.cidade,nome) || estado.personalizadas.some(x=>x.cidade===estado.cidade && normalizarNome(x.nome)===normalizarNome(nome))){$("#aviso").textContent="Este lugar já está na lista desta cidade.";return;}
  const id="minha-"+Date.now()+"-"+Math.random().toString(36).slice(2,7);
  estado.personalizadas.push({id,cidade:estado.cidade,nome,categoria:"Minhas ideias",bairro:"Sua escolha",descricao:"Uma ideia criada por você."});
  estado.selecionadas.push(id);
  campo.value="";$("#aviso").textContent=nome+" foi adicionado.";
  salvar();mostrar();grade.scrollIntoView({behavior:"smooth",block:"start"});
});
$("#restaurar").addEventListener("click",()=>{
  if(!confirm("Apagar suas ideias desta cidade e restaurar as sugestões iniciais?"))return;
  estado.personalizadas=estado.personalizadas.filter(x=>x.cidade!==estado.cidade);
  const ids=SUGESTOES.filter(x=>x.cidade===estado.cidade).map(x=>x.id);
  estado.selecionadas=[...new Set([...estado.selecionadas,...ids])];
  $("#aviso").textContent="Sugestões iniciais desta cidade restauradas.";
  salvar();mostrarCidade();
});
for(const id of ["pessoas","ingresso","comida","transporte","extras"])$("#"+id).addEventListener("input",()=>{atualizarOrcamento();mostrar();});
salvar();mostrarCidade();
if("serviceWorker" in navigator && location.protocol!=="file:")navigator.serviceWorker.register("./sw.js").catch(()=>{});



