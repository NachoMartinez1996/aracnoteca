const CACHE='aracnoteca-v1.29.10';
const FILES=['./','./index.html','./pwa-contact.js?v=1','./pwa-drafts.js?v=1','./theme.js?v=1.27.8','./style.css?v=1.29.1','./wishlist.js?v=1.29.1','./characters.js?v=1.25.1','./narrative.js?v=1.29.10','./documentary.js?v=1.28.0','./animated.js?v=1.27','./wrapped.js?v=1.29.4','./creators.js?v=1.29.1','./app.js?v=1.29.10','./pwa-update.js?v=2','./pwa-dialogs.js?v=1.27.6','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'}))))));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')event.waitUntil(self.skipWaiting());});
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('aracnoteca-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const r=event.request;if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin||new URL(r.url).pathname.endsWith('/fichas.json'))return;if(r.mode==='navigate'){event.respondWith(fetch(r).catch(()=>caches.match('./index.html')));return;}event.respondWith(caches.match(r).then(cached=>cached||fetch(r)));});

// Actualizar estos datos en cada publicación.
self.addEventListener('message',event=>{if(event.data?.type==='PWA_GET_RELEASE_NOTES'&&event.ports[0])event.ports[0].postMessage({"type":"PWA_RELEASE_NOTES","version":"1.29.10","notes":"Borradores locales de fichas, películas y videojuegos por perfil, con recuperación al abrir el formulario."});});
