// L'app s'ouvre toujours depuis le téléphone, sans attendre le réseau.
// La nouvelle version se télécharge derrière et sert au lancement suivant. Ne touche jamais aux appels vers GitHub.
const C='planning-app-v5',F=['./','manifest.webmanifest','logo-180.png','logo-192.png','logo-512.png','logo-intro.webp','fira-300.woff','fira-400.woff','fira-500.woff'];
const heal=async c=>{for(const u of F)if(!await c.match(u))await load(c,u).catch(()=>{})};
const load=async(c,u)=>{const r=await fetch(u,{cache:'no-cache'});if(!r.ok)throw Error(r.status);await c.put(u,r.clone());return r};
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>load(c,u)))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('planning-app-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const page=e.request.mode==='navigate',id=page?'./':u.origin+u.pathname;
 const got=caches.open(C).then(async c=>{
  const hit=await c.match(id);
  if(!hit){if(page)e.waitUntil(heal(c));return load(c,id).catch(()=>Response.error())}
  // À chaque ouverture : nouvelle version, et fichiers manquants si la copie a été effacée
  if(page)e.waitUntil(load(c,id).catch(()=>{}).then(()=>heal(c)));
  return hit;
 });
 e.waitUntil(got.catch(()=>{}));e.respondWith(got);
});
