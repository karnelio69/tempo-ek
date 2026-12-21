'use strict'
const $=s=>document.querySelector(s),root=$('#app'),decode=new TextDecoder
const esc=x=>String(x??'').replace(/[<>&"']/g,t=>'&#'+t.charCodeAt(0)+';')
let profile,dates=[],months=[],week=0,month,view=0
const icons={home:'M3 10L12 3L21 10V21H15V14H9V21H3Z',cal:'M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21M8 15H9M14 15H15',stat:'M4 20V14M11 20V8M18 20V3',lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17',prev:'M15 5L8 12L15 19',next:'M9 5L16 12L9 19',go:'M4 12H20M13 5L20 12L13 19',plus:'M4 12H20M12 4V20',gym:'M2 9V15M5 5V19M8 12H16M19 5V19M22 9V15M5 12H2M19 12H22',time:'M12 3A9 9 0 1 0 12.01 3M12 7V12L16 14',check:'M4 12L10 18L20 6',close:'M5 5L19 19M19 5L5 19',bag:'M4 8H20V20H4ZM9 8V4H15V8M8 12V16M16 12V16',pulse:'M2 12H7L10 4L14 20L17 12H22',down:'M12 2V16M6 10L12 16L18 10M4 17V21H20V17',walk:'M12 3H13M6 12L9 8L13 7L16 11L20 12M13 7L11 14L16 17L17 21M11 14L8 20L4 21',ski:'M2 17L19 21L22 19M2 13L20 17M9 3L6 15M16 4L13 17',rest:'M20 15A9 9 0 0 1 9 3A9.1 9.1 0 1 0 20 15Z'}
const icon=n=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[n]+'"/></svg>'
icons.food='M4 3v6a3 3 0 0 0 6 0V3M7 3v18M19 21V3c-4 3-5 8-5 11h5'
const brand='<div class="logo"><svg width="62" height="34" viewBox="0 0 67 32" fill="#ff602a" aria-label="EK"><path d="M8 2H35L32 9H5ZM4 12H28L25 19H2ZM1 22H28L25 29H0ZM38 2H46L42 13L56 2H67L49 16L58 29H47L40 19L36 29H28Z"/></svg>TRAINING</div>'
const btn=(a,t,c='',alt='')=>'<button type="button" class="'+c+'" data-act="'+a+'" '+(alt?'aria-label="'+alt+'"':'')+'>'+t+'</button>'
const fmt=(x,o={day:'numeric',month:'long'})=>new Date(x+'T12:00:00').toLocaleDateString('ru-RU',o),cap=s=>s[0].toUpperCase()+s.slice(1), pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),today=()=>iso(new Date()), monthOf=s=>s.slice(0,7)
const bytes=v=>Uint8Array.from(atob(v),c=>c.charCodeAt(0))
async function openBox(v,k){let raw=bytes(v);return JSON.parse(decode.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12)},k,raw.slice(12))))}
function login(){
profile=null;dates=[];months=[];
root.innerHTML=`<main class="login"><div class="poster"><div><small>ПЕРСОНАЛЬНЫЕ ТРЕНИРОВКИ</small><h1>Свой ритм.<br><em>Свой темп.</em></h1></div></div><form id="auth">${brand}<h2>План тренировок</h2><p>Введите код, который вы получили от тренера.</p><label>Код доступа<input name="code" type="password" autocomplete="current-password" placeholder="Вставьте код" required></label><button class="primary">Открыть кабинет ${icon('go')}</button><p id="error" role="alert"></p></form></main>`
}
async function enter(code){
if(!crypto.subtle)throw Error('secure')
code=code.trim().replace(/[-\s]/g,'')
if(!/^[a-f\d]{32}$/i.test(code))throw Error('code')
let k=await crypto.subtle.importKey('raw',Uint8Array.from(code.match(/../g),v=>parseInt(v,16)),'AES-GCM',false,['decrypt'])
let plan=await openBox(sealed,k)
showPlan(plan)
}
const isPublic=typeof publicPlan!=="undefined"
const isZumba=x=>x.name==='Зумба и растяжка'
function showPlan(plan){
 for(const session of Object.values(plan.days)){
  if(isZumba(session)){delete session.time;delete session.min}
 }
profile=plan
dates=Object.keys(plan.days).sort()
months=[...new Set(dates.map(monthOf))]
selected=dates.find(d=>d>=today())||dates.at(-1)
month=monthOf(selected)
view=0
render()
}
let selected
const scale='<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><rect x="2.5" y="3" width="19" height="18" rx="4"/><path d="M6 8Q12 4 18 8L16 12H8ZM12 11L14 8"/></svg>'
function kind(x){
 if(x.moves)return 'gym'
 if(x.name.includes('Лыжи'))return 'ski'
 if(x.min||isZumba(x))return 'walk'
 return x.name==='Перерыв'||x.name==='В отъезде'?'bag':'rest'
}
const kg=n=>Number(n).toLocaleString('ru-RU')+' кг'
const short=d=>fmt(d,{day:'numeric',month:'short'})
const day=d=>profile.days[d]
function render(){
 const title=profile.name.split(' ')
 const nav=['Календарь','Силовые','Питание','Мой прогресс'].map((label,i)=>btn('view:'+i,icon(['cal','gym','food','stat'][i])+label,i===view?'active':'')).join('')
 root.innerHTML=`<header><div class="wrap bar">${brand}<nav>${nav}</nav>${isPublic?'':btn('exit',icon('lock')+'Выйти','exit')}</div></header>
 <section class="hero"><div class="scenes"></div><div class="wrap"><div class="tag">Персональный план</div>
 <h1>${esc(title[0])}<br><em>${esc(title.slice(1).join(' '))}</em></h1>
 <div class="stats"><span>${icon('cal')}${short(dates[0])} — ${short(dates.at(-1))}</span><span>${Math.ceil(dates.length/7)} недель</span><span>${icon('gym')}${dates.filter(d=>day(d).moves).length} силовых</span></div></div></section>
 <main class="wrap">${view===3?progressPage():view===2&&profile.targets?nutrition():view?strength():calendar()}</main>`
}
function calendar(){
 const first=month+'-01',start=new Date(first+'T12:00:00'),offset=(start.getDay()+6)%7
 const last=new Date(start.getFullYear(),start.getMonth()+1,0).getDate()
 const controls=[-1,1].map(i=>{
  const target=months[months.indexOf(month)+i]
  const label=i===1?'Следующий месяц':'Предыдущий месяц'
  return '<button type="button" aria-label="'+label+'" '+(target?'data-act="month:'+target+'"':'disabled')+'>'+icon(i===1?'next':'prev')+'</button>'
 }).join('')
 let cells=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(s=>'<small>'+s+'</small>').join('')+'<div></div>'.repeat(offset)
 for(let n=1;n<=last;n++){
  const d=month+'-'+pad(n),x=day(d)
  if(!x){cells+='<span class="empty">'+n+'</span>';continue}
  const type=kind(x)
  cells+=`<button type="button" data-act="day:${d}" aria-label="${fmt(d)}, ${esc(x.name)}${x.weigh?', взвешивание':''}" aria-pressed="${d===selected}" class="${type} ${d===selected?'chosen':''} ${d===today()?'today':''}">${n}<span>${icon(type)}${x.weigh?scale:''}</span></button>`
 }
 const checks=dates.filter(d=>day(d).weigh&&monthOf(d)===month)
 const weights=dates.filter(d=>day(d).kg!=null)
 return `<div class="layout"><aside><section class="card pad">
 <div class="row"><h2>${cap(fmt(first,{month:'long',year:'numeric'}).replace(' г.',''))}</h2><div class="switch">${controls}</div></div>
 <div class="grid">${cells}</div><div class="legend">${['Зал','Лыжи','Активность','Отдых','В отъезде'].map((t,i)=>'<span class="'+['gym','ski','walk','rest','bag'][i]+'">'+icon(['gym','ski','walk','rest','bag'][i])+t+'</span>').join('')}<span>${scale}Взвешивание</span></div>
 </section><section class="card pad weigh"><h3>${scale}Взвешивание по вторникам</h3><p>Выберите дату, чтобы скачать дневник.</p>
 <div class="dates">${checks.map(d=>btn('day:'+d,short(d),d===selected?'picked':'')).join('')}</div>
 ${weights.length?'<div class="results">'+weights.map(d=>'<div class="row"><span>'+fmt(d)+'</span><b>'+kg(day(d).kg)+'</b></div>').join('')+'</div>':''}</section></aside>
 <section class="card detail" id="detail" tabindex="-1"><div class="row date"><b>${cap(fmt(selected,{weekday:'long',day:'numeric',month:'long'}))}</b><small>Неделя ${Math.floor(dates.indexOf(selected)/7)+1}</small></div>${task(selected)}</section></div>`
}
function task(d){
 const x=day(d),type=kind(x)
 const label={gym:'Силовая тренировка',walk:'Активность',ski:'Лыжная тренировка',bag:'Перерыв',rest:'Восстановление'}[type]
 let content=''
 if(x.weigh&&view===0)content+=weeklyReport(x)
 if(x.moves)content+=`<div><h3>Разминка · 8–10 мин</h3><p>Кардиотренажёр в лёгком темпе.</p></div><div><h3>Основная часть</h3><p>Оставляйте ${x.reserve} повтора в запасе.</p></div>${moves(x,d)}<h3>Заминка · 5 минут ходьбы</h3>`
 else if(type==='ski'||type==='walk')content+='<div><h3>'+esc(x.focus)+'</h3><p>'+({ski:'60 минут в спокойном темпе по ровной трассе. При необходимости и хорошем самочувствии можно продлить тренировку до 90 минут. При боли остановитесь.',walk:x.name==='Падел'?'5–10 минут ходьбы и лёгких передач, затем игра с паузами без рывков.':isZumba(x)?'Танцуйте без прыжков и резких поворотов. В конце сделайте растяжку. Продолжительность занятия выбирайте сами.':'20 минут ходьбы и 5 минут растяжки.'})[type]+'</p></div>'
 else content+='<p>Тренировок нет.</p>'
 return `<div class="banner ${type}"><div class="type">${icon(type)}${label}</div><h2>${esc(x.name)}</h2>${x.time?'<small>'+icon('time')+esc(x.time)+'</small>':''}</div><div class="body pad">${content}</div>`
}
function moves(x,d){
 return x.moves.map((m,i)=>`<article class="move"><h3>${esc(m.name)}</h3><div class="dose">${esc(m.reps.replace('*',' на сторону'))}<span>Отдых ${m.pause} с</span></div>
 ${diagram((x.name==='Зал А'?0:6)+i,esc(m.name))}<p>${esc(m.how)}</p><button class="watch" type="button" data-act="demo:${(x.name==='Зал А'?0:6)+i}" aria-label="Показать технику — ${esc(m.name)}"><span>▶</span> Техника по шагам</button>${savedValues(d,m)}</article>`).join('')
}
function strength(){
 const gym=dates.filter(d=>day(d).moves)
 const chosen=gym.find(d=>d>=selected)||gym.at(-1)
 return `<section class="card pad"><h2>Силовые тренировки</h2><div class="dates">${gym.map(d=>btn('gym:'+d,esc(day(d).name)+' · '+short(d),d===chosen?'picked':'')).join('')}</div></section><section class="card detail full" id="detail">${task(chosen)}</section>`
}
document.addEventListener('submit',async e=>{
 e.preventDefault()
 try{await enter(new FormData(e.target).get('code'))}
 catch(err){$('#error').textContent=err.message==='secure'?'Откройте сайт по HTTPS':'Проверьте код доступа'}
})
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-act]')?.dataset.act
 if(!action)return
 const [cmd,v]=action.split(':')
 if(cmd==='demo')return showGuide(+v,e.target.closest('article').querySelector('h3').textContent)
 if(cmd==='exit'){login();window.scrollTo(0,0);return}
 if(cmd==='group'){
  progressGroup=Number(v)
  render()
  return
 }
 if(cmd==='view'){
  if(view===3&&v==='1'){
   const options=sessionDates().filter(d=>day(d).name===(progressGroup?'Зал Б':'Зал А'))
   selected=options.find(d=>d>=today())||options.at(-1)
  }
  if(view===1&&v==='3'){
   const current=sessionDates().find(d=>d>=selected)||sessionDates().at(-1)
   progressGroup=day(current).name==='Зал Б'?1:0
  }
  view=Number(v)
 }
 if(cmd==='month')selected=dates.find(d=>monthOf(d)===v)
 if(cmd==='day'||cmd==='gym')selected=v
 month=monthOf(selected)
 render()
 if(cmd==='view'||cmd==='month')$('main').scrollIntoView()
 else if(matchMedia('(max-width:850px)').matches||cmd==='gym'||e.target.closest('.dates'))$('#detail').scrollIntoView()
 else if($('#detail').getBoundingClientRect().top<0)$('main').scrollIntoView()
})
if(isPublic){
 for(const [date,training] of Object.entries(workouts)){
  publicPlan.days[date]={...publicPlan.days[date],...training}
 }
 showPlan(publicPlan)
}
else login()
