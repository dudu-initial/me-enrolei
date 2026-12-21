// Grupos são compartilhados apenas quando o Supabase estiver configurado.
// O navegador recebe somente a chave pública; as regras de acesso ficam no banco.
const config=window.ROLE_BACKEND;
const el=id=>document.getElementById(id);
const status=message=>{el("grupo-status").textContent=message;};
const mensagem=message=>{el("grupo-partilha").textContent=message;};
const dinheiro=value=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(value);
const catalogo=id=>window.SUGESTOES?.find(item=>item.id===id) || SUGESTOES.find(item=>item.id===id);
let api,usuario,grupoId,rodada,grupos=[];
let ocupada=false;

function option(select,value,label){const node=document.createElement("option");node.value=value;node.textContent=label;select.append(node);}
function texto(parent,tag,value){const node=document.createElement(tag);node.textContent=value;parent.append(node);return node;}
function erro(error){status(error?.message || "Não foi possível concluir. Tente novamente.");}
async function rpc(name,args){const {data,error}=await api.rpc(name,args);if(error)throw error;return data;}
async function carregarGrupos(){
  const {data,error}=await api.from("role_groups").select("id,name").order("created_at",{ascending:false});
  if(error)throw error;
  grupos=data;
  const select=el("grupo-seletor");select.replaceChildren();
  option(select,"","Escolha um grupo");
  for(const item of grupos)option(select,item.id,item.name);
  if(grupos.some(item=>item.id===grupoId))select.value=grupoId;
  else grupoId="";
  if(!grupoId && grupos.length){grupoId=grupos[0].id;select.value=grupoId;}
  await carregarRodada();
}
async function carregarRodada(){
  if(!grupoId){el("grupo-membros").textContent="Crie ou entre em um grupo para começar.";el("grupo-rodada").replaceChildren();el("grupo-votar").hidden=true;el("grupo-orcamento").hidden=true;return;}
  const [membros,rodadas]=await Promise.all([
    api.from("role_members").select("user_id,email").eq("group_id",grupoId),
    api.from("role_rounds").select("id,city_id,options,participants,threshold,selected_id,plan,created_at").eq("group_id",grupoId).order("created_at",{ascending:false}).limit(1)
  ]);
  if(membros.error)throw membros.error;if(rodadas.error)throw rodadas.error;
  el("grupo-membros").textContent=`${membros.data.length} participante(s): ${membros.data.map(x=>x.email).join(", ")}`;
  rodada=rodadas.data[0]||null;
  const box=el("grupo-rodada");box.replaceChildren();
  el("grupo-votar").hidden=true;el("grupo-orcamento").hidden=true;
  if(!rodada){texto(box,"p","Nenhuma rodada iniciada ainda.");return;}
  const lugar=rodada.selected_id?catalogo(rodada.selected_id):null;
  texto(box,"h4",lugar?`Deu ${lugar.nome}!`:`Sorteio em andamento · ${rodada.options.length} opções`);
  texto(box,"p",`Participantes desta rodada: ${rodada.participants.length}. Precisam votar: ${rodada.threshold}.`);
  if(!rodada.selected_id){
    const votos=await api.from("role_votes").select("user_id").eq("round_id",rodada.id);
    if(votos.error)throw votos.error;
    texto(box,"p",`${votos.data.length} voto(s) recebido(s).`);
    const meuVoto=votos.data.some(v=>v.user_id===usuario.id);
    const participo=rodada.participants.includes(usuario.id);
    if(participo && !meuVoto)el("grupo-votar").hidden=false;
    if(meuVoto)texto(box,"p","Seu voto foi registrado. Aguardando os demais.");
    if(!participo)texto(box,"p","Você entrou depois do início e poderá participar da próxima rodada.");
    return;
  }
  if(lugar){
    texto(box,"p",lugar.descricao);
    const link=texto(box,"a","Ver o lugar ↗");link.href=lugar.fonte;link.target="_blank";link.rel="noopener noreferrer";
    const planejar=texto(box,"button","Abrir calculadora");planejar.type="button";planejar.addEventListener("click",()=>{window.roleMostrarPlano(lugar.id);el("planejamento").scrollIntoView({behavior:"smooth"});});
  }
  el("grupo-orcamento").hidden=false;
  if(rodada.plan){const p=rodada.plan;texto(box,"p",`Orçamento compartilhado: ${dinheiro(p.total)} para ${p.people} pessoa(s), ${dinheiro(p.total/p.people)} por pessoa. Ingresso ${dinheiro(p.ticket)}, comida ${dinheiro(p.food)} e transporte ${dinheiro(p.transport)} por pessoa; extras ${dinheiro(p.extras)} no grupo. Valores informados por participante, confira antes de sair.`);}
  const link=texto(box,"button","Copiar link do grupo");link.type="button";link.addEventListener("click",async()=>{
    const url=new URL(location.href);url.search="";url.searchParams.set("grupo",grupoId);
    try{await navigator.clipboard.writeText(url.href);mensagem("Link do grupo copiado. Só participantes autorizados conseguem ver os dados.");}catch{mensagem("Link: "+url.href);}
  });
}
async function conviteNaUrl(){
  const token=new URL(location.href).searchParams.get("convite");
  if(!token)return;
  const id=await rpc("role_join",{p_token:token});
  grupoId=id;
  history.replaceState(null,"",location.pathname+location.hash);
  status("Convite aceito. Você entrou no grupo.");
}
async function logado(){
  el("grupo-login").hidden=!!usuario;el("grupo-painel").hidden=!usuario;
  if(!usuario){status("Entre com um PIN enviado ao seu e-mail para usar grupos compartilhados.");return;}
  el("grupo-usuario").textContent="Conectado como "+usuario.email;
  const linkGrupo=new URL(location.href).searchParams.get("grupo");
  if(linkGrupo)grupoId=linkGrupo;
  try{await conviteNaUrl();await carregarGrupos();status("Grupos compartilhados ativos.");}
  catch(error){erro(error);await carregarGrupos();}
}
async function acao(fn){if(ocupada)return;ocupada=true;try{await fn();}catch(error){erro(error);}finally{ocupada=false;}}

async function iniciarGrupos(){
if(!config?.url || !config?.key){
  status("Grupos compartilhados aguardam ativação. O sorteio individual, os filtros e o orçamento já funcionam.");
}else{
  try{
    const {createClient}=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
    api=createClient(config.url,config.key);
    el("grupo-app").hidden=false;
    el("grupo-enviar").addEventListener("click",()=>acao(async()=>{
      const email=el("grupo-email").value.trim();if(!el("grupo-email").checkValidity()||!email)throw Error("Informe um e-mail válido.");
      const {error}=await api.auth.signInWithOtp({email,options:{shouldCreateUser:true}});if(error)throw error;
      status("PIN solicitado. Confira seu e-mail. Se receber um link, o modelo de e-mail do serviço precisa ser ajustado.");
    }));
    el("grupo-entrar").addEventListener("click",()=>acao(async()=>{
      const email=el("grupo-email").value.trim(),token=el("grupo-pin").value.trim();
      if(!email||!token)throw Error("Preencha e-mail e PIN.");
      const {error}=await api.auth.verifyOtp({email,token,type:"email"});if(error)throw error;
      const {data}=await api.auth.getUser();usuario=data.user;await logado();
    }));
    el("grupo-sair").addEventListener("click",()=>acao(async()=>{await api.auth.signOut();usuario=null;grupoId="";await logado();}));
    el("grupo-criar").addEventListener("click",()=>acao(async()=>{
      grupoId=await rpc("role_create_group",{p_name:el("grupo-nome").value.trim()});el("grupo-nome").value="";await carregarGrupos();status("Grupo criado.");
    }));
    el("grupo-seletor").addEventListener("change",()=>acao(async()=>{grupoId=el("grupo-seletor").value;await carregarRodada();}));
    el("grupo-convidar").addEventListener("click",()=>acao(async()=>{
      if(!grupoId)throw Error("Escolha um grupo.");
      const email=el("grupo-convidado").value.trim();if(!el("grupo-convidado").checkValidity()||!email)throw Error("Informe o e-mail do convidado.");
      const token=await rpc("role_invite",{p_group:grupoId,p_email:email});
      const url=new URL(location.href);url.search="";url.searchParams.set("convite",token);
      const caixa=el("grupo-convite");caixa.replaceChildren();texto(caixa,"span","Envie este link à pessoa indicada: ");const a=texto(caixa,"a",url.href);a.href=url.href;status("Convite criado. Compartilhe o link; nenhum e-mail de convite foi enviado.");
    }));
    el("grupo-iniciar").addEventListener("click",()=>acao(async()=>{
      if(!grupoId)throw Error("Escolha um grupo.");
      const snapshot=window.roleSnapshot();if(!snapshot.opcoes.length)throw Error("Selecione ao menos um lugar disponível no filtro atual.");
      await rpc("role_start_round",{p_group:grupoId,p_city:snapshot.cidade,p_options:snapshot.opcoes});await carregarRodada();status("Rodada iniciada. Compartilhe o grupo para os participantes votarem.");
    }));
    el("grupo-votar").addEventListener("click",()=>acao(async()=>{await rpc("role_vote",{p_round:rodada.id});await carregarRodada();status("Voto registrado.");}));
    el("grupo-orcamento").addEventListener("click",()=>acao(async()=>{
      if(!rodada?.selected_id)throw Error("Aguarde o resultado da rodada.");
      const item=catalogo(rodada.selected_id),obrigatorio=item?.categoria==="Comer & jogar"?"comida":"ingresso";
      if(window.document.getElementById("plano-nome").textContent!=="Estimativa para "+item?.nome)window.roleMostrarPlano(item.id);
      const ids=["ingresso","comida","transporte","extras"];
      const valores=Object.fromEntries(ids.map(id=>[id,el(id).value]));
      if(valores[obrigatorio]==="")throw Error("Preencha o custo necessário antes de compartilhar. Desconhecido não é gratuito.");
      const pessoas=Number(el("pessoas").value);
      if(!Number.isInteger(pessoas)||pessoas<1||pessoas>1000)throw Error("Informe de 1 a 1000 pessoas.");
      for(const id of ids)if(valores[id]!==""&&(!Number.isFinite(Number(valores[id]))||Number(valores[id])<0))throw Error("Confira os valores do orçamento.");
      await rpc("role_set_plan",{p_round:rodada.id,p_people:pessoas,p_ticket:Number(valores.ingresso||0),p_food:Number(valores.comida||0),p_transport:Number(valores.transporte||0),p_extras:Number(valores.extras||0)});
      await carregarRodada();mensagem("Orçamento compartilhado com o grupo.");
    }));
    const {data}=await api.auth.getUser();usuario=data.user;await logado();
    setInterval(()=>{if(usuario && !ocupada)carregarRodada().catch(erro);},5000);
  }catch(error){erro(error);}
}
}
iniciarGrupos();
