// 인터넷이 없어도 열리게 한다. 연결되면 새 버전을 먼저 받는다.
const NAME='sikjajae-1',FILES=['./','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('sikjajae-')&&k!==NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const hit=()=>caches.match(e.request.mode==='navigate'?'./':e.request);
  const net=fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(NAME).then(x=>x.put(e.request.mode==='navigate'?'./':e.request,c)))}return r});
  const slow=new Promise(r=>setTimeout(r,2500)).then(hit).then(r=>r||net);
  e.respondWith(Promise.race([net,slow]).catch(()=>hit().then(r=>r||Response.error())));
});
