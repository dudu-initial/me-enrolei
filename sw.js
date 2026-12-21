const CACHE="roles-v13";
const ARQUIVOS=["./","./index.html","./estilo.css","./dados.js","./dados-expandidos.js","./precos.js","./app.js","./backend-config.js","./grupos.js","./manifest.webmanifest","./icone-192.png","./icone-512.png","./imagens/beco-batman.jpg","./imagens/belas-artes.jpg","./imagens/catedral-brasilia.jpg","./imagens/chico-mendes.jpg","./imagens/estoril.jpg","./imagens/farroupilha.jpg","./imagens/ibirapuera.jpg","./imagens/jardim-curitiba.jpg","./imagens/marco-zero.jpg","./imagens/museu-amanha.jpg","./imagens/museu-futebol.jpg","./imagens/parque-central.jpg","./imagens/pelourinho.jpg","./imagens/pinacoteca.jpg","./imagens/praca-liberdade.jpg","./imagens/villa-lobos.jpg" ,"./imagens/diadema-nova.jpg","./imagens/dragao-mar.jpg","./imagens/golden-square.jpg"];
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ARQUIVOS)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
  event.waitUntil(caches.keys().then(chaves=>Promise.all(chaves.filter(chave=>chave!==CACHE).map(chave=>caches.delete(chave)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET"||new URL(event.request.url).origin!==location.origin)return;
  event.respondWith(caches.match(event.request).then(salvo=>salvo||fetch(event.request).then(resposta=>{
    if(resposta.ok){const copia=resposta.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copia));}
    return resposta;
  })));
});
