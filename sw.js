const CACHE='orbit-v27'
const FILES=['./trajectory.js?v=27',...['Pluto', 'Neptune', 'Uranus', 'Saturn', 'Jupiter', 'Ceres', 'Mars', 'Mercury', 'Venus', 'Moon', 'Earth', 'Eros', 'Ida'].map(name=>`./worlds/${name}.webp`),
 './guide.js?v=27','./clock.js?v=27','./storage.js?v=27','./progress.js?v=27','./orbit.html','./','./app.js?v=27','./space.css?v=27','./ui.js?v=27','./exercises.js?v=27',
 './lessons.js?v=27','./missions.js?v=27','./effects.js?v=27','./language.js?v=27',
 './bold.woff2','./heavy.woff2','./russo.woff2','./academy.css?v=27','./stars.svg','./audio.js?v=27','./flight.js?v=27']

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
