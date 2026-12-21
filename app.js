'use strict'
const $=s=>document.querySelector(s),root=$('#app'),modal=$('#modal'),txt=new TextEncoder,decode=new TextDecoder
const tag='tempo:'+sealed.slice(0,16),esc=x=>String(x??'').replace(/[<>&"']/g,t=>'&#'+t.charCodeAt(0)+';')
let profile,key,log={},view=0,selected,month,metric='weight',movement,timeout,clock,revision='',io=false,food=0
const icons={home:'M3 10L12 3L21 10V21H15V14H9V21H3Z',cal:'M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21M8 15H9M14 15H15',stat:'M4 20V14M11 20V8M18 20V3',food:'M4 3V9Q4 13 10 11V3M7 3V21M18 21V3Q13 7 14 14H18',lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17',prev:'M15 5L8 12L15 19',next:'M9 5L16 12L9 19',go:'M4 12H20M13 5L20 12L13 19',plus:'M4 12H20M12 4V20',gym:'M2 9V15M5 5V19M8 12H16M19 5V19M22 9V15M5 12H2M19 12H22',time:'M12 3A9 9 0 1 0 12.01 3M12 7V12L16 14',check:'M4 12L10 18L20 6',close:'M5 5L19 19M19 5L5 19',bag:'M4 8H20V20H4ZM9 8V4H15V8M8 12V16M16 12V16',pulse:'M2 12H7L10 4L14 20L17 12H22',down:'M12 2V16M6 10L12 16L18 10M4 17V21H20V17',walk:'M12 3H13M6 12L9 8L13 7L16 11L20 12M13 7L11 14L16 17L17 21M11 14L8 20L4 21',ski:'M2 17L19 21L22 19M2 13L20 17M9 3L6 15M16 4L13 17',rest:'M20 15A9 9 0 0 1 9 3A9.1 9.1 0 1 0 20 15Z'}
const icon=n=>'<svg class="icon" viewBox="0 0 24 24"><path d="'+icons[n]+'"/></svg>',brand='<div class="brand"><svg width="37" height="32" viewBox="0 0 39 30"><path fill="#7553ed" d="M0 25L14 3H23L9 25ZM14 25L28 3H37L23 25Z"/><circle fill="#ff7456" cx="33" cy="21" r="4.5"/></svg>ТЕМП</div>'
const btn=(a,t,c='',alt='')=>'<button type="button" class="'+c+'" data-act="'+a+'" '+(alt?'aria-label="'+alt+'"':'')+'>'+t+'</button>'
const fmt=(x,o={day:'numeric',month:'long'})=>new Date(x+'T12:00:00').toLocaleDateString('ru-RU',o),cap=s=>s[0].toUpperCase()+s.slice(1), pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),shift=(s,i)=>{let d=new Date(s+'T12:00:00');d.setDate(d.getDate()+i);return iso(d)},today=()=>iso(new Date()), monthOf=s=>s.slice(0,7),other=(m,i)=>{let d=new Date(m+'-01T12:00:00');d.setMonth(d.getMonth()+i);return monthOf(iso(d))}
function toast(s){const el=modal.open?modal.querySelector('.feedback'):$('#toast');el.textContent=s;clearTimeout(timeout);timeout=setTimeout(()=>{el.textContent=''},4400)}
const bytes=v=>Uint8Array.from(atob(v),c=>c.charCodeAt(0))
async function openBox(v,k=key){let raw=bytes(v);return JSON.parse(decode.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12)},k,raw.slice(12))))}
async function seal(data,k=key){let iv=crypto.getRandomValues(new Uint8Array(12)),dataRaw=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,txt.encode(JSON.stringify(data))));return btoa([...iv,...dataRaw].map(v=>String.fromCharCode(v)).join(''))}
function login(){
key=profile=null;log={};revision='';metric='weight';food=0;$('#toast').textContent='';modal.close();modal.innerHTML=''
root.innerHTML=`<main class="login"><div class="poster">${landscape()}<div><small>ПЕРСОНАЛЬНЫЕ ТРЕНИРОВКИ</small><h1>Свой ритм.<br>Свой темп.</h1></div></div><form id="auth">${brand}<h2>Личный кабинет</h2><p>Введите код, который вы получили от тренера.</p><label>Код доступа<input name="code" type="password" autocomplete="current-password" placeholder="Вставьте код" required></label><button class="primary">Открыть кабинет ${icon('go')}</button><p id="error" role="alert"></p></form></main>`
}
async function enter(code){
if(!crypto.subtle)throw Error('secure')
code=code.trim().replace(/[-\s]/g,'')
if(!/^[a-f\d]{32}$/i.test(code))throw Error('code')
let k=await crypto.subtle.importKey('raw',Uint8Array.from(code.match(/../g),v=>parseInt(v,16)),'AES-GCM',false,['encrypt','decrypt'])
let plan=await openBox(sealed,k)
plan.notes=await openBox(privateNotes,k)
try{revision=localStorage.getItem(tag)||'';log=revision?await openBox(revision,k):{}}catch{throw Error('storage')}
profile=plan;key=k;selected=profile.days[today()]?today():Object.keys(profile.days)[0];month=monthOf(selected);movement=moves()[0];view=0;render()
}
async function commit(data){
if(io)return false
io=true
try{let encrypted=await seal(data)
if((localStorage.getItem(tag)||'')!==revision){toast('Дневник изменён в другой вкладке. Войдите заново.');return false}
localStorage.setItem(tag,encrypted);revision=encrypted;log=data;return true
}catch{toast('Не удалось сохранить. Проверьте свободное место и доступ к хранилищу.');return false}finally{io=false}
}
const tabs=['Обзор','Календарь','Прогресс','Питание'],names=['home','cal','stat','food'],plan=d=>profile.days[d]||{},event=d=>plan(d).min||log[d]?.activity,done=d=>log[d]?.status==='done',moves=()=>[...new Set(Object.values(profile.days).flatMap(x=>(x.moves||[]).map(m=>m.name)))],kind=d=>plan(d).moves?'gym':plan(d).name?.includes('Лыжи')?'ski':event(d)?'walk':plan(d).name==='В отъезде'?'bag':'rest'
const list=m=>Object.keys(log).filter(d=>d.startsWith(m)).sort(),all=m=>Object.keys(profile.days).filter(d=>d.startsWith(m)&&plan(d).min),num=v=>v==null||v===''?'—':Number(v.toFixed(1)).toLocaleString('ru')
function series(m,k){
return list(m).flatMap(d=>{
let x=log[d],v=x[k]
if(k==='strength'){let sets=x.sets?.[movement]||[];v=done(d)?Math.max(-1,...sets.filter(t=>t.reps>0&&t.kg!=null).map(t=>t.kg)):null;if(v===-1)v=null}
if(['minutes','effort'].includes(k)&&!done(d))return []
return typeof v==='number'?[[d,v]]:[]})
}
function stats(m,cycleOnly=false){
let planned=all(m).filter(d=>!plan(d).optional),finished=list(m).filter(d=>done(d)&&(!cycleOnly||profile.days[d])),hit=planned.filter(done).length
return {hit,total:planned.length,count:finished.length,min:finished.reduce((a,d)=>a+log[d].minutes,0),gym:finished.filter(d=>plan(d).moves).length}
}
function switcher(){return '<div class="switch">'+btn('prev',icon('prev'),'sq','Предыдущий месяц')+'<b>'+cap(fmt(month+'-01',{month:'long',year:'numeric'}).replace(' г.',''))+'</b>'+btn('next',icon('next'),'sq','Следующий месяц')+'</div>'}
function render(){
let nav=tabs.map((x,i)=>btn('tab:'+i,icon(names[i])+x,i===view?'active':'')).join('')
root.innerHTML=`<header><div class="bar">${brand}<nav>${nav}</nav>${btn('account','<i>'+esc(profile.name.split(' ').map(x=>x[0]).join(''))+'</i><span>'+esc(profile.name)+'</span>','profile','Управление дневником')}</div></header>
<main><div class="heading"><div><small>${['ЛИЧНЫЙ КАБИНЕТ','ПЛАН ТРЕНИРОВОК','АНАЛИТИКА','ПРИВЫЧКИ'][view]}</small><h1>${['Привет, '+esc(profile.name.split(' ')[0])+'!','Календарь','Мой прогресс','Питание'][view]}</h1></div>${view===1||view===2?switcher():btn('record:'+today(),icon('plus')+'Запись за сегодня','primary')}</div>
${[overview,calendar,progress,nutrition][view]()}
<footer>${btn('account',icon('lock')+'Дневник на этом устройстве','plain')}${btn('logout','Выйти','plain')}</footer></main>`
}
function overview(){
let keys=Object.keys(profile.days),d=selected,s=stats('',true),weight=series('','weight').at(-1)?.[1]??profile.base
let first=keys.find(k=>plan(k).min&&!log[k]?.status&&k>=today()),lead=first||keys.find(k=>plan(k).min&&!plan(k).optional&&!log[k]?.status)
let day=lead||keys.at(-1),q=plan(day),ticks=Array.from({length:Math.ceil(keys.length/7)},(_,i)=>keys.slice(i*7,i*7+7))
let start=keys.indexOf(d);start=start<0?0:Math.floor(start/7)
return `<div class="grid"><section class="hero">${landscape()}<div><small>${first?'БЛИЖАЙШАЯ ТРЕНИРОВКА':lead?'БЕЗ ОТМЕТКИ':'ЦИКЛ В ЦИФРАХ'}</small><h2>${lead?q.name:'Итоги цикла'}</h2><p>${icon('cal')}${fmt(day)} ${lead?icon('time')+q.time:''}</p>${btn(lead?'day:'+day:'tab:2',(lead?'Открыть тренировку':'К прогрессу')+icon('go'),'white')}</div></section>
<section class="card cycle"><h3>Прогресс цикла</h3><p>${keys.map((d,i)=>i===0||i===keys.length-1?fmt(d,{day:'numeric',month:'short',year:'numeric'}).replace(' г.',''):'').filter(Boolean).join(' — ')}</p><div class="summary"><div class="ring" style="--pct:${100*s.hit/s.total}%"><strong>${Math.round(100*s.hit/s.total)}%</strong></div><div><h2>${s.hit} <em>из ${s.total}</em></h2>обязательных<br><b>${s.min} мин</b> за цикл</div></div>${btn('tab:2','Смотреть динамику '+icon('go'),'link')}</section></div>
<section class="card week"><div class="line"><h3>Моя неделя</h3><div class="switch">${btn('week:-1',icon('prev'),'sq','Прошлая неделя')}<b>${fmt(ticks[start][0],{day:'numeric',month:'short'})} — ${fmt(ticks[start].at(-1),{day:'numeric',month:'short'})}</b>${btn('week:1',icon('next'),'sq','Следующая неделя')}</div></div>
<div class="days">${ticks[start].map(tile).join('')}</div></section>
<div class="grid bottom"><section class="card"><div class="line"><h3>Путь к цели</h3>${btn('metric:weight','Все замеры '+icon('go'),'link')}</div><div class="line"><h2>${num(weight)} <em>кг</em></h2><b>Цель ${profile.goal} кг</b></div><div class="track"><div style="width:${Math.max(0,Math.min(100,(profile.base-weight)/(profile.base-profile.goal)*100))}%"></div></div><p>Старт ${profile.base} кг · ${weight>profile.goal?'Осталось '+num(weight-profile.goal)+' кг':'Цель достигнута'}</p></section>
<section class="card tip"><small>ПИТАНИЕ</small><h3>Что положить на тарелку?</h3>${btn('tab:3','Идеи для меню '+icon('go'),'link')}<div class="plate"></div></section></div>`
}
function tile(d){
let name=plan(d).name||log[d]?.activity||'Без плана',k=kind(d)
return btn('day:'+d,'<div class="line"><span>'+fmt(d,{weekday:'short'})+'</span><b>'+Number(d.slice(-2))+'</b></div>'+icon(done(d)?'check':k)+'<strong>'+esc(name)+'</strong><span>'+(done(d)?log[d].minutes+' мин ✓':log[d]?.status==='skip'?'Пропуск':plan(d).time||'')+'</span>','day '+k+(done(d)?' done':'')+(d===today()?' current':'')+(log[d]?.status==='skip'?' missed':'')+(log[d]?' recorded':'')+(!plan(d).name&&!event(d)?' unplanned':''),esc(fmt(d)+' · '+name+(done(d)?' · Выполнено':log[d]?.status==='skip'?' · Пропуск':log[d]?' · Есть запись':'')))
}
function calendar(){
let d=month+'-01',n=(new Date(d+'T12:00:00').getDay()+6)%7,days=''
for(let i=0;i<31&&monthOf(shift(d,i))===month;i++)days+=tile(shift(d,i))
return '<section class="card"><div class="line"><h3>'+'Занятия по плану · '+all(month).length+'</h3>'+btn('tab:2','Статистика '+icon('go'),'link')+'</div><p>Выберите день, чтобы открыть задание или добавить замеры.</p><div class="legend"><span class="gym">Зал</span><span class="ski">Лыжи</span><span class="walk">Активность</span><span class="done">Выполнено</span><span class="missed">Пропуск</span><span class="recorded">Запись</span></div><div class="calendar">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(x=>'<b>'+x+'</b>').join('')+'<div style="display:contents">'+('<div></div>'.repeat(n))+days+'</div></div></section>'
}
const metrics={weight:['Вес','кг',20,300],waist:['Талия','см',30,250],hip:['Бёдра','см',30,250],sleep:['Сон','ч',0,24],energy:['Энергия','из 5',1,5],steps:['Шаги','шагов',0,150000],pain:['Дискомфорт в колене','из 10',0,10],back:['Спина и шея','из 10',0,10],effort:['Усилие','из 10',1,10],minutes:['Длительность','мин',1,1440],strength:['Рабочий вес','кг']}
const mean=arr=>arr.length?arr.reduce((a,t)=>a+t[1],0)/arr.length:null
function progress(){
let prev=other(month,-1),s=stats(month),old=stats(prev),a=series(month,metric),[label,unit]=metrics[metric],v=mean(a)
let nums=[['Занятия',s.count,old.count],['Минуты',s.min,old.min],['Силовые',s.gym,old.gym],['План',s.total?s.hit+' / '+s.total:'—',old.total?old.hit+' / '+old.total:'—']]
return `<div class="kpis">${nums.map(([name,v,o])=>'<section class="card"><small>'+name+'</small><h2>'+v+'</h2><p>Месяц ранее · '+o+'</p></section>').join('')}</div>
<section class="card"><div class="line"><h3>Динамика за месяц</h3><select aria-label="Показатель" id="metric">${Object.entries(metrics).map(([k,m])=>'<option value="'+k+'" '+(metric===k?'selected':'')+'>'+m[0]+'</option>').join('')}</select></div>
${metric==='strength'?'<select id="movement" aria-label="Упражнение">'+moves().map(n=>'<option '+(movement===n?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select><p>Максимальный указанный вес за каждое выполненное занятие.</p>':''}
${a.length?'<h2>'+num(v)+' <em>'+unit+' в среднем</em></h2>'+chart(a)+'<div class="points">'+a.map(([d,value])=>btn('day:'+d,'<span>'+fmt(d,{day:'numeric',month:'short'})+'</span><b>'+num(value)+' '+unit+'</b>','reading')).join('')+'</div>':'<div class="empty">'+icon('stat')+'<h3>Пока нет записей</h3><p>Выберите день в календаре и заполните дневник.</p>'+btn('tab:1','Перейти в календарь','primary')+'</div>'}
</section>
<section class="card"><h3>Сравнение средних значений</h3><p>Учитываются только заполненные дни. Нажмите на показатель, чтобы открыть его график.</p>
<div class="compare"><b>Показатель</b><b>${fmt(prev+'-01',{month:'short'})}</b><b>${fmt(month+'-01',{month:'short'})}</b><b>Разница</b></div>
${Object.entries(metrics).map(([k,[title,u]])=>{
let v=mean(series(month,k)),o=mean(series(prev,k))
return btn('metric:'+k,'<strong>'+title+(k==='strength'?' · '+esc(movement):'')+', '+u+'</strong><span>'+num(o)+'</span><span>'+num(v)+'</span><span>'+(o==null||v==null?'—':(v>o?'+':'')+num(v-o))+'</span>','compare '+(metric===k?'chosen':''))
}).join('')}</section>
<section class="card"><h3>История записей</h3>${list(month).reverse().map(d=>btn('day:'+d,'<b>'+fmt(d)+'</b><span>'+esc(log[d].status==='skip'?'Пропуск':done(d)?(plan(d).name||log[d].activity)+' · '+log[d].minutes+' мин':'Замеры')+'</span>'+icon('next'),'history')).join('')||'<p>Нет записей за этот месяц.</p>'}</section>`
}
function chart(data){
let lastLabel=-Infinity;let vals=data.map(x=>x[1]),min=Math.min(...vals),max=Math.max(...vals),width=Math.max(330,Math.min(innerWidth-100,1030)),nd=+shift(other(month,1)+'-01',-1).slice(8)
let points=data.map(([d,v])=>[38+(width-76)*(Number(d.slice(8))-1)/(nd-1),max===min?93:157-120*(v-min)/(max-min),d,v])
return `<svg class="graph" viewBox="0 0 ${width} 205"><defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#b39df9" stop-opacity=".55"/><stop offset="1" stop-color="#f8f6ff" stop-opacity=".1"/></linearGradient></defs>
${[37,97,157].map(y=>'<path stroke="#ebe7f2" stroke-dasharray="4 5" d="M12 '+y+'H'+(width-12)+'"/>').join('')}
<path d="M${points[0][0]} 165 ${points.map(([x,y])=>'L'+x+' '+y).join(' ')} L${points.at(-1)[0]} 165Z" fill="url(#area)"/>
<polyline stroke="#7454de" fill="none" stroke-width="3" points="${points.map(([x,y])=>x+','+y).join(' ')}"/>
${points.map(([x,y,d,v],i)=>'<g><title>'+fmt(d)+' · '+num(v)+'</title><circle cx="'+x+'" cy="'+y+'" r="5" stroke="white" stroke-width="2" fill="#7953e8"/>'+(x-lastLabel>54&&(lastLabel=x)>=0?'<text x="'+x+'" y="'+(y-14)+'">'+num(v)+'</text>':'')+'</g>').join('')}
${[1,8,15,22,nd].map(n=>'<text x="'+(38+(width-76)*(n-1)/(nd-1))+'" y="194">'+n+'</text>').join('')}</svg><p>По дням месяца · Записей: ${points.length}</p>`
}
function nutrition(){
const recipes=[
['День зала','Овсянка с ягодами и натуральным йогуртом','Гречка с индейкой, огурцами и помидорами','Запечённая рыба, бурый рис и брокколи','Если до занятия хочется есть, подойдёт банан или йогурт. После зала запланируйте обычный приём пищи.'],
['День отдыха','Омлет с зеленью, овощами и цельнозерновым тостом','Суп с чечевицей, салат и кусочек ржаного хлеба','Курица, перловка и запечённые овощи','Сохраните привычные 2–3 приёма пищи. Если между ними большой перерыв, возьмите творог с ягодами.'],
['В дороге','Творог, банан и цельнозерновые хлебцы','Ролл с курицей и свежими овощами без соуса','Рис с рыбой и овощами на пару','Возьмите воду и знакомый перекус. В кафе уточните состав соуса, десертов и готовых смесей.']]
let r=recipes[food]
return `<div class="grid"><section class="card guide"><small>БАЗОВЫЙ ОРИЕНТИР</small><h2>Соберите тарелку</h2><div class="summary"><div class="plate"></div><div><p>½ &nbsp; Овощи и фрукты</p><p>¼ &nbsp; Белковые продукты</p><p>¼ &nbsp; Цельные злаки</p></div></div><p>Пропорции помогают подобрать состав еды. Размер порции зависит от голода и активности.</p></section>
<section class="card"><h3>Что учесть</h3><p>Исключите ${esc(profile.avoid)}. Проверяйте состав и указания о возможных следах аллергенов. Выбирайте только знакомые продукты, которые хорошо переносите.</p><p>Пейте воду во время дня и берите её на тренировку. В качестве ориентира на день — от 400 г овощей и фруктов суммарно.</p></section></div>
<section class="card"><h3>Идеи для меню</h3><div class="choices">${recipes.map((x,i)=>btn('food:'+i,x[0],food===i?'chosen':'')).join('')}</div><div class="meals">${['Завтрак','Обед','Ужин'].map((m,i)=>'<div><small>'+m+'</small><h3>'+r[i+1]+'</h3></div>').join('')}</div><p>${r[4]}</p></section>
<section class="card"><h3>Практика на неделю</h3><p>Отмечайте в дневнике, что съели, когда почувствовали голод и хватило ли энергии. Через неделю обсудите с тренером одну привычку, которую удобно изменить.</p>
<a href="https://food-guide.canada.ca/en/tips-for-healthy-eating/make-healthy-meals-with-the-eat-well-plate/" target="_blank" rel="noreferrer">Метод тарелки</a> · <a href="https://www.who.int/ru/news-room/fact-sheets/detail/healthy-diet" target="_blank" rel="noreferrer">Рекомендации ВОЗ</a></section>`
}
function popup(str){delete modal.dataset.edited;$('#toast').textContent='';modal.setAttribute('aria-label','Дневник');modal.innerHTML=btn('close',icon('close'),'sq close','Закрыть')+str+'<div role="status" class="feedback"></div>';modal.showModal();modal.scrollTop=0}
function input(n,t,v,min,max,step=1){return '<label>'+t+'<input type="number" inputmode="decimal" name="'+n+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+esc(v)+'" placeholder="—"></label>'}
function dayView(d,record=false){
let x=plan(d),z=log[d]||{},guides={ski:'Выберите ровную трассу и темп, при котором можно говорить полными фразами.',gym:'Разминка 8–10 мин. Походите 5 минут и сделайте по 5 лёгких пробных повторов первых трёх движений. В конце спокойно походите ещё 5 минут.',bag:profile.notes.travel,walk:x.name==='Падел'?'Включите 5–10 минут ходьбы и лёгких передач. Играйте с паузами, без рывков. При боли на поворотах отмените игру.':x.name==='Зумба и растяжка'?'30 минут танцев без прыжков и резких поворотов. Затем 10 минут мягкой растяжки.':'Спокойная ходьба 20 минут, затем 5 минут лёгкой растяжки.',rest:x.name?'Сегодня нет обязательной нагрузки.':'На этот день задания нет. Можно записать самостоятельную активность.'}
let arr=x.moves||[],timed=!!x.min||!x.name||!!z.activity
popup(`<small>${cap(fmt(d,{weekday:'long',day:'numeric',month:'long'}))}</small><h2>${esc(x.name||'Мой день')}</h2>
<p>${x.time?x.time+' · '+x.focus+'. ':''}${guides[kind(d)]}</p>
${x.min?'<details><summary>Перед стартом</summary><p>'+esc(profile.notes.before)+'</p></details>':''}
<form id="diary" data-date="${d}">
${arr.length?'<p>Оставьте '+(profile.notes.reserve.includes(d)?3:4)+' повтора в запасе. При боли остановитесь. Звёздочка означает повторы на каждую сторону.</p>':''}
${arr.map((m,i)=>`<details><summary>${m.name}<b>${m.reps} · ${m.pause} с</b></summary><p>${m.how}</p><p><b>Проще.</b> ${m.easy}</p>${Array.from({length:parseInt(m.reps)},(_,j)=>{let item=z.sets?.[m.name]?.[j]||{};return '<div class="fields">'+input('w'+i+j,'Подход '+(j+1)+', кг',item.kg,0,500,0.01)+input('r'+i+j,'Повторы',item.reps,1,200)+'</div>'}).join('')}${btn('timer:'+m.pause,icon('time')+'Отдых '+m.pause+' с','link')}</details>`).join('')}
<div id="timer"></div><h3 id="entry">Дневник</h3>
${timed?`${!x.name?'<label>Активность<input name="activity" maxlength="70" value="'+esc(z.activity)+'" placeholder="Например, плавание"></label>':''}
<label>Результат<select name="status">${[['','Пока без отметки'],['done','Выполнено'],['skip','Пропуск']].map(([v,n])=>'<option value="'+v+'" '+(z.status===v?'selected':'')+'>'+n+'</option>').join('')}</select></label>
<div class="fields">${input('minutes','Время, мин',z.minutes,1,1440)}${input('effort','Усилие, 1–10',z.effort,1,10)}</div>`:''}
<div class="fields">${Object.entries(metrics).slice(0,8).map(([k,[title,u,min,max]])=>input(k,title+', '+u,z[k],min,max,['sleep','weight','waist','hip'].includes(k)?0.1:1)).join('')}</div>
<label>Самочувствие и питание<textarea name="note" maxlength="1800" placeholder="Как прошёл день? Что ели? Как чувствовали себя на следующее утро?">${esc(z.note)}</textarea></label>
<div class="line"><button class="primary">Сохранить ${icon('check')}</button>${log[d]?btn('delete:'+d,'Удалить','plain'):''}</div></form>`)
if(record)$('#entry').scrollIntoView({block:'start'});modal.querySelector('form').addEventListener('input',()=>{modal.dataset.edited='1'})
}

async function save(form){
let data=new FormData(form),d=form.dataset.date,x=plan(d),z={};const value=k=>data.get(k)?.trim()||''
for(let k of Object.keys(metrics))if(value(k))z[k]=Number(value(k))
for(let k of ['status','note','activity'])if(value(k))z[k]=value(k)
if(z.status==='done'&&!z.minutes)return toast('Укажите длительность тренировки')
if(z.status&&!x.min&&!z.activity)return toast('Впишите название активности')
if((z.minutes||z.effort)&&z.status!=='done')return toast('Для времени и усилия выберите «Выполнено»')
let partial=false
x.moves?.forEach((m,i)=>{
let sets=Array.from({length:parseInt(m.reps)},(_,j)=>{
let a=value('w'+i+j),b=value('r'+i+j)
if(a&&!b)partial=true
return {kg:a?Number(a):null,reps:b?Number(b):null}})
if(sets.some(t=>t.reps)){z.sets??={};z.sets[m.name]=sets}
})
if(partial)return toast('Укажите повторы для каждого рабочего веса')
if(!Object.keys(z).length)return toast('Заполните хотя бы одно поле')
if(await commit({...log,[d]:{...z,updated:Date.now()}})){month=monthOf(d);if(profile.days[d])selected=d;modal.close();render();toast('Дневник сохранён на устройстве')}
}
function account(){popup('<small>МОЙ ПРОФИЛЬ</small><h2>'+esc(profile.name)+'</h2><p>Записи хранятся в этом браузере в зашифрованном виде. Перед очисткой браузера или сменой устройства сохраните копию.</p><h3>Перенос дневника</h3><p>Передайте файл тренеру или откройте его на другом устройстве с тем же кодом. При совпадении дат останется более свежая запись за весь день.</p>'+btn('backup',icon('down')+'Скачать копию','primary')+'<label>Загрузить копию<input type="file" id="import" accept=".json"></label>'+btn('logout','Закрыть кабинет','link'))}
document.addEventListener('submit',async e=>{
e.preventDefault()
if(e.target.id==='auth'){try{await enter(new FormData(e.target).get('code'))}catch(err){let el=$('#error');if(el)el.textContent=err.message==='storage'?'Не удалось прочитать дневник в браузере':err.message==='secure'?'Откройте через HTTPS или локальный файл':'Проверьте код доступа'}}
else await save(e.target)
})
document.addEventListener('change',async e=>{
let el=e.target
if(el.name==='status'&&el.value==='done'){const mins=el.form.elements.minutes;if(!mins.value){mins.focus();mins.scrollIntoView({block:'center'})}}
if(el.id==='metric'){metric=el.value;render()}
if(el.id==='movement'){movement=el.value;render()}
if(el.id==='import'&&el.files[0]){
try{
let box=JSON.parse(await el.files[0].text())
if(box.id!==tag)throw Error()
let merged={...log},data=await openBox(box.data),n=0
for(let [d,z] of Object.entries(data)){
if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(z.updated))throw Error()
if(!log[d]||log[d].updated<z.updated){merged[d]=z;n++}
}
if(!n)return toast('Новых записей нет')
if(confirm('Обновить записи за '+n+' дн.?')&&await commit(merged)){modal.close();render();toast('Записи загружены')}
}catch{toast('Эта копия не подходит или повреждена')}
}
})
function discard(){return !modal.dataset.edited||confirm('Закрыть без сохранения изменений?')}
modal.oncancel=e=>{if(!discard())e.preventDefault()}
modal.onclose=()=>{clearInterval(clock);modal.innerHTML=''}
document.addEventListener('click',async e=>{
let a=e.target.closest('[data-act]')?.dataset.act;if(!a)return
let [cmd,v]=a.split(':')
if(cmd==='close'){if(discard())modal.close();return}
if(cmd==='logout')return login()
if(cmd==='account')return account()
if(cmd==='day'||cmd==='record')return dayView(v,cmd==='record')
if(cmd==='delete'){if(confirm('Удалить запись за этот день на данном устройстве?')){let copy={...log};delete copy[v];if(await commit(copy)){modal.close();render()}}return}
if(cmd==='backup'){
if(!Object.keys(log).length)return toast('В дневнике ещё нет записей')
let a=document.createElement('a');a.download='tempo-'+today()+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify({id:tag,data:revision})],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);return}
if(cmd==='timer'){let target=e.target.closest('details');if(target)target.append($('#timer'));clearInterval(clock);let until=Date.now()+v*1000
function tick(){let t=Math.ceil((until-Date.now())/1000);$('#timer').textContent=t>0?'До следующего подхода · '+t+' с':'Отдых завершён';if(t<=0)clearInterval(clock)}
tick();clock=setInterval(tick,250);return}
if(cmd==='food'){food=+v;render();document.querySelector('.choices .chosen').focus({preventScroll:true});return}
if(cmd==='week'){let days=Object.keys(profile.days),k=Math.floor(Math.max(0,days.indexOf(selected))/7);selected=days[((k+Number(v)+Math.ceil(days.length/7))%Math.ceil(days.length/7))*7];month=monthOf(selected);render();return}
if(cmd==='prev'||cmd==='next')month=other(month,cmd==='prev'?-1:1)
if(cmd==='tab')view=+v
if(cmd==='metric'){if(view===0)month=monthOf(series('',v).at(-1)?.[0]||selected);view=2;metric=v}
render();window.scrollTo(0,0)
})
login()
