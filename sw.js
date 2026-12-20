const CACHE='orbit-v21'
const FILES=['./guide.js?v=21','./clock.js?v=21','./storage.js?v=21','./progress.js?v=21','./orbit.html','./','./app.js?v=21','./space.css?v=21','./ui.js?v=21','./exercises.js?v=21',
 './lessons.js?v=21','./missions.js?v=21','./effects.js?v=21','./language.js?v=21',
 './bold.woff2','./heavy.woff2','./russo.woff2','./retro.css?v=21','./stars.svg','./audio.js?v=21','./flight.js?v=21']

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
