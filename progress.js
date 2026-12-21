'use strict'
// Keys stay stable across edits to the instructions.
const loadedMoves={'А2':'row','А3':'chest','А4':'bridge','А6':'abs','Б1':'legs','Б2':'pull','Б3':'curl','Б5':'rope'}
const liftId=m=>loadedMoves[m.name.split('.')[0]]
const liftKey=(d,id,i)=>d+'_'+id+'_'+i
const readSets=(d,id)=>[1,2,3].map(i=>liftStore.get(liftKey(d,id,i)))
const validLoad=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=999.99
const num=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})
const diffKg=n=>(n>0?'+':'')+num(n)+' кг'
const sessionDates=()=>dates.filter(d=>day(d).moves)
function series(id){
 return sessionDates().filter(d=>day(d).moves.some(m=>liftId(m)===id)).map(d=>{
  const sets=readSets(d,id),values=sets.filter(validLoad)
  return {d,label:short(d),sets,value:values.length?Math.max(...values):null}
 })
}
function loadFields(d,m){
 const id=liftId(m)
 if(!id||view!==1)return ''
 const last=series(id).filter(v=>v.d<d&&v.value!=null).at(-1)
 const stored=readSets(d,id)
 return `<fieldset class="loads"><legend>Рабочий вес · кг</legend>
 <div class="loadrow">${stored.map((v,i)=>`<label>${i+1} подход<input inputmode="decimal" autocomplete="off" type="text" maxlength="6" data-lift="${liftKey(d,id,i+1)}" placeholder="—" value="${v==null?'':num(v)}" ${liftStore.editable?'':'readonly'}></label>`).join('')}</div>
 ${last?'<small>Прошлый раз · '+last.label+' · '+last.sets.map(v=>v==null?'—':num(v)).join(' / ')+' кг</small>':''}
 <small class="saved" role="status"></small></fieldset>`
}
document.addEventListener('input',e=>{
 const el=e.target
 if(!el.dataset.lift||!liftStore.editable)return
 const s=el.value.trim().replace(',','.'),msg=el.closest('fieldset').querySelector('.saved')
 const val=s===''?null:Number(s)
 const ok=val===null||(/^\d{1,3}(?:\.\d{0,2})?$/.test(s)&&validLoad(val))
 el.setAttribute('aria-invalid',!ok)
 if(!ok){msg.textContent='Не сохранено. Введите вес от 0 до 999,99 кг.';return}
 liftStore.set(el.dataset.lift,val,msg)
})
function plot(rows,unit='кг'){
 const points=rows.map((v,i)=>({...v,i})).filter(v=>validLoad(v.value))
 if(!points.length)return '<div class="blankplot">Здесь появится график после первой записи веса.</div>'
 const values=points.map(v=>v.value),low=Math.min(...values),high=Math.max(...values)
 const X=i=>rows.length===1?160:34+252*i/(rows.length-1)
 const Y=v=>high===low?59:88-56*(v-low)/(high-low)
 const line=points.map(v=>X(v.i)+','+Y(v.value)).join(' ')
 return `<svg class="trend" viewBox="0 0 320 130" role="img" aria-label="${points.map(v=>v.label+' '+num(v.value)+' '+unit).join(', ')}">
 ${[32,60,88].map(y=>'<path d="M15 '+y+'h290" stroke="#dbe5ed" stroke-dasharray="3 4"/>').join('')}
 ${rows.map((v,i)=>`<text x="${X(i)}" y="119">${v.label.replace('.','')}</text>`).join('')}
 <polyline points="${line}" fill="none" stroke="#f15b29" stroke-width="3" stroke-linejoin="round"/>
 ${points.map(v=>`<circle cx="${X(v.i)}" cy="${Y(v.value)}" r="4" fill="white" stroke="#f15b29" stroke-width="3"/><text class="point" x="${X(v.i)}" y="${Y(v.value)-11}">${num(v.value)}</text>`).join('')}</svg>`
}
function liftCard(m){
 const id=liftId(m),rows=series(id),logged=rows.filter(v=>v.value!=null)
 const last=logged.at(-1),delta=logged.length>1?last.value-logged[0].value:null
 return `<section class="card pad liftchart"><h3>${esc(m.name)}</h3>
 <div class="liftmeta"><span>Последний вес <b>${last?kg(last.value):'—'}</b></span><span>С первой записи <b>${delta===null?'—':diffKg(delta)}</b></span></div>
 ${plot(rows)}
 <details><summary>Вес по подходам</summary><table><thead><tr><th>Дата</th><th>1-й</th><th>2-й</th><th>3-й</th></tr></thead><tbody>${rows.map(v=>`<tr><td>${short(v.d)}</td>${v.sets.map(n=>'<td>'+(n==null?'—':num(n))+'</td>').join('')}</tr>`).join('')}</tbody></table></details></section>`
}
let progressGroup=0
function progressPage(){
 const body=dates.filter(d=>day(d).kg!=null).map(d=>({d,label:short(d),value:day(d).kg}))
 const base=profile.base,now=body.at(-1)?.value??base,goal=profile.goal
 const percent=Math.min(100,Math.max(0,Math.round(100*(base-now)/(base-goal))))
 const gym=sessionDates()
 const marked=gym.filter(d=>day(d).moves.some(m=>liftId(m)&&readSets(d,liftId(m)).some(validLoad)))
 const group=progressGroup?'Зал Б':'Зал А'
 const moves=day(gym.find(d=>day(d).name===group)).moves.filter(liftId)
 return `<div class="progresspage"><h2>Мой прогресс</h2>
 <section class="card weightpanel"><div class="bodygoal"><h3>Вес тела</h3><strong>${kg(now)}</strong>
 <div>${body.length?'Замер · '+body.at(-1).label:'Исходный вес'}</div>
 <div class="meter"><div style="width:${percent}%"></div></div><div class="row"><span>Старт · ${kg(base)}</span><span>Цель · ${kg(goal)}</span></div></div>
 <div class="pad"><div class="liftmeta"><span>Изменение <b>${diffKg(now-base)}</b></span><span>До цели <b>${kg(Math.max(0,Math.round((now-goal)*100)/100))}</b></span></div>
 ${body.length?plot([{label:'Старт',value:base},...body]):'<p class="hint">После первого взвешивания здесь появится график. Результаты по вторникам вносит тренер.</p>'}</div></section>
 <section class="card pad"><h2>Рабочие веса</h2><p class="hint">Тренировок с записями · ${marked.length} из ${gym.length}. На графиках — самый большой вес из записанных подходов за каждую тренировку.</p>
 ${liftStore.notice()}<div class="dates">${['Зал А','Зал Б'].map((t,i)=>btn('group:'+i,t,progressGroup===i?'picked':'')).join('')}${btn('view:1',liftStore.editable?'Записать вес':'К тренировкам','toStrength')}</div></section>
 <div class="liftgrid">${moves.map(liftCard).join('')}</div></div>`
}
const liftStore=(()=>{
 const prefix='tempo-ek:sets:v1:'
 const cache=new Map()
 let temporary=false
 function notice(){
  return '<div class="localstate">'+icon('lock')+'<span>'+(temporary?'Хранилище недоступно. Записи останутся только до закрытия страницы.':'Веса сохраняются только в этом браузере. Передача тренеру пока не подключена.')+'</span></div>'
 }
 function get(key){
  if(cache.has(key))return cache.get(key)
  try{
   const raw=localStorage.getItem(prefix+key)
   if(raw!==null&&raw!==''&&validLoad(Number(raw)))return Number(raw)
  }catch{temporary=true}
  return null
 }
 function set(key,value,msg){
  cache.set(key,value)
  try{
   if(value===null)localStorage.removeItem(prefix+key)
   else localStorage.setItem(prefix+key,String(value))
   msg.classList.remove('warn')
   msg.textContent=value===null?'Запись удалена':'Сохранено в этом браузере'
  }catch{
   temporary=true
   msg.classList.add('warn')
   msg.textContent='Не удалось сохранить на устройстве. Запись доступна до перезагрузки.'
  }
 }
 return {editable:true,get,set,notice}
})()
