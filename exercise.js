// Each pose uses shoulder, hip, knee, ankle, elbow, wrist and head coordinates.
function diagram(id,title,progress,phase){
 const ink='#163653',steel='#7390a6',hot='#ed5424',skin='#e9a07c'
 const line=(d,c=steel,w=3)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'"/>'
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 const poses=[
 [[56,35,43,61,70,64,66,92,71,48,62,35,61,23],[66,29,65,56,66,74,66,92,80,42,72,29,66,16]],
 [[59,32,48,60,73,63,79,92,77,37,95,41,62,20],[59,32,48,60,73,63,79,92,45,48,70,44,62,20]],
 [[43,32,44,62,70,62,73,92,39,50,55,40,43,19],[43,32,44,62,70,62,73,92,62,36,81,40,43,19]],
 [[28,87,62,87,83,65,95,92,45,92,63,93,14,87],[28,87,56,72,85,58,95,92,45,92,63,93,14,87]],
 [[52,30,52,57,52,75,52,92,45,47,61,35,52,17],[52,30,52,57,52,75,52,92,70,33,88,35,52,17]],
 [[49,32,44,57,42,75,40,92,67,34,85,36,51,19],[49,32,44,57,42,75,40,92,67,34,85,36,51,19]],
 [[25,36,35,63,61,48,91,54,24,54,41,61,21,23],[25,36,35,63,65,54,96,54,24,54,41,61,21,23]],
 [[49,38,49,63,74,64,75,92,61,23,64,6,49,26],[49,38,49,63,74,64,75,92,40,54,64,43,49,26]],
 [[34,31,37,59,65,60,93,60,31,49,45,61,34,18],[34,31,37,59,65,60,64,88,31,49,45,61,34,18]],
 [[60,30,44,54,31,73,19,92,76,38,92,49,68,19],[81,44,57,61,38,76,19,92,77,63,92,49,91,36]],
 [[52,30,52,57,49,75,47,92,69,37,85,36,52,17],[52,30,52,57,49,75,47,92,69,37,85,36,52,17]],
 [[24,87,54,87,54,60,80,60,31,72,44,61,11,87],[24,87,54,87,54,60,80,60,31,72,44,61,11,87]]
 ]
 const labels=[['Коснитесь скамьи','Встаньте'],['Руки вытянуты','Тяга к поясу'],['Ручки у груди','Жим вперёд'],['Таз на полу','Пауза 2 с'],['Блок сбоку','Пауза 2 с'],['Упор ладонями','Три точки'],['Колени согнуты','Жим платформы'],['Руки вверх','Тяга к груди'],['Ноги выпрямлены','Сгибание'],['Прямые руки','Грудь к опоре'],['Опора рукой','Три касания'],['Удерживайте мяч','Скольжение пяткой']]
 function frame(a,i,detail=false){
  if(!detail&&[4,5,10].includes(id)){
   const stage=i?(id===4?1:3):0
   const svg=closeUp(id,poses[id],stage,stage,frame).replace('<svg ','<svg x="'+(i*134)+'" width="118" height="103" ')
   return svg+'<text x="'+(59+i*134)+'" y="115" text-anchor="middle" fill="'+ink+'" font-size="8" font-weight="700">'+labels[id][i]+'</text>'
  }
  const [s,y,h,v,k,u,f,b,e,r,w,t,x,z]=a
  const seat=line('M30 66H68M46 67V97M30 97H65')+line('M30 66H65',ink,5)
  const pad=(d)=>line(d,ink,6)
  let equipment=[
   line('M18 97V67H51V97')+pad('M15 66H54'),
   seat+line('M104 97V40L'+w+' '+t)+pad('M62 39L68 52'),
   seat+pad('M36 28V62')+line('M26 96V13H54L'+w+' '+t),
   pad('M6 96H110'),
   line('M12 96V18M8 96H21')+line('M12 35L'+w+' '+t,hot,1.8)+dot(12,35,4,ink),
   line('M87 8V98',steel,5)+line('M92 8V98','#c7d9e6',2),
   line('M15 74H110M25 74V97M103 74V97')+pad('M17 36L29 68H53')+pad('M'+(f+5)+' 36v32'),
   seat+line('M99 97V3H62L'+w+' '+t,steel,2)+pad('M'+(w-4)+' '+t+'h13')+pad('M61 57H74'),
   seat+pad('M27 32V64')+line('M65 60L'+f+' '+b)+dot(65,60,6,steel),
   line('M92 49V97M80 97H104',steel,5)+dot(92,49,5,ink),
   line('M86 14V97M76 97H96',steel,5),
   pad('M4 96H112')
  ][id]
  let far=''
  if(id===11&&detail)far=line('M54 87L'+(75+5*i)+' '+(69+13*i)+'L'+(88+18*i)+' 92','#7999b8',7)+line('M25 90H54',skin,4)+dot(50,62,6,'#ff8147')
  else if(id===11)far=line(i?'M54 87L80 82L106 92':'M54 87L75 69L88 92','#7999b8',7)+line('M25 90H54',skin,4)+dot(50,62,6,'#ff8147')
  const body=line('M'+s+' '+y+'L'+x+' '+z,skin,5)+dot(x-6,z,4,ink)+dot(x,z,7,skin)+line('M'+(x-5)+' '+(z-1)+'q1 -8 10 -4',ink,5)
   +line('M'+h+' '+v+'L'+k+' '+u+'L'+f+' '+b,ink,8)
   +line('M'+f+' '+b+(id===6||id===8&&!i?'l1 -8':id===8?'l'+(8*Math.sin(i*Math.PI/2))+' '+(-8*Math.cos(i*Math.PI/2)):'l8 1'),hot,5)
   +line('M'+h+' '+v+'L'+s+' '+y,hot,12)
   +line('M'+s+' '+y+'L'+e+' '+r+'L'+w+' '+t,skin,5.5)+dot(w,t,3.3,ink)
  let front=''
  if(id===8)front=dot(65+.8*(f-65),60+.8*(b-60),5,steel)+dot(65,60,2.5,'white')
  if(detail)return line('M4 97H114','#c1d3df',2)+equipment+far+body+front
  return '<g transform="translate('+(i*134)+' 3)">'+line('M4 97H114','#c1d3df',2)+equipment+far+body+front+'<text x="59" y="112" text-anchor="middle" fill="'+ink+'" font-size="8" font-weight="700">'+labels[id][i]+'</text></g>'
 }
 if(progress!=null)return closeUp(id,poses[id],progress,phase,frame)
 return '<svg class="demo" viewBox="0 0 252 122" role="img" aria-label="'+title+'. '+labels[id].join('. ')+'" fill="none" stroke-linejoin="round" stroke-linecap="round">'+poses[id].map(frame).join('')+line('M119 52h14m-5 -5 5 5 -5 5',hot,2)+'</svg>'
}
