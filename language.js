import {$} from './ui.js'
export function setupLanguage(isSoundOn){
const words={
 New:'Ещё',
 Solara:"Солара",Ember:"Эмбер",Glacia:"Глация",Zephyr:"Зефир","Terra Nova":"Терра Нова",Aurelia:"Аврелия",Cobalt:"Кобальт",Lyra:"Лира",Viridia:"Виридия",Indigo:"Индиго",Helios:"Гелиос",Opal:"Опал",Rubra:"Рубра",Cirrus:"Циррус",Vesper:"Веспер",Earth:"Земля",
 "Home base reached!":"База достигнута!","Asteroid belt":"Пояс астероидов","Vault station":"Станция хранения","Reactor belt":"Зона реакторов","Route progress":"Пройдено этапов",
 'Share in tens':'Делим десятками',
 'Tens and ones':'Десятки и единицы','The final challenge':'Последняя задача',

 'How many crystals will each drone get?':'Сколько кристаллов получит каждый дрон?',
 'Give each drone a pack of 10.':'Дай каждому дрону блок из 10 кристаллов.',
 'Now share the loose crystals.':'Теперь раздай оставшиеся кристаллы по одному.',
 'Give each drone one crystal per round.':'За круг давай каждому дрону по одному кристаллу.',
 'Each drone has 1 ten and 2 ones.':'У каждого дрона один десяток и две единицы.',
 'Every drone has an equal share.':'У всех дронов поровну.',
 'Add the groups back together.':'Сложи все части вместе.',
 'Check with multiplication':'Проверка умножением',
 'Up next: Vault':'Далее: Сейф','Up next: Reactor':'Далее: Реактор',
 'Download game':'Скачать игру','Open the saved HTML file in a browser to play offline.':'Для игры без интернета открой скачанный HTML-файл в браузере.', 'Ready offline':'Можно играть без интернета','Offline edition':'Офлайн-версия',
 ORBIT:'ОРБИТА',Lessons:'Уроки',Missions:'Миссии',VEGA:'ВЕГА',MARS:'МАРС',ORION:'ОРИОН',
 'Asteroid patrol':'Патруль астероидов','Crack the vault':'Открой сейф','Reactor control':'Запуск реакторов',
 'Share equally':'Делим поровну','Find the remainder':'Делим с остатком',
 'Blast the asteroid marked with the correct answer.':'Сбей астероид с правильным ответом.',
 'Use the remainders to unlock all five bolts.':'Введи остатки, чтобы открыть пять замков.',
 'Balance the reactor by entering both power settings.':'Введи два числа, чтобы запустить реакторы.',
 Patrol:'Патруль',Vault:'Сейф',Reactor:'Реактор',Energy:'Энергия',Remainder:'Остаток',
 'Missions →':'К миссиям →','Next lesson →':'Дальше →',Step:'По шагам',Pause:'Пауза',Resume:'Продолжить',Divide:'Разделить',Check:'Проверить',
 'Units each':'На каждый','Access code':'Код доступа','Left over':'Остаток',Unlock:'Открыть','Power up':'Запуск',
 'Clear the route':'Очисти путь','Security vault':'Сейф','Power grid':'Энергосеть',Hint:'Подсказка',
 'Tap the answer to fire.':'Нажми на ответ, чтобы выстрелить.',
 'Type the leftover amount. Enter 0 if nothing remains.':'Введи остаток. Если ничего не осталось, введи 0.',
 'Type the equal share and the remainder. Use as much energy as possible.':'Введи долю каждого реактора и остаток. Используй максимум энергии.',
 'Mission complete!':'Миссия выполнена!','Direct hit!':'Точно в цель!','Bolt released!':'Замок открыт!','Reactor online!':'Реактор включён!',
 'Play again':'Ещё раз','Next stage…':'Следующий этап…'
}
const phrases=[
 [/^MISSION 0(\d+) +\/ +STAGE (\d+) OF 5/,'МИССИЯ 0$1 / ЭТАП $2 ИЗ 5'],
 [/FLIGHT ACADEMY +\/ +LESSON/,'ЛЁТНАЯ АКАДЕМИЯ / УРОК'],
 [/Each drone gets (\d+) crystals\. (One crystal remains|\d+ crystals remain), but we need (\d+) to give each drone one more\./,
  (_,q,left,count)=>`У каждого дрона по ${q}. Осталось ${left.startsWith('One')?'1 кристалл':parseInt(left)+(parseInt(left)<5?' кристалла':' кристаллов')}. Чтобы дать каждому ещё по одному, нужно ${count}.`],
 [/Remainder of /,'Остаток от '],[/(\d+) units • (\d+) reactors/,'Энергия: $1 • Реакторов: $2'],
 [/That needs (\d+) units. Reduce the share./,'Нужно $1 ед. энергии. Уменьши долю.'],
 [/(\d+) units still available. Give each reactor more./,'Осталось $1 ед. энергии. Дай каждому реактору больше.'],
 [/The remainder must be smaller than (\d+)./,'Остаток должен быть меньше $1.'],
 [/Subtract that from (\d+)./,'Вычти это число из $1.'],
 [/Which number times (\d+) makes (\d+)\?/,'Какое число при умножении на $1 даёт $2?'],
 [/The largest multiple of (\d+) that fits is (\d+). What is left from (\d+)\?/,'Ближайшее кратное $1 снизу — $2. Сколько останется от $3?'],
 [/Aim for a smaller number./,'Выбери число поменьше.'],[/Aim for a larger number./,'Выбери число побольше.'],
 [/Check:/,'Проверка:'],[/ R /,' ост. ']
]
// Keep original text nodes so toggling never restarts a round or replaces an input.
let russian=false
try{russian=localStorage.orbitLanguage==='ru'}catch{}
const originals=new WeakMap()
function translateNode(node){
 if(node.nodeType!==3){
  node.childNodes.forEach(translateNode)
  return
 }
 if(!originals.has(node))originals.set(node,node.data)
 const en=originals.get(node)
 const value=russian?(words[en]??phrases.reduce((v,[pattern,replacement])=>v.replace(pattern,replacement),en)):en
 if(node.data!==value)node.data=value
}
function accessibility(){
 const link=$('download')
 if(link)link.title=link.ariaLabel=russian?'Скачать игру':'Download game'
 $('sound').ariaLabel=russian?(isSoundOn()?'Выключить звук':'Включить звук'):(isSoundOn()?'Mute':'Unmute')
 const reset=$('actions').querySelector('[aria-label]')
 if(reset)reset.ariaLabel=russian?'Начать заново':'Restart'
}
function renderLanguage(){
 document.documentElement.lang=russian?'ru':'en'
 document.title=russian?'Орбита · Деление':'Orbit · Division Academy'
 $('language').innerHTML=russian?'EN / <b>RU</b>':'<b>EN</b> / RU'
 $('language').ariaLabel=russian?'Switch to English':'Переключить на русский'
 document.querySelectorAll('header,main').forEach(translateNode)
 accessibility()
}
function switchLanguage(){
 russian=!russian
 try{localStorage.orbitLanguage=russian?'ru':'en'}catch{}
 renderLanguage()
}
const observer=new MutationObserver(records=>{
 if(!russian)return
 for(const record of records)record.addedNodes.forEach(translateNode)
 accessibility()
})
observer.observe(document.body,{subtree:true,childList:true})
renderLanguage()
return switchLanguage
}
