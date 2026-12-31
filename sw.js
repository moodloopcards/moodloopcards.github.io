/* MoodLoop service worker (ml104) — Redis-cache ka free barabar.
   HTML: network-first (naya version hamesha), image: cache-first,
   public GET API: stale-while-revalidate. POST/private kabhi cache nahi. */
const V='ml104-v1', IMG='ml104-img-v1';
self.addEventListener('install',e=>{self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==IMG).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.pathname.startsWith('/api/')||url.hostname.includes('moodloop-dashboard'))return;
  if(/\.(webp|jpe?g|png|svg|ico)$/i.test(url.pathname)){
    e.respondWith(caches.open(IMG).then(async c=>{
      const hit=await c.match(req); if(hit)return hit;
      const r=await fetch(req); if(r.ok)c.put(req,r.clone()); return r;
    })); return;
  }
  if(req.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('.html')){
    e.respondWith(fetch(req).then(r=>{
      const copy=r.clone(); caches.open(V).then(c=>c.put(req,copy)); return r;
    }).catch(()=>caches.match(req))); return;
  }
});
