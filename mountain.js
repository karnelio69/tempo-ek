function landscape(){
let seed=13
const rand=()=> (seed=seed*16807%2147483647)/2147483647
function pines(x,y,n,s,fill,slope){
let trees=''
for(let i=0;i<n;i++){
let a=i*9,b=rand()*s+s*.4
trees+='<path transform="translate('+(x+a)+' '+(y+slope*a+rand()*12)+')scale('+b/90+')" d="M0 -90L-10 -58L-6 -60L-16 -32L-10 -35L-21 -7L-3 -10V4H3V-10L21 -7L10 -35L16 -32L6 -60L10 -58Z"/>'
}
return '<g fill="'+fill+'">'+trees+'</g>'
}
return `<svg viewBox="0 0 960 360" preserveAspectRatio="xMaxYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#b2b1f4"/><stop offset=".52" stop-color="#ffc0ba"/><stop offset="1" stop-color="#ffe4ca"/></linearGradient>
<linearGradient id="snow" x2="0" y2="1"><stop stop-color="#fff5f1"/><stop offset="1" stop-color="#c5c6fd"/></linearGradient>
<linearGradient id="shade"><stop stop-color="#262043" stop-opacity=".96"/><stop offset=".33" stop-color="#332757" stop-opacity=".86"/><stop offset=".69" stop-color="#443569" stop-opacity="0"/></linearGradient>
<filter id="grain"><feTurbulence baseFrequency=".6" numOctaves="3" stitchTiles="stitch"/></filter>
</defs>
<path fill="url(#sky)" d="M0 0H960V360H0Z"/><circle cx="719" cy="111" r="65" fill="#fff3cd"/>
<path fill="#fff0eb" opacity=".63" d="M462 85l130 -9 63 5 -87 5ZM747 57l92 -9 119 6 -98 5ZM605 118l50 -6 106 5Z"/>
<path fill="#9886cc" d="M0 70L400 114L499 44L534 79L553 70L638 159L675 132L716 153L820 76L844 96L877 83L960 132V360H0Z"/>
<path fill="#ffe5e1" d="M499 44L445 131L504 87L514 103L511 76L548 106L534 79ZM553 70L540 90L554 84L610 140ZM820 76L751 135L794 115L780 146L816 107L827 120L822 94L850 110ZM877 83L846 128L878 105L918 118Z"/>
<path fill="#7465ab" d="M0 80L355 134L441 102L555 193L600 163L693 211L783 166L860 132L960 97V360H0Z"/>
<path fill="#554888" d="M0 150L401 115Q624 240 751 232L960 138V350H0Z"/>
${pines(766,246,24,49,'#564988',-.36)}
<path fill="#3c366a" d="M0 190L400 140L656 270L960 176V360H0Z"/>
${pines(836,237,17,90,'#3c366a',-.4)}
<path fill="url(#snow)" d="M0 216Q640 327 960 189V360H0Z"/>
<path fill="#a2a3e6" d="M960 241Q745 248 473 360H292Q505 288 960 241M960 326Q830 310 618 360H960"/>
<path stroke="#fff4ef" stroke-width="3" fill="none" d="M895 257Q675 294 575 360M914 258Q696 296 603 360"/>
${pines(381,278,17,92,'#37315f',.22)}
${pines(910,313,8,121,'#302b57',-.31)}
<path fill="#302b57" d="M830 360L960 259V360Z"/>
<g transform="translate(704 220) rotate(-7)" stroke-linecap="round" stroke-linejoin="round">
<ellipse cx="0" cy="81" rx="91" ry="5" fill="#8275bc" opacity=".52"/>
<path d="M-83 73L76 85Q84 86 87 81M-91 70L60 79" fill="none" stroke="#262140" stroke-width="3"/>
<path d="M-18 7L-38 48L-71 65M-17 8L16 32L4 73" fill="none" stroke="#241e44" stroke-width="13"/>
<path d="M-71 65l11 6M4 73l11 2" stroke="#fd795c" stroke-width="8"/>
<path d="M12 -43L40 -11L65 -25" stroke="#c14156" fill="none" stroke-width="12"/>
<path d="M65 -25L40 81M-34 -11L-96 67" stroke="#31224f" stroke-width="2"/>
<path d="M-32 9Q-25 -19 2 -49L20 -43L7 -17L-8 17Z" fill="#ff644c"/>
<path d="M0 -40L-24 -35L-34 -11" stroke="#ff9774" stroke-width="13" fill="none"/>
<path d="M-34 -11l-2 4M65 -25l3 -2" stroke="#362141" stroke-width="9"/>
<circle cx="19" cy="-57" r="13" fill="#ffae8b"/>
<path d="M6 -53Q1 -76 24 -71Q31 -69 33 -59L16 -58L14 -48Z" fill="#282047"/>
<path d="M10 -62Q-4 -80 -24 -60Q-7 -61 3 -54Z" fill="#302044"/>
<path d="M20 -58L33 -57" stroke="#442e65" stroke-width="6"/><path d="M19 -62L33 -61" stroke="#ff764d" stroke-width="3"/>
</g>
<path fill="url(#shade)" d="M0 0H960V360H0Z"/><path filter="url(#grain)" opacity=".08" d="M0 0H960V360H0Z"/>
</svg>`}
