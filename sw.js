const CACHE='aracnoteca-v1.27.6';
const FILES=['./','./index.html','./theme.js?v=1.27.6','./style.css?v=1.27.6','./wishlist.js?v=1.26','./characters.js?v=1.25.1','./narrative.js?v=1.26.2','./animated.js?v=1.27','./wrapped.js?v=1.27.4','./app.js?v=1.27.1','./pwa-update.js?v=2','./pwa-dialogs.js?v=1.27.6','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES))));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')event.waitUntil(self.skipWaiting());});
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('aracnoteca-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const r=event.request;if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin||new URL(r.url).pathname.endsWith('/fichas.json'))return;if(r.mode==='navigate'){event.respondWith(fetch(r).catch(()=>caches.match('./index.html')));return;}event.respondWith(caches.match(r).then(cached=>cached||fetch(r)));});
