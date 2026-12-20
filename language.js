import {$} from './ui.js?v=22'
export function setupLanguage(isSoundOn){
const words={
 '+1 ★ on a streak of 3':'+1 ★ за серию от 3','+1 ★ on boss hits':'+1 ★ за удар по боссу','+1 ★ for remainders or missing factors':'+1 ★ за остатки или поиск множителя',
 'Flight log':'Журнал полётов','Replay':'Повторить','Equip':'Выбрать','Short flights':'Короткие полёты','Scan':'Сканер','Compare':'Сравни','Divide both sides':'Выполни деление с обеих сторон','Correct the error':'Исправь ошибку','Secret raid':'Секретный рейд','Multiplication':'Умножение','Division':'Деление',
 'Power the drones':'Заряди дроны','Charge the laser':'Заряди лазер','Break the shields':'Пробей защиту','Recover energy':'Собери энергию','Repair the ship':'Почини корабль','Defend the base':'Защити базу','Power the reactor':'Запусти реактор','Clear the belt':'Очисти путь','Final battle':'Финальный бой','Return to Earth':'Курс на Землю',
 'Campaign':'Кампания','Daily mission':'Задание дня','Training':'Тренировка','Modes':'Режимы','Time attack':'На время','Survival':'Выживание','Boss':'Босс','Game over':'Игра окончена','Time up':'Время вышло','Combo +1 ★':'Серия +1 ★','Parent dashboard':'Для родителей','Solved':'Решено','First try':'Сразу верно','Last sessions':'По дням','Tables to practice':'Повторить таблицы','Rocket launcher':'Ракеты',
 'In flight':'В полёте','Braking':'Торможение','Orbit locked':'На орбите',
 'Space mission':'Космическая миссия','Unlock the weapon':'Открой оружие','Weapon unlocked':'Оружие открыто',
 'Course cleared':'Путь свободен','Earth reached!':'Земля достигнута!','Try again':'Попробуй ещё',
 'Pulse laser':'Импульсный лазер','Ion blaster':'Ионный бластер','Plasma cannon':'Плазменная пушка',
 'Starlight beam':'Звёздный луч','Comet blaster':'Кометный бластер','Quasar cannon':'Пушка «Квазар»',
 'Aurora ray':'Луч «Аврора»','Solar lance':'Солнечное копьё',
 'Photon beam':'Фотонный луч','Nova laser':'Лазер «Нова»',
 'Add the same group repeatedly.':'Сложи равные группы.',
 'Find what is left after making equal groups.':'Найди остаток после деления на равные группы.',
 'Find the number that gives the total when multiplied by the divisor.':'Найди число, которое при умножении на делитель даёт исходное число.',
 'Trip stars':'Звёзды за полёт',
 New:'Ещё',
 Solara:"Солара",Ember:"Эмбер",Glacia:"Глация",Zephyr:"Зефир","Terra Nova":"Терра Нова",Aurelia:"Аврелия",Cobalt:"Кобальт",Lyra:"Лира",Viridia:"Виридия",Indigo:"Индиго",Helios:"Гелиос",Opal:"Опал",Rubra:"Рубра",Cirrus:"Циррус",Vesper:"Веспер",Earth:"Земля",
 "Home base reached!":"База достигнута!","Asteroid belt":"Пояс астероидов","Vault station":"Станция хранения","Reactor belt":"Зона реакторов","Route progress":"Пройдено этапов",
 'Share in tens':'Делим десятками',
 'Tens and ones':'Десятки и единицы','The final challenge':'Последняя задача',

 'Add the groups back together.':'Сложи все части вместе.',
 'Check with multiplication':'Проверка умножением',
 'Up next: Vault':'Далее: Сейф','Up next: Reactor':'Далее: Реактор',
 'Download game':'Скачать игру','Open the saved HTML file in a browser to play offline.':'Для игры без интернета открой скачанный HTML-файл в браузере.', 'Ready offline':'Можно играть без интернета','Offline edition':'Офлайн-версия',
 ORBIT:'ОРБИТА',Lessons:'Уроки',Missions:'Миссии',VEGA:'ВЕГА',MARS:'МАРС',ORION:'ОРИОН',
 'Asteroid patrol':'Патруль астероидов','Crack the vault':'Открой сейф','Reactor control':'Запуск реакторов',
 'Share equally':'Делим поровну','Find the remainder':'Найди остаток',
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
 $('tripMap').ariaLabel=russian?'Карта пути':'Trip progress'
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
