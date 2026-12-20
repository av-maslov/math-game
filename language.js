import {$} from './ui.js?v=27'
export function setupLanguage(isSoundOn){
const words={
 'Orbit simulation':'Модель орбиты','km/s':'км/с','days':'сут.',
 '+1 ★ on a streak of 3':'+1 ★ за серию от 3','+1 ★ on boss hits':'+1 ★ за удар по боссу','+1 ★ for remainders or missing factors':'+1 ★ за остатки или поиск множителя',
 'Flight log':'Журнал полётов','Replay':'Повторить','Equip':'Выбрать','Short flights':'Короткие полёты','Scan':'Сканер','Compare':'Сравни','Divide both sides':'Выполни деление с обеих сторон','Correct the error':'Исправь ошибку','Secret raid':'Секретный рейд','Multiplication':'Умножение','Division':'Деление',
 'Power the drones':'Заряди дроны','Charge the laser':'Заряди лазер','Break the shields':'Пробей защиту','Recover energy':'Собери энергию','Repair the ship':'Почини корабль','Defend the base':'Защити базу','Power the reactor':'Запусти реактор','Clear the belt':'Очисти путь','Final battle':'Финальный бой','Return to Earth':'Курс на Землю',
 'Campaign':'Кампания','Daily mission':'Задание дня','Training':'Тренировка','Modes':'Режимы','Time attack':'На время','Survival':'Выживание','Game over':'Игра окончена','Time up':'Время вышло','Parent dashboard':'Для родителей','Solved':'Решено','First try':'Сразу верно','Last sessions':'По дням','Tables to practice':'Повторить таблицы','Rocket launcher':'Ракеты',
 'In flight':'В полёте','Braking':'Торможение','Orbit locked':'На орбите',
 'Space mission':'Космическая миссия','Unlock the weapon':'Открой оружие','Weapon unlocked':'Оружие открыто',
 'Earth reached!':'Земля достигнута!','Try again':'Попробуй ещё',
 'Pulse laser':'Импульсный лазер','Plasma cannon':'Плазменная пушка',
 'Starlight beam':'Звёздный луч','Comet blaster':'Кометный бластер','Quasar cannon':'Пушка «Квазар»',
 'Aurora ray':'Луч «Аврора»','Solar lance':'Солнечное копьё',
 'Photon beam':'Фотонный луч','Nova laser':'Лазер «Нова»',
 'Add the same group repeatedly.':'Сложи равные группы.',
 'Find what is left after making equal groups.':'Найди остаток после деления на равные группы.',
 New:'Ещё',
 Pluto:"Плутон",Neptune:"Нептун",Uranus:"Уран",Saturn:"Сатурн",Jupiter:"Юпитер",Ceres:"Церера",Mars:"Марс",Mercury:"Меркурий",Venus:"Венера",Moon:"Луна",Earth:"Земля",
 'Share in tens':'Делим десятками',
 'Tens and ones':'Десятки и единицы','The final challenge':'Последняя задача',

 'Check with multiplication':'Проверка умножением',
 ORBIT:'ОРБИТА',Lessons:'Уроки',Missions:'Миссии',VEGA:'ВЕГА',MARS:'МАРС',ORION:'ОРИОН',
 'Share equally':'Делим поровну','Find the remainder':'Найди остаток',
 Remainder:'Остаток',
 'Missions →':'К миссиям →','Next lesson →':'Дальше →',Pause:'Пауза',Resume:'Продолжить',Divide:'Разделить',Check:'Проверить',
 Hint:'Подсказка','Mission complete!':'Миссия выполнена!','Play again':'Ещё раз'
}
// Keep original text nodes so switching language preserves the round.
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
 const value=russian?(words[en]??en.replace(/ R /,' ост. ')):en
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
