const CACHE='orbit-v22'
const FILES=['./guide.js?v=22','./clock.js?v=22','./storage.js?v=22','./progress.js?v=22','./orbit.html','./','./app.js?v=22','./space.css?v=22','./ui.js?v=22','./exercises.js?v=22',
 './lessons.js?v=22','./missions.js?v=22','./effects.js?v=22','./language.js?v=22',
 './bold.woff2','./heavy.woff2','./russo.woff2','./academy.css?v=22','./stars.svg','./audio.js?v=22','./flight.js?v=22']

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
