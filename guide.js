'use strict'
function nutrition(){
 const recent=dates.filter(d=>day(d).kg!=null).at(-1)
 const stats=profile.age?`<section class="card bio"><div><small>Возраст</small><b>${profile.age} лет</b></div><div><small>Рост</small><b>${profile.height} см</b></div><div><small>${recent?'Вес на '+short(recent):'Исходный вес'}</small><b>${kg(recent?day(recent).kg:profile.base)}</b></div><div><small>Цель</small><b>${kg(profile.goal)}</b></div></section>`:''
 const {protein,fat,carbs,deficit}=profile.targets
 const macros=[['Белки',protein,4,'#ff6935'],['Жиры',fat,9,'#18aa96'],['Углеводы',carbs,4,'#4e9cf9']]
 const kcal=macros.reduce((sum,[,g,k])=>sum+g*k,0)
 const maintenance=profile.targets.maintenance
 let p=0
 const segments=macros.map(([,g,k,c])=>c+' '+p+'% '+(p+=g*k*100/kcal)+'%').join(',')
 return `${stats}<section class="card fuel"><div class="energy"><div class="type">${icon('food')} Питание</div>
 <h2>Суточная цель</h2><div class="ring" style="background:conic-gradient(${segments})"><div><strong>${kcal.toLocaleString('ru-RU')}</strong>ккал в день</div></div>
 <div>Дефицит <b>${deficit}%</b> · около ${maintenance-kcal} ккал</div></div>
 <div class="portions"><h2>Баланс на день</h2>
 ${macros.map(([name,g,k,c])=>`<div class="macro"><div class="row"><h3>${name}</h3><b>${g} г</b></div><div class="track"><div style="width:${100*g*k/kcal}%;background:${c}"></div></div><small>${g*k} ккал · ${Math.round(100*g*k/kcal)}% энергии</small></div>`).join('')}
 <p>Ориентир для снижения веса. Расчётная норма для поддержания веса — около ${maintenance.toLocaleString('ru-RU')} ккал в день.</p></div></section>`
}
const lessons=[
 ["Поставьте стопы на пол перед высокой скамьёй. Наклонитесь немного вперёд.","Надавите стопами на пол. Поднимайте таз, направляя колени вдоль стоп.","Выпрямитесь, сохраняя опору на всю стопу.","Отведите таз назад и мягко коснитесь скамьи."],
 ["Сядьте лицом к блоку. Поставьте стопы на платформы, слегка согните колени. Возьмите рукоять двумя руками.","На выдохе тяните рукоять горизонтально к поясу. Направляйте локти назад вдоль тела.","Подведите рукоять к животу. Плечи опущены, корпус не отклоняется назад.","Медленно вытяните руки вперёд, сохраняя спину ровной."],
 ["Прижмите спину к опоре. Установите ручки на уровне середины груди.","На выдохе плавно выжмите ручки вперёд.","Остановитесь до жёсткого выпрямления локтей. Плечи опущены.","Верните ручки к груди, удерживая спину на опоре."],
 ["Упритесь нижним краем лопаток в устойчивую скамью. Положите гантель поперёк таза через мягкую подкладку. Стопы на полу.","Придерживайте гантель обеими руками. Упритесь стопами и поднимите таз, сохраняя шею на линии корпуса.","Выровняйте плечи, таз и колени. Задержитесь на 2 секунды без прогиба в пояснице.","Плавно опустите таз, сохраняя опору лопатками и удерживая гантель."],
 ["Встаньте боком к блоку. Рукоять в двух руках перед грудью. На схеме вид сверху.","Ведите руки прямо от груди, сопротивляясь боковой тяге троса.","Удерживайте 2 секунды. Плечи и таз не разворачивайте.","Верните рукоять к груди. После подхода смените сторону."],
 ["Настройте сиденье и упор по высоте. Поставьте стопы на опоры, возьмитесь за рукоятки.","На выдохе сократите мышцы живота и плавно скрутите корпус вперёд.","Сблизьте нижние рёбра и таз в комфортной амплитуде. Не тяните рукоятки руками.","На вдохе медленно вернитесь к старту, не запрокидывая голову."],
 ["Минимальный вес. Прижмите спину и таз к опоре. Колени слегка согнуты. Выполняйте только без боли.","Плавно давите всей стопой на платформу. Колени направлены вдоль стоп.","Остановитесь, пока колени немного согнуты. Таз остаётся на сиденье.","Медленно верните платформу, сохраняя небольшую амплитуду."],
 ["Сядьте под блоком, зафиксируйте бёдра. Возьмитесь за ручки ладонями друг к другу.","Ведите локти вниз к бокам. Сохраняйте вертикальное положение корпуса.","Подведите рукоять к верхней части груди перед собой. Голову держите ровно.","Плавно выпрямите руки вверх, удерживая вес под контролем."],
 ["Совместите колени с осью тренажёра. Валик расположите чуть выше пяток.","Сгибайте колени, направляя пятки вниз по дуге.","Подведите пятки под сиденье. Бёдра и таз остаются на опоре.","Плавно разогните ноги, не бросая вес."],
 ["Встаньте на колени на мягком коврике. Поставьте ладони чуть шире плеч. Выровняйте плечи, таз и колени.","На вдохе согните руки. Локти направляйте назад и немного в стороны.","Приблизьте грудь к полу в комфортной амплитуде. Не опускайте таз отдельно от плеч.","На выдохе оттолкнитесь ладонями от пола и выпрямите руки."],
 ["Возьмитесь за концы каната ладонями друг к другу. Слегка согните колени, прижмите локти к бокам.","На выдохе разгибайте руки вниз. Плечи остаются на месте.","У бёдер слегка разведите концы каната. Не раскачивайте корпус.","Под контролем согните руки примерно до прямого угла в локтях."],
 ["Лягте на спину, согните ноги, поставьте стопы на пол. Скрестите руки на груди. Схема показана сверху.","На выдохе немного приподнимите лопатки. Направьте правое плечо к левому колену, не тяните шею.","На вдохе вернитесь в центр и плавно опустите лопатки. Стопы остаются на полу.","Повторите в другую сторону. Левое плечо направьте к правому колену, таз оставьте на полу.","Вернитесь в центр и опустите лопатки. Выполнено по одному повторению на каждую сторону."]
]
function closeUp(id,poses,p,phase,frame){
 const navy='#163653',red='#ef5828',skin='#e9a07c',blue='#087eab'
 const line=(d,c=navy,w=3)=>`<path d="${d}" stroke="${c}" stroke-width="${w}"/>`
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const ring=(x,y)=>`<circle cx="${x}" cy="${y}" r="8" stroke="${blue}" stroke-dasharray="2 2" stroke-width="1.25"/>`
 const arrow=(x,y,angle,len)=>`<g transform="translate(${x} ${y}) rotate(${angle})">${line('M0 0H'+len+'m-4 -4 4 4 -4 4',blue,2)}</g>`
 const a=poses[0].map((v,j)=>v+(poses[1][j]-v)*p)
 let drawing=''
 if(id===4){
  const y=53-26*p
  drawing=line('M9 10V90','#86a7bf',4)+dot(9,43,5,navy)+line('M9 43L60 '+y,red,1.8)
   +line('M43 69H77',red,16)+line('M43 69L'+(38+13*p)+' '+(54-7*p)+'L60 '+y+'M77 69L'+(82-13*p)+' '+(54-7*p)+'L60 '+y,skin,6)
   +dot(60,66,10,navy)+dot(60,76,5,navy)+line('M54 '+y+'h12',navy,4)+ring(60,y)+arrow(93,56,-90,26)
 }else{
  if(id===7)a[10]+=5*Math.sin(Math.PI*p)
  if(id===8){a[6]=65+28*Math.cos(p*Math.PI/2);a[7]=60+28*Math.sin(p*Math.PI/2)}
  if(id===0){a[4]=66+6*(1-p);a[5]=92-Math.sqrt(27**2-(a[4]-66)**2)}
  if([2,7].includes(id)){
   const dx=a[10]-a[0],dy=a[11]-a[1],l=Math.hypot(dx,dy)
   const bend=Math.sqrt(Math.max(0,19**2-l*l/4))
   a[8]=a[0]+dx/2-dy*bend/l;a[9]=a[1]+dy/2+dx*bend/l
  }
  const key=[2,10,10,2,0,0,4,10,6,0,0,0][id]
  const arrows=[[29,65,-56,30],[96,26,176,25],[57,22,0,25],[41,62,-69,17],[],[],[78,32,0,22],[82,12,90,27],[104,77,132,20],[86,10,37,19],[],[81,70,0,27]]
  drawing=frame(a,p,true)+ring(a[key],a[key+1])+arrow(...arrows[id])
 }
 return `<svg viewBox="0 -2 120 104" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${drawing}</svg>`
}
function showGuide(id,title){
 const words=lessons[id],multi=words.length===5
 const positions=multi?[0,1,0,-1,0]:[0,.5,1,0]
 const focus=['Подъём','Тяга к поясу','Жим вперёд','Пауза 2 секунды','Пауза 2 секунды','Скручивание','Разгибание','Тяга к груди','Сгибание','У пола','Разгибание','Скручивание']
 const labels=multi?['Старт','Правое плечо','Центр','Левое плечо','Возврат']:['Старт','Движение',focus[id],'Возврат']
 const dialog=document.createElement('dialog')
 dialog.className='viewer'
 dialog.setAttribute('aria-labelledby','guideTitle')
 dialog.innerHTML=`<div class="row"><h3 id="guideTitle">${esc(title)}</h3><button class="dismiss" aria-label="Закрыть">${icon('close')}</button></div>
 <div class="motion"></div><div class="phases">${labels.map((s,i)=>'<button aria-label="'+s+'">'+(i+1)+'</button>').join('')}</div>
 <div class="explain"><b></b><p></p></div>
 <div class="transport"><button aria-label="Назад">${icon('prev')}</button><button>▶ Показать</button><button aria-label="Далее">${icon('next')}</button></div>`
 document.body.append(dialog)
 const [back,play,next]=dialog.querySelectorAll('.transport button')
 const chips=[...dialog.querySelectorAll('.phases button')]
 let step=0,timer=0,current=0
 function paint(p){current=p;dialog.querySelector('.motion').innerHTML=diagram(id,title,p,step)}
 function caption(){
  dialog.querySelector('.explain b').textContent=labels[step]
  dialog.querySelector('.explain p').textContent=words[step]
  chips.forEach((b,j)=>b.setAttribute('aria-pressed',j===step))
 }
 function stop(){cancelAnimationFrame(timer);timer=0;play.textContent='▶ Показать'}
 function choose(n){stop();step=(n+words.length)%words.length;caption();paint(positions[step])}
 function run(){
  if(timer){stop();play.textContent='▶ Продолжить';return}
  if(step===words.length-1)choose(0)
  play.textContent='Ⅱ Пауза'
  let t0=performance.now()+800,from=current
  const tick=t=>{
   const elapsed=t-t0
   if(elapsed<0){timer=requestAnimationFrame(tick);return}
   if(step===words.length-1){stop();return}
   const part=Math.min(1,elapsed/((matchMedia('(prefers-reduced-motion: reduce)').matches)?1:step===2?1500:840))
   const to=positions[step+1]
   paint(from+(to-from)*(.5-.5*Math.cos(part*Math.PI)))
   if(part===1){
    step++;from=to;caption();paint(to)
    t0=t+(step===2&&[3,4].includes(id)?2000:multi?1800:1100)
   }
   timer=requestAnimationFrame(tick)
  }
  timer=requestAnimationFrame(tick)
 }
 chips.forEach((b,i)=>b.onclick=()=>choose(i))
 play.onclick=run;back.onclick=()=>choose(step-1);next.onclick=()=>choose(step+1)
 dialog.querySelector('.dismiss').onclick=()=>dialog.close()
 dialog.onclose=()=>{stop();dialog.remove()}
 choose(0);dialog.showModal()
}
