// Garde l'application disponible hors connexion ; les recherches d'adresse et d'itinéraire passent toujours par le réseau.
var C='tournee-beta-v13';
var FILES=['./','index.html','voix.js','manifest.webmanifest','icon.svg','icon-180.png','icon-192.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(FILES)}));self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C&&x.indexOf('tournee-beta-')===0}).map(function(x){return caches.delete(x)}))}));self.clients.claim()});
self.addEventListener('fetch',function(e){
  var u=new URL(e.request.url);
  /* voix naturelle : bibliothèques gardées hors connexion (les fichiers de la voix sont gardés par voix.js) */
  if(e.request.method==='GET'&&u.hostname==='cdn.jsdelivr.net'&&/onnxruntime-web@1\.18\.0|vits-web@1\.0\.3|piper-wasm@1\.0\.0/.test(u.pathname)){
    e.respondWith(caches.open('domicile-voix-v1').then(function(c){return c.match(e.request).then(function(r){return r||fetch(e.request).then(function(x){if(x.ok)c.put(e.request,x.clone());return x})})}));return;
  }
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(function(r){var cp=r.clone();caches.open(C).then(function(c){c.put(e.request,cp)});return r}).catch(function(){return caches.match(e.request)}));
});
