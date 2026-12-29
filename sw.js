// Vorace hors ligne : tout est gardé sur le téléphone. Une nouvelle version se télécharge en fond et sert au prochain démarrage.
const V='vorace-v52',T=8020384,F=['manifest.json','icone-192.png','icone-512.png','icone-masque-512.png','icone-180.png'];
const dire=k=>self.clients.matchAll({includeUncontrolled:true}).then(L=>L.forEach(c=>c.postMessage({maj:k}))).catch(()=>{});
// ?version dans l'adresse : on est sûr de recevoir les nouveaux fichiers, pas une copie gardée en route
// le jeu lui-même : lu morceau par morceau, pour faire avancer la barre ; s'il manque un bout, on garde l'ancienne version
async function jeu(c){const r=await fetch('index.html?'+V,{cache:'reload'});if(!r.ok)throw new Error('jeu');if(!r.body||!r.body.getReader){await c.put('index.html',r);return}
  const l=r.body.getReader(),M=[];let n=0,d=0;for(;;){const q=await l.read();if(q.done)break;M.push(q.value);n+=q.value.length;if(n-d>15e4){d=n;dire(Math.min(1,n/T))}}
  if(n<T)throw new Error('incomplet');await c.put('index.html',new Response(new Blob(M),{headers:{'Content-Type':'text/html; charset=utf-8'}}));dire(1)}
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all([jeu(c),...F.map(u=>fetch(u+'?'+V,{cache:'reload'}).then(r=>{if(!r.ok)throw new Error(u);return c.put(u,r)}))])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('vorace-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  // les polices : gardées après le premier passage
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{const y=x.clone();caches.open(V).then(c=>c.put(r,y));return x})));return}
  if(u.origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(r.mode==='navigate'?'index.html':r,{ignoreSearch:true})).then(m=>m||fetch(r)))});
