const $=id=>document.getElementById(id)
const icons={
 book:'M12 6Q7 2 2 4V19Q7 17 12 21Q17 17 22 19V4Q17 2 12 6V21',
 game:'M8 6H16Q21 5 22 17Q22 22 17 17L15 15H9L7 17Q2 22 2 17Q3 5 8 6ZM6 11H10M8 9V13M16 11h.2M18 9h.2',
 sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
 mute:'M3 9H7L12 5V19L7 15H3ZM16 10L21 15M21 10L16 15',
 step:'M5 5L15 12L5 19ZM19 5V19',play:'M6 4L19 12L6 20Z',pause:'M7 5V19M17 5V19',
 reset:'M4 10A8 8 0 1 1 6 18M4 4V10H10',
 star:'M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8Z',
 rest:'M4 12H20M12 5h.1M12 19h.1'}
function icon(k){return `<svg width="24" height="24" viewBox="0 0 24 24"><path d="${icons[k]}" fill="${k==='star'?'#ffcd32':k==='play'?'currentColor':'none'}" stroke="${k==='star'?'#efa312':'currentColor'}" stroke-width="${k==='rest'?4:2.2}" stroke-linecap="round" stroke-linejoin="round"/></svg>`}
function cargo(small=false){
 return `<svg width="${small?28:64}" class="${small?'':'item'}" viewBox="0 0 64 64">
<g class="crystal"><path d="M32 2L55 19 50 45 32 62 14 45 9 19Z" fill="#087dcc" stroke="#90fffb" stroke-width="2"/><path d="M9 19L32 2 23 22 14 45Z" fill="#61faff"/><path d="M32 2L55 19 41 22Z" fill="#afffff"/><path d="M23 22L32 2 41 22 37 44 32 62 24 44Z" fill="#00e8d5"/><path d="M55 19L50 45 37 44Z" fill="#008caa"/><path d="M14 45L24 44 32 62Z" fill="#1ccada"/><path d="M50 45L37 44 32 62Z" fill="#5050ff"/><path d="M36 13L20 35H31L27 50 45 27H34Z" fill="white" stroke="#0986af" stroke-width="1.5"/></g></svg>`
}
function button(label,fn,cls='',attrs=''){return `<button class="${cls}" onclick="${fn}" ${attrs}>${label}</button>`}
const field=(id,label)=>`<label>${label}<input type="text" inputmode="numeric" autocomplete="off" maxlength="2" id="${id}" pattern="[0-9]+" required placeholder="?" enterkeyhint="${id==='quotient'?'next':'go'}"></label>`

const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
function animate(node,frames,options){
 if(!reducedMotion.matches)return node.animate(frames,options)
}
export {$,icon,cargo,button,field,animate,reducedMotion}
