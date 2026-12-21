// Each pose uses shoulder, hip, knee, ankle, elbow, wrist and head coordinates.
function diagram(id,title,progress,phase){
 const ink='#163653',steel='#7390a6',hot='#ed5424',skin='#e9a07c'
 const line=(d,c=steel,w=3)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'"/>'
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 const poses=[
 [[56,35,43,61,70,64,66,92,71,48,62,35,61,23],[66,29,65,56,66,74,66,92,80,42,72,29,66,16]],
 null,
 [[43,32,44,62,70,62,73,92,39,50,55,40,43,19],[43,32,44,62,70,62,73,92,62,36,81,40,43,19]],
 null,
 null,
 null,
 [[25,36,35,63,61,48,91,54,24,54,41,61,21,23],[25,36,35,63,65,54,96,54,24,54,41,61,21,23]],
 [[49,38,49,63,74,64,75,92,61,23,64,6,49,26],[49,38,49,63,74,64,75,92,40,54,64,43,49,26]],
 [[34,31,37,59,65,60,93,60,31,49,45,61,34,18],[34,31,37,59,65,60,64,88,31,49,45,61,34,18]],
 null,
 null,
 null,
 ]
 const labels=[['Коснитесь скамьи','Встаньте'],['Руки вытянуты','Тяга к поясу'],['Ручки у груди','Жим вперёд'],['Лопатки на скамье','Пауза 2 с'],['На четвереньках','Рука и нога · 2 с'],['Сядьте прямо','Скручивание'],['Колени согнуты','Жим платформы'],['Руки вверх','Тяга к груди'],['Ноги выпрямлены','Сгибание'],['Упор на колени','Грудь к полу'],['Локти у корпуса','Разогните руки'],['В одну сторону','В другую сторону']]
 function frame(a,i,detail=false){

  const [s,y,h,v,k,u,f,b,e,r,w,t,x,z]=a
  const seat=line('M30 66H68M46 67V97M30 97H65')+line('M30 66H65',ink,5)
  const pad=(d)=>line(d,ink,6)
  let equipment=[
   line('M18 97V67H51V97')+pad('M15 66H54'),
   null,
   seat+pad('M36 28V62')+line('M26 96V13H54L'+w+' '+t),
   null,
   null,
   null,
   line('M15 74H110M25 74V97M103 74V97')+pad('M17 36L29 68H53')+pad('M'+(f+5)+' 36v32'),
   seat+line('M99 97V3H62L'+w+' '+t,steel,2)+pad('M'+(w-4)+' '+t+'h13')+pad('M61 57H74'),
   seat+pad('M27 32V64')+line('M65 60L'+f+' '+b)+dot(65,60,6,steel),
   null,
   null,
   null,
  ][id]
  let far=''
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
 if(!poses[id]){
  const svg=(p,x=0,size='')=>`<svg x="${x}" ${size} viewBox="0 -2 120 104" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${movement(id,p)}</svg>`
  if(progress!=null)return svg(progress)
  const pair=labels[id].map((label,i)=>svg(i?1:id===11?-1:0,134*i,'width="118" height="103"')+`<text x="${59+134*i}" y="115" text-anchor="middle" fill="${ink}" font-size="8" font-weight="700">${label}</text>`).join('')
  return `<svg class="demo" viewBox="0 0 252 122" role="img" aria-label="${title}. ${labels[id].join('. ')}" fill="none">${pair}${line('M119 52h14m-5 -5 5 5 -5 5',hot,2)}</svg>`
 }
 if(progress!=null)return closeUp(id,poses[id],progress,phase,frame)
 return '<svg class="demo" viewBox="0 0 252 122" role="img" aria-label="'+title+'. '+labels[id].join('. ')+'" fill="none" stroke-linejoin="round" stroke-linecap="round">'+poses[id].map((pose,i)=>frame(pose,i)).join('')+line('M119 52h14m-5 -5 5 5 -5 5',hot,2)+'</svg>'
}
// Side views use a 120 × 104 coordinate grid. The floor twist is viewed from above.
function movement(id,p){
 const ink='#163653',skin='#edaa81',hot='#ed5424',steel='#7796ad',blue='#087eab'
 const path=(d,c=ink,w=3)=>`<path d="${d}" stroke="${c}" stroke-width="${w}"/>`
 const dot=(x,y,r,c=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const line=(points,c,w)=>path('M'+points.map(a=>a.join(' ')).join('L'),c,w)
 const head=(x,y,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a})">`+dot(-6,0,4)+dot(0,0,7,skin)+path('M-5 -1Q-5 -9 5 -5',ink,5)+'</g>'
 const arrow=(x,y,a,l)=>`<g transform="translate(${x} ${y}) rotate(${a})">`+path('M0 0H'+l+'m-4 -4 4 4 -4 4',blue,2)+'</g>'
 const body=(s,h,k,f,e,w,x,y,angle=0)=>line([h,k,f],ink,8)+line([s,[x,y]],skin,5)+line([s,h],hot,12)+head(x,y,angle)+line([s,e,w],skin,5)+dot(...w,3)
 const floor=path('M5 97H115','#bed2df',2)
 if(id===4){
  const angle=p*Math.PI/2
  const knee=[52-23*Math.sin(angle),51+23*Math.cos(angle)]
  const foot=[knee[0]-21,knee[1]]
  const wrist=[79+28*Math.sin(angle),51+24*Math.cos(angle)]
  return path('M7 80H114',steel,3)
   +path('M52 51L55 74H34',steel,7)+path('M34 74h-6',hot,4)
   +path('M79 51L75 76h6','#bd7555',5)
   +line([[52,51],knee,foot],ink,7)+line([foot,[foot[0]-4,foot[1]+1]],hot,4)
   +path('M79 51L90 43',skin,5)+head(91,42,70)
   +path('M52 51H79',hot,11)+line([[79,51],wrist],skin,5)+line([wrist,[wrist[0]+5,wrist[1]]],ink,4)
   +arrow(44,34,180,22)+arrow(74,24,0,22)
 }
 if(id===1){
  const w=73-28*p,dx=w-37,dy=12,d=Math.hypot(dx,dy),b=Math.sqrt(19*19-d*d/4)
  return floor+path('M13 68H60M26 68V96M54 68V96M96 96H110V22',steel,4)+path('M22 65H51M99 75L92 91',ink,6)
   +line([[110,44],[w,44]],steel,2)+dot(110,44,4)+body([37,32],[37,59],[66,55],[89,84],[37+dx/2-dy*b/d,38+dx*b/d],[w,44],37,19)
   +path('M89 84l4 -8',hot,5)+path('M'+w+' 39v10',ink,4)+arrow(80,29,180,25)
 }
 if(id===3){
  const a=.68*(1-p),x=29+32*Math.cos(a),y=58+32*Math.sin(a)
  const dx=91-x,dy=92-y,d=Math.hypot(dx,dy),u=(d*d+30*30-34*34)/(2*d),v=Math.sqrt(900-u*u)
  const knee=[x+(u*dx+v*dy)/d,y+(u*dy-v*dx)/d]
  return floor+path('M10 96V68H31V96M6 96H35',steel,4)+path('M5 66H34',ink,7)
   +body([29,58],[x,y],knee,[91,92],[42,y-13],[x,y-8],17,55-11*(1-p),-45)
   +path('M91 92h9',hot,5)+path('M'+(x-10)+' '+(y-5)+'h20',steel,3)
   +path('M'+(x-9)+' '+(y-9)+'h18m-18 -4v8m18 -8v8',ink,5)+dot(x,y-9,3,skin)+arrow(79,45,-90,20)
 }
 if(id===5){
  const x=40+15*p,y=30+12*p
  return floor+path('M22 96V19H32M17 96H82M40 68V96M78 95V90H87',steel,4)+path('M28 66H59M32 36V61',ink,6)
   +line([[22,55],[x+10,y+6]],steel,4)+dot(22,55,5)
   +body([x,y],[41,59],[70,62],[76,86],[x+15,y+9],[x+12,y-2],x+3+5*p,y-13+2*p,35*p)
   +path('M76 86h8',hot,5)+line([[x+10,y+6],[x+12,y-2]],ink,6)+arrow(82,21,65,21)
 }
 if(id===9){
  const a=.68-.49*p,x=33+56*Math.cos(a),y=91-56*Math.sin(a)
  const dx=77-x,dy=92-y,d=Math.hypot(dx,dy),b=Math.sqrt(Math.max(0,18.3**2-d*d/4))
  return floor+path('M6 97H106',steel,4)
   +body([x,y],[(x+33)/2,(y+91)/2],[33,91],[9,91],[x+dx/2-dy*b/d,y+dy/2+dx*b/d],[77,92],x+12*Math.cos(a),y-12*Math.sin(a),80-40*(1-p))
   +path('M9 91l-4 -5M77 92h8',hot,5)+arrow(110,40,90,20)
 }
 if(id===10){
  const a=p*1.36,x=48+18*Math.cos(a),y=45+18*Math.sin(a)
  return floor+path('M105 96V9H78M95 96H113',steel,4)+dot(78,9,5)+line([[78,9],[x+4,y-10]],steel,1.8)
   +line([[x+4,y-10],[x+6+4*p,y]],ink,3)+dot(x+6+4*p,y,3)
   +body([48,27],[42,55],[47,73],[41,92],[48,45],[x,y],51,14,10)
   +path('M41 92h9',hot,5)+line([[x+4,y-10],[x,y]],ink,3)+dot(x,y,3.3)+arrow(85,39,103,23)
 }
 if(id===11){
  const q=Math.abs(p),x=60+11*p,y=32+8*q
  return path('M28 6H92V96H28Z','#cedfeb',2)
   +path('M55 60L46 74L45 89M65 60L74 74L75 89',ink,9)+path('M45 87v4M75 87v4',hot,6)
   +line([[60,59],[x,y]],hot,19)
   +`<g transform="translate(${x} ${y}) rotate(${-23*p})">`+path('M-14 0H14',hot,11)+dot(0,-14,9)+dot(0,-13,7,skin)
   +path('M-14 0L-8 12L9 0','#bd7252',5)+path('M14 0L8 12L-9 0',skin,5)+'</g>'
   +arrow(21,35,65,21)+arrow(99,35,115,21)
 }
}
