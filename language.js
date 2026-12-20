import {$} from './ui.js'
export function setupLanguage(isSoundOn){
const words={
 'Share in tens':'Делим десятками',
 'Each pack holds 10 crystals. Give one pack to each drone.':'В блоке 10 кристаллов. Дай каждому дрону по блоку.',
 'Split 72 into 7 tens and 2 ones. Can the two loose crystals make another round?':'В числе 72 семь десятков и две единицы. Хватит ли двух кристаллов на ещё один круг?',
 'One pack per drone. Each pack moves 10 crystals at once.':'Каждому дрону по блоку. За один шаг передаём сразу 10 кристаллов.',
 '72 crystals for 7 drones. How many per drone?':'72 кристалла на 7 дронов. Сколько получит каждый?',
 'Up next: Vault':'Далее: Сейф','Up next: Reactor':'Далее: Реактор',
 'Download game':'Скачать игру','Open the saved HTML file in a browser to play offline.':'Для игры без интернета открой скачанный HTML-файл в браузере.', 'Ready offline':'Можно играть без интернета','Offline edition':'Офлайн-версия',
 ORBIT:'ОРБИТА',Lessons:'Уроки',Missions:'Миссии',VEGA:'ВЕГА',MARS:'МАРС',ORION:'ОРИОН',
 'Asteroid patrol':'Патруль астероидов','Crack the vault':'Открой сейф','Reactor control':'Запуск реакторов',
 'Share equally':'Делим поровну','Find the remainder':'Делим с остатком',
 'Blast the asteroid marked with the correct answer.':'Сбей астероид с правильным ответом.',
 'Use the remainders to unlock all five bolts.':'Введи остатки, чтобы открыть пять замков.',
 'Balance the reactor by entering both power settings.':'Введи два числа, чтобы запустить реакторы.',
 'Each drone needs the same number of energy crystals.':'Каждому дрону нужно поровну кристаллов энергии.',
 'Crystals cannot be split. What stays on the station?':'Кристаллы нельзя дробить. Что останется на станции?',
 Patrol:'Патруль',Vault:'Сейф',Reactor:'Реактор',Energy:'Энергия',Remainder:'Остаток',
 'Each round gives one item to every drone. How many full rounds can you make?':'Каждый круг даём по одному предмету каждому дрону. Сколько полных кругов получится?',
 'Missions →':'К миссиям →','Next lesson →':'Дальше →',Step:'По шагам',Pause:'Пауза',Resume:'Продолжить',Divide:'Разделить',Check:'Проверить',
 'Bring the cargo back. Will we get the starting number?':'Вернём груз. Получится исходное число?',
 'Add each equal group back to the leftovers, one drone at a time.':'Добавляем к остатку груз каждого дрона по очереди.',
 'All cargo recovered!':'Весь груз на месте!',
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
 [/(\d+) crystals for (\d+) drones. How many per drone\?/,'$1 кристаллов на $2 дрона. Сколько получит каждый?'],
 [/^Round (\d+)/,'Круг $1'],[/Full rounds:/,'Полных кругов:'],[/Remainder:/,'Остаток:'],
 [/One per drone. Give out (\d+) more to finish this round./,'Даём по одному. До конца круга осталось раздать ещё $1.'],
 [/Round complete! Each drone has (\d+). Enough for another round!/,'Круг завершён! У каждого по $1. Хватит ещё на круг!'],
 [/A full round needs (\d+). We are (\d+) short./,'Для круга нужно $1. Не хватает: $2.'],
 [/Each drone gets (\d+). /,'У каждого по $1. '],[/Nothing left!/,'Раздали всё!'],
 [/The remainder is (\d+). That’s less than (\d+), so we stop./,'Остаток — $1. Это меньше, чем $2, поэтому останавливаемся.'],
 [/Check with multiplication. (\d+) groups of (\d+)(?: plus (\d+) left over)? gives /,(_,a,b,c)=>`Проверим умножением. ${a} ${a==='7'?'групп':'группы'} по ${b}${c?' и остаток '+c:''}. Всего: `],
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
