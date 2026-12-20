const CACHE='orbit-v25'
const FILES=['./guide.js?v=25','./clock.js?v=25','./storage.js?v=25','./progress.js?v=25','./orbit.html','./','./app.js?v=25','./space.css?v=25','./ui.js?v=25','./exercises.js?v=25',
 './lessons.js?v=25','./missions.js?v=25','./effects.js?v=25','./language.js?v=25',
 './bold.woff2','./heavy.woff2','./russo.woff2','./academy.css?v=25','./stars.svg','./audio.js?v=25','./flight.js?v=25']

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
