const CACHE='orbit-v10'
const FILES=['./','./app.js?v=10','./space.css?v=10','./ui.js','./exercises.js?v=10',
 './lessons.js?v=10','./missions.js?v=10','./effects.js?v=10','./language.js?v=10',
 './bold.ttf','./heavy.ttf','./russo.ttf','./orbit.webp']

self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(path=>new Request(path,{cache:"reload"})))).then(()=>self.skipWaiting()))
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys()){
   if(key.startsWith('orbit-')&&key!==CACHE)await caches.delete(key)
  }
  await self.clients.claim()
 })())
})
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE)
  const key=request.mode==='navigate'&&new URL(request.url).pathname===new URL(self.registration.scope).pathname?'./':request
  return await cache.match(key)||fetch(request)
 })())
})
