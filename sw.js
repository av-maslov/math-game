const CACHE='orbit-v23'
const FILES=['./guide.js?v=23','./clock.js?v=23','./storage.js?v=23','./progress.js?v=23','./orbit.html','./','./app.js?v=23','./space.css?v=23','./ui.js?v=23','./exercises.js?v=23',
 './lessons.js?v=23','./missions.js?v=23','./effects.js?v=23','./language.js?v=23',
 './bold.woff2','./heavy.woff2','./russo.woff2','./academy.css?v=23','./stars.svg','./audio.js?v=23','./flight.js?v=23']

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
  if(request.mode==='navigate' && ['./','index.html'].some(path=>
   new URL(request.url).pathname===new URL(path,self.registration.scope).pathname)){
   try{
    const response=await fetch(request,{cache:'no-cache'})
    if(response.ok)return response
   }catch{} // Use the last complete game when offline.
   return await cache.match('./')||Response.error()
  }
  return await cache.match(request)||fetch(request)
 })())
})
