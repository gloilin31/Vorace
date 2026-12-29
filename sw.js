// Vorace hors ligne : tout est gardé sur le téléphone. Une nouvelle version se télécharge en fond et sert au prochain démarrage.
const V='vorace-v50',F=['index.html','manifest.json','icone-192.png','icone-512.png','icone-masque-512.png','icone-180.png'];
// ?version dans l'adresse : on est sûr de recevoir les nouveaux fichiers, pas une copie gardée en route
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all(F.map(u=>fetch(u+'?'+V,{cache:'reload'}).then(r=>{if(!r.ok)throw new Error(u);return c.put(u,r)})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('vorace-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  // les polices : gardées après le premier passage
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{const y=x.clone();caches.open(V).then(c=>c.put(r,y));return x})));return}
  if(u.origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(r.mode==='navigate'?'index.html':r,{ignoreSearch:true})).then(m=>m||fetch(r)))});
