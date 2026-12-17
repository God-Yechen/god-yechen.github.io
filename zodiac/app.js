(()=>{
'use strict'
const root=document.getElementById('zodiac-atlas')
const el=id=>root.querySelector('#za-'+id)

const qi='春分 谷雨 小满 夏至 大暑 处暑 秋分 霜降 小雪 冬至 大寒 雨水'.split(' ')
const signs=[
 ["白羊","Aries","火星","23,62 48,44 64,43 73,53 70,60","M8 13C1 5 12 1 16 26C20 1 31 5 24 13M16 26V28"],
 ["金牛","Taurus","金星","17,29 44,52 52,64 61,48 83,31|44,52 61,48 69,66 80,70","M4 5Q16 22 28 5 M24 20A8 8 0 1 1 8 20A8 8 0 1 1 24 20"],
 ["双子","Gemini","水星","27,24 37,42 46,54 54,74 66,79|51,19 57,34 66,46 77,64|37,42 57,34|46,54 36,72|66,46 61,67","M6 5Q16 9 26 5M6 27Q16 23 26 27M11 7V25M21 7V25"],
 ["巨蟹","Cancer","月亮","48,20 53,42 49,54 23,73|49,54 72,72","M5 13Q10 2 26 9M5 13a4 4 0 1 0 8 0a4 4 0 1 0-8 0M27 19Q22 30 6 23M27 19a4 4 0 1 0-8 0a4 4 0 1 0 8 0"],
 ["狮子","Leo","太阳","17,67 36,47 57,46 68,60 17,67|36,47 39,62 68,60|57,46 52,33 60,21 74,25 80,37","M13 20a5 5 0 1 1-10 0a5 5 0 1 1 10 0C12 15 6 5 16 4C29 3 18 20 20 25Q23 30 28 23"],
 ["处女","Virgo","水星","19,30 32,45 50,43 61,56 78,66|32,45 25,63 40,74|50,43 52,29 66,21|61,56 52,73","M4 7Q8 3 8 11V23M8 11Q15 0 15 11V23M15 11Q22 0 22 11V21Q22 26 28 27M21 14Q28 6 28 15Q28 22 18 28"],
 ["天秤","Libra","金星","24,48 48,23 74,46 44,59 24,48|74,46 68,68 73,78|44,59 35,74","M4 25H28M4 19H12C1 4 31 4 20 19H28"],
 ["天蝎","Scorpio","火星","18,60 21,69 32,76 47,74 53,65 53,52 61,39 71,33 75,20|71,33 80,38|71,33 75,48|18,60 26,55","M3 7Q7 3 7 11V23M7 11Q14 0 14 11V23M14 11Q21 0 21 11V21Q21 27 29 24M25 21L29 24L27 29"],
 ["射手","Sagittarius","木星","19,47 39,40 52,25 63,42 75,39 81,57 67,60 63,42 39,40 36,63 67,60|19,47 36,63","M5 27L26 6M14 6H26V18M6 15L17 26"],
 ["摩羯","Capricorn","土星","17,34 29,41 55,46 79,33 67,61 51,73 32,56 17,34","M3 9Q7 3 10 15L12 23Q16 2 19 6Q21 8 19 19Q17 28 10 28M19 19C28 5 33 27 23 24Q20 23 19 19"],
 ["水瓶","Aquarius","土星","17,40 31,48 44,34 57,39 65,30 74,35|57,39 53,50 61,64 59,77|53,50 41,61 34,73","M3 14L9 9L13 14L19 9L23 14L29 9M3 24L9 19L13 24L19 19L23 24L29 19"],
 ["双鱼","Pisces","木星","20,35 25,22 35,28 32,39 20,35 28,52 39,76 56,63 68,53 78,56 82,45 73,42 68,53","M6 4Q18 16 6 28M26 4Q14 16 26 28M4 16H28"]
]
const name=i=>signs[i][0]+'座'
const portraitOf=i=>zodiacPortraits[signs[i][0]]
const groups=['十二星座','四元素','三模式','守护星','对宫轴']
const elements=[
 ['火象','热情与行动','常用火焰比喻主动表达的冲动。白羊点起火苗，狮子守住光亮，射手把火把带去远方。'],
 ['土象','触感与落实','土象关心一件事怎样落到实处。金牛感受材料好不好用，处女检查工序，摩羯安排进度。'],
 ['风象','观念与交流','风象借空气的流动来讲信息的往来。双子带来新消息，天秤让各方互相倾听，水瓶思考一群人怎样交流。'],
 ['水象','情绪与共鸣','水象常用来谈感受。巨蟹关心谁需要照料，天蝎追问感受从何而来，双鱼试着让它被听见。']
]
const modes=[
 ['基本宫','发起','也叫开创宫。对应北半球四季的开端，常借来描述发起变化的方式。比如发起一场聚会，先有人提议，也要有人去联络朋友。'],
 ['固定宫','维持','对应北半球每个季节的中段。把刚开始的事情延续下去，像是读书会办过第一期后，仍有人每个月都来开门。'],
 ['变动宫','调整','对应北半球季节交替前的一段。计划遇到变化，这种模式关注怎样修改原来的办法，让事情接得下去。']
]
const rulers=[
 ['太阳','表达与创造','常借发光的意象讲一个人愿意展示什么，以及怎样在创作中留下自己的风格。'],
 ['月亮','记忆与归属','月亮的盈亏让人联想到周期和日常习惯，常用来谈熟悉感、照顾与归属。'],
 ['水星','理解与传递','同为水星守护，双子常被用来讲消息的流通，处女则强调核对与整理。'],
 ['金星','喜好与协调','金牛关注食物、材料带来的感受，天秤关注比例、关系与共识。两者都与“我觉得什么好”有关。'],
 ['火星','行动与决断','白羊常被用来讲率先行动，天蝎强调把力量集中到同一件事上。现代占星也常把天蝎与冥王星联系起来。'],
 ['木星','探索与信念','射手借远行拓展见闻，双鱼借想象理解别人的处境。现代占星也常把双鱼与海王星联系起来。'],
 ['土星','界限与规则','摩羯关注怎样在限制下完成目标，水瓶会问规则是否适合所有人。现代占星也常把水瓶与天王星联系起来。']
]
const axes=[
 ['我与我们','白羊先说出自己的选择，天秤再把他人的偏好摆到桌上。一起出门时，既可以提议去海边，也可以问问谁晕车。'],
 ['拥有与共享','金牛关心手里有什么，天蝎关心彼此愿意交付什么。合用一间工作室前，先聊清哪些东西能共用。'],
 ['细节与全貌','双子收集线索，射手追问这些线索指向哪里。写游记时，沿途的对话和旅程的主题缺一不可。'],
 ['家与责任','巨蟹关心谁需要照料，摩羯关心事情由谁负责。照顾一只小猫，既要温柔陪伴，也要排好值日表。'],
 ['个人与群体','狮子希望每份贡献都被看见，水瓶关心每个人有没有参与的机会。一场演出既有独唱，也要有合唱。'],
 ['分辨与包容','处女想把事情理清，双鱼愿意先接住感受。朋友失落时，可以先陪他坐一会儿，再一起理清发生了什么。']
]
const element=i=>elements[i%4][0],mode=i=>modes[i%3][0],axis=i=>name(i%6)+' · '+name(i%6+6)
const related=test=>signs.flatMap((s,i)=>test(i)?[i]:[])
const entries=[
 ...signs.map((s,i)=>[0,name(i),s[1]+' · '+element(i)+' · '+mode(i),portraitOf(i).overview[1],[i],s[2]+' '+portraitOf(i).overview[0]+' '+qi[i]+(i===9?' 魔羯':'')]),
 ...[elements,modes,rulers].flatMap((list,g)=>list.map(([key,brief,body],k)=>[g+1,key,brief,body,related(i=>[element(i),mode(i),signs[i][2]][g]===key),g===1&&k===0?'开创宫':''])),
 ...axes.map(([brief,body],i)=>[4,axis(i),brief,body,[i,i+6],'对宫'])
]
const entryId=key=>entries.findIndex(e=>e[1]===key)
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const icon=d=>'<svg class="za-ico" aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
const book=icon('M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14')
el('calendar').innerHTML=icon('M4 5H20V21H4ZM8 3v4m8-4v4M4 10h16M8 14h1m5 0h1M8 17h1')
el('shield').innerHTML=icon('M12 2 4 5v6q0 6 8 11 8-5 8-11V5Z M9 12l2 2 4-5')
const glyph=i=>'<svg class="za-glyph za-el'+(i%4)+'" aria-hidden="true" viewBox="0 0 32 32"><path d="'+signs[i][4]+'"/></svg>'
let seed=212
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
function spark(x,y,r,c='#ffe9b3'){
 return '<g transform="translate('+x+' '+y+') scale('+r+')" fill="'+c+'"><path d="M0 -1Q.06 -.06 .83 0Q.06 .06 0 1Q-.06 .06 -.83 0Q-.06 -.06 0 -1"/><circle r=".24"/></g>'
}
function landscape(){
 let html=`<defs>
 <linearGradient id="za-haze" x2="0.15" y2="1"><stop stop-color="#101f40"/><stop offset=".56" stop-color="#314779"/><stop offset=".83" stop-color="#797fa5"/><stop offset="1" stop-color="#ebbc9c"/></linearGradient>
 <linearGradient id="za-veil"><stop stop-color="#101f3c"/><stop offset=".33" stop-color="#182e53" stop-opacity=".88"/><stop offset=".68" stop-color="#1b2d50" stop-opacity="0"/></linearGradient>
 <radialGradient id="za-halo"><stop stop-color="#ffda95" stop-opacity=".5"/><stop offset="1" stop-color="#ffeab7" stop-opacity="0"/></radialGradient>
 <filter id="za-grain"><feTurbulence type="fractalNoise" baseFrequency=".58" numOctaves="3" stitchTiles="stitch"/></filter>
 <clipPath id="za-moon"><circle cx="772" cy="74" r="39"/></clipPath>
 </defs><path fill="url(#za-haze)" d="M0 0H1024V158H0Z"/>
 <circle cx="772" cy="74" r="115" fill="url(#za-halo)"/>
 <g fill="none" stroke="#efcf94" stroke-width=".65" opacity=".63">
 <circle cx="772" cy="74" r="46"/><circle cx="772" cy="74" r="76"/><circle cx="772" cy="74" r="79"/>
 <ellipse cx="772" cy="74" rx="230" ry="51" transform="rotate(-17 772 74)"/>
 <path d="M442 152Q663 -84 1004 40M559 130Q763 179 975 -12M772 0V158"/></g>`
 html+=many(490,()=>'<circle cx="'+(300+724*rand())+'" cy="'+(rand()*144)+'" r="'+(.23+rand()**4*1.01)+'" fill="#ffffef" opacity="'+(.22+rand()*.78)+'"/>')
 html+=many(18,()=>spark(395+rand()*620,rand()*112,2+rand()*3.8))
 html+='<g fill="none" stroke="#f4dda4" stroke-width=".8" opacity=".75"><path d="M447 90L486 48 533 57 582 25 626 63 533 57 551 91M891 35L915 67 944 44 983 61"/></g>'
 html+=[[447,90],[486,48],[533,57],[582,25],[626,63],[551,91],[891,35],[915,67],[944,44],[983,61],[696,54],[838,91]].map(([x,y],i)=>spark(x,y,i%3===0?7:4.5)).join('')
 html+='<circle cx="772" cy="74" r="39" fill="#ffe6b0"/><g clip-path="url(#za-moon)" fill="#e6a769" opacity=".5">'+many(80,()=>'<ellipse cx="'+(730+rand()*85)+'" cy="'+(61+rand()*54)+'" rx="'+(4+rand()*15)+'" ry="'+(rand()*.7)+'"/>')+'</g>'
 html+=many(52,()=>'<ellipse cx="'+(475+rand()*550)+'" cy="'+(84+rand()*48)+'" rx="'+(3+rand()*42)+'" ry="'+(rand()*.7)+'" fill="#ffdfb5" opacity=".46"/>')
 const terrain=[
 [128,105,112,85,102,76,110,92,113,85,97,68,90,74,104,119,95,112,85,106,75,72],
 [130,143,104,138,111,107,126,91,112,124,92,110,116,88,117,139,121,103,122,82,108,88],
 [138,128,109,120,143,115,130,119,96,134,126,113,135,130,105,138,151,127,100,116,98,93],
 [138,125,132,137,149,136,149,129,138,113,141,153,141,120,133,158,154,140,126,126,111,122]]
 terrain.forEach((heights,i)=>{
   let d='M0 159'
   for(let x=0;x<=1024;x+=2){
     const pos=x/50,k=Math.floor(pos)
     let y=heights[k]+(heights[k+1]-heights[k])*(pos-k)+Math.sin(x/7)*2+Math.sin(x/3)*1.2+rand()*3
     d+='L'+x+' '+y.toFixed(1)
   }
   html+='<path d="'+d+'V160Z" fill="'+['#68759a','#41567d','#293d63','#142542'][i]+'"/>'
 })
 html+=`<g fill="#13233e"><path d="M860 140V112H897V140ZM862 110a16.5 16.5 0 0 1 33 0ZM865 98l-14 -14 4 -4 16 14ZM850 86l6 -7 2 2 -6 7Z"/><path fill="#f4cb88" d="M865 117h3v6h-3zm8 0h3v6h-3zm8 0h3v6h-3z"/><path d="M848 141h61l-9 -16h-43Z"/></g>
 <path fill="url(#za-veil)" d="M0 0H1024V158H0Z"/><rect width="1024" height="158" filter="url(#za-grain)" opacity=".12"/>`
 el('sky').innerHTML=html
}
landscape()
function map(i){
 const paths=signs[i][3].split('|')
 const stars=[...new Set(paths.join(' ').split(' '))]
 seed=42+i
 return `<svg viewBox="0 0 100 100" class="za-map" aria-label="${name(i)}星群示意图" role="img">
 <circle cx="50" cy="50" r="49" fill="#152a50"/><g fill="none" stroke="#debe82" stroke-width=".42">
 <circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="41" opacity=".5"/>
 ${many(72,k=>'<path d="M50 4v'+(k%6?1.6:4)+'" transform="rotate('+k*5+' 50 50)"/>')}</g>
 ${many(100,()=>{const a=rand()*6.28,r=40*Math.sqrt(rand());return '<circle cx="'+(50+Math.cos(a)*r)+'" cy="'+(50+Math.sin(a)*r)+'" r="'+(.14+rand()*.38)+'" fill="#c8defb" opacity=".65"/>'})}
 ${paths.map(p=>'<polyline points="'+p+'" stroke="#f7dca7" stroke-width=".72" fill="none"/>').join('')}
 ${stars.map((p,k)=>{const [x,y]=p.split(',');return '<circle cx="'+x+'" cy="'+y+'" r="'+(k%3?1.55:2.1)+'" fill="#fff2bd"/>'+spark(x,y,k%3?3:6)}).join('')}
 </svg>`
}
const pad=x=>String(x).padStart(2,'0')
// The 12 principal solar terms mark the 30-degree boundaries in the tropical zodiac.
// lunar.js includes the preceding winter solstice and the following January boundary.
const boundaries = "冬至 大寒 雨水 春分 谷雨 小满 夏至 大暑 处暑 秋分 霜降 小雪 DONG_ZHI DA_HAN".split(" ")
function ranges(year){
 const table=Solar.fromYmd(year,6,1).getLunar().getJieQiTable()
 return boundaries.map((key,index)=>{
   const stamp=table[key].toYmdHms()
   const [day,time]=stamp.split(' ')
   return {day,time,stamp,sign:(index+9)%12}
 })
}
function lookup(day,time){
 const spans=ranges(+day.slice(0,4))
 const edge=spans.find(x=>x.day===day)
 const ambiguous=edge&&(!time||time===edge.time.slice(0,5)&&!edge.time.endsWith(':00'))
 const stamp=day+' '+(time?time.slice(0,5)+':00':'00:00:00')
 const index=spans.findLastIndex(x=>x.stamp<=stamp)
 return {day,time,edge,ambiguous,start:spans[index],end:spans[index+1]}
}
function options(id,n,start,suffix,val){
 const select=el(id)
 select.replaceChildren(...Array.from({length:n},(_,k)=>new Option((k+start)+suffix,k+start)))
 select.value=val
}
function days(){
 const last=new Date(Date.UTC(+el('year').value,+el('month').value,0)).getUTCDate()
 options('day',last,1,'日',Math.min(+el('day').value||1,last))
}
function setDate(y,m,d){
 options('year',199,1901,'年',y)
 options('month',12,1,'月',m)
 days()
 el('day').value=d
 el('time').value=''
}
setDate(2000,8,8)
const inputDay=()=>el('year').value+'-'+pad(el('month').value)+'-'+pad(el('day').value)
let report=lookup(inputDay(),''),selected=report.start.sign,tab=0,source='示例',cat=-1,detail=-1
const buttons=(list,attr,active)=>list.map((label,i)=>'<button '+attr+'="'+i+'" aria-pressed="'+(i===active)+'">'+label+'</button>').join('')
const links=keys=>keys.map(k=>'<button data-entry="'+entryId(k)+'">'+k+'</button>').join('')
const tags=i=>'<div class="za-tags">'+links([element(i),mode(i),signs[i][2],axis(i)])+'</div>'
const when=t=>t.day.slice(5).replace('-','.')+' '+t.time.slice(0,5)
const thisYear=Math.max(1901,Math.min(2099,new Date().getFullYear()))
const annual=ranges(thisYear)
function period(i){
 const m=(i+2)%12+1
 return {start:annual[m],end:annual[m+1]}
}
function datesFor(i){
 const {start,end}=period(i)
 return start.day.slice(5).replace('-','.')+' – '+end.day.slice(5).replace('-','.')
}
const chapters=['性格与内心','压力与情绪','朋友之间','亲密关系','冲突与和好','学习与工作','自我成长']
const portraitHash=i=>'#portrait-'+signs[i][1].toLowerCase()
const paragraphs=i=>portraitOf(i).chapters
const topics=['性格详解','友情恋爱','学习工作','判定依据']
const topicChapters=[[0,1,6],[2,3,4],[5]]
let portrait=-1

// Angles start at twelve o'clock and increase clockwise.
const polar=(angle,r)=>{
 const a=angle*Math.PI/180
 return [r*Math.sin(a),-r*Math.cos(a)].map(v=>+v.toFixed(3)).join(' ')
}
function sector(angle,inner,outer){
 return 'M'+polar(angle-15,inner)+'L'+polar(angle-15,outer)+
   'A'+outer+' '+outer+' 0 0 1 '+polar(angle+15,outer)+'L'+polar(angle+15,inner)+
   'A'+inner+' '+inner+' 0 0 0 '+polar(angle-15,inner)+'Z'
}
function nightSky(){
 seed=72
 const dust=many(630,()=>'<circle cx="'+Math.floor(rand()*1540)+'" cy="'+Math.floor(rand()*565)+'" r="'+(.27+rand()**4*1.25).toFixed(2)+'" opacity="'+(.13+rand()*.72).toFixed(2)+'"/>')
 const lights=many(32,()=>spark(rand()*1540,rand()*520,rand()*4+1.2))
 const ridges=['#435480','#263960','#19294a','#0c1930'].map((fill,k)=>{
   let line='M0 610'
   for(let x=0;x<=1540;x+=3){
     const y=510+24*k+44*Math.sin(x/220+k/3)-26*Math.cos(x/110+k*1.6)+11*Math.sin(x/43+k)+
       5*Math.sin(x/13)+2*Math.sin(x/5)+5*rand()
     line+='L'+x+' '+Math.round(y)
   }
   return '<path fill="'+fill+'" d="'+line+'V610H0Z"/>'
 }).join('')
 el('horizon').innerHTML=`<svg viewBox="0 0 1540 610" width="100%" height="100%" preserveAspectRatio="xMidYMax slice">
   <defs>
    <linearGradient id="za-trail"><stop stop-color="#b8dcff" stop-opacity="0"/><stop offset="1" stop-color="#ffebbe"/></linearGradient>
    <filter id="za-dust"><feTurbulence type="fractalNoise" baseFrequency=".79" numOctaves="3" stitchTiles="stitch"/></filter>
   </defs>
   <g fill="#e7eaff">${dust}${lights}</g>
   <g stroke="#c4b582" fill="none" opacity=".24" stroke-width=".9">
    <path d="M-50 70Q460 610 1520 54 M-50 115Q510 634 1620 95 M1000 -110Q1470 -10 1620 450"/>
    <circle cx="1497" cy="49" r="50"/><circle cx="1497" cy="49" r="55"/>
   </g>
   <path stroke="url(#za-trail)" d="M1247 123L1412 48M118 190L216 141"/>
   ${spark(1412,48,5)}${spark(216,141,3)}
   ${ridges}
   <rect width="100%" height="100%" filter="url(#za-dust)" opacity=".066"/>
 </svg>`
}
function buildWheel(){
 nightSky()
 seed=93
 const dots=many(330,()=>{
   const p=polar(rand()*360,Math.sqrt(rand())*148).split(' ')
   return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(.35+rand()**4*1.17).toFixed(2)+'" opacity="'+(.24+rand()*.73).toFixed(2)+'"/>'
 })
 const ticks=(n,r,major,minor)=>many(n,k=>
  '<path d="M'+polar(360*k/n,r)+'L'+polar(360*k/n,r-(k%5?minor:major))+'" opacity="'+(k%5?.55:1)+'"/>')
 const segments=signs.map((s,k)=>{
   const angle=k*30
   return `<a href="${portraitHash(k)}" aria-label="${name(k)}" data-zodiac="${k}">
    <path class="za-slice" d="${sector(angle,163,254)}"/>
    <g transform="translate(${polar(angle,209)})" pointer-events="none">
     <g class="za-upright">
      <path d="${s[4]}" transform="translate(-19 -32) scale(1.1875)" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
      <text y="24" text-anchor="middle" fill="currentColor">${name(k)}</text>
     </g>
    </g>
   </a>`
 }).join('')
 el('dial').innerHTML=`<defs>
  <linearGradient id="za-metal" x1=".05" x2=".95" y2="1">
   <stop stop-color="#936736"/><stop offset=".24" stop-color="#ffe6a7"/><stop offset=".48" stop-color="#ad834c"/><stop offset=".76" stop-color="#ffdc98"/><stop offset="1" stop-color="#916432"/>
  </linearGradient>
  <radialGradient id="za-enamel"><stop stop-color="#305684"/><stop offset=".57" stop-color="#142b52"/><stop offset="1" stop-color="#091733"/></radialGradient>
  <linearGradient id="za-gold-leaf" x1="0" y1="0" x2="0.7" y2="1"><stop stop-color="#e8b86c"/><stop offset=".5" stop-color="#ffecbb"/><stop offset="1" stop-color="#dba458"/></linearGradient>
  <radialGradient id="za-ember"><stop stop-color="#fff9db"/><stop offset=".22" stop-color="#ffd890" stop-opacity=".75"/><stop offset="1" stop-color="#fdae41" stop-opacity="0"/></radialGradient>
 </defs>
 <g transform="translate(280 280)">
  <g aria-hidden="true" stroke="url(#za-metal)" fill="none">
   <circle r="271" fill="url(#za-enamel)" stroke-width="2"/>
   <circle r="267"/><circle r="256"/><circle r="163"/>
   <circle r="150"/><circle r="146" stroke-opacity=".42"/>
  </g>
  <g aria-hidden="true" stroke="#edcc8c" stroke-width=".9" fill="none">
   ${ticks(240,266,9,4)}
   ${ticks(120,161,9,3)}
   ${many(12,k=>'<path transform="rotate('+(15+k*30)+')" d="M0 -254V-163" opacity=".45"/>')}
  </g>
  <g aria-hidden="true" stroke="#93bbdf" fill="none" opacity=".23" stroke-width=".75" transform="rotate(-25)">
   <circle r="117" stroke-dasharray="2 4"/><circle r="85" opacity=".7"/>
   <ellipse rx="146" ry="62"/><ellipse rx="64" ry="146"/>
   <path d="M-146 0H146M0 -146V146"/>
  </g>
  <g aria-hidden="true" fill="#e2ecff">${dots}</g>
  <g id="za-signs">${segments}</g>
  <g id="za-constellation" aria-hidden="true"></g>
  <g aria-hidden="true" fill="#ffdf9f" stroke="#ffe2a7">
   ${many(12,k=>'<path transform="rotate('+(k*30+15)+')" d="M0 -263L3 -260L0 -257L-3 -260Z"/>')}
   <path d="M-9 -274L0 -253L9 -274L0 -279Z" fill="url(#za-gold-leaf)"/>
   <path d="M0 -274L2 -271L0 -268L-2 -271Z" fill="#4e3216" stroke="none"/>
   ${many(4,k=>'<g transform="rotate('+k*90+')">'+spark(0,-151,10)+'</g>')}
  </g>
 </g>`
}
function constellation(i){
 const paths=signs[i][3].split('|')
 const points=[...new Set(paths.join(' ').split(' '))]
 const scale=2.96
 const at=p=>p.split(',').map(v=>((v-50)*scale).toFixed(2))
 return '<g class="za-sky-drawing">'+paths.map(path=>
   '<polyline points="'+path.split(' ').map(p=>at(p).join(',')).join(' ')+'" fill="none" stroke="#ffe3a7" stroke-width="1.6"/>'
 ).join('')+points.map((p,k)=>{
   const [x,y]=at(p),r=k%3===0?15:9
   return '<g transform="translate('+x+' '+y+')"><circle r="'+(r*1.7)+'" fill="url(#za-ember)"/>'+spark(0,0,r,'#fff6c9')+'<circle r="'+(r/4)+'" fill="#fffced"/></g>'
 }).join('')+'</g>'
}
let wheelIndex=null,angle=0
function rotateWheel(i){
 if(wheelIndex===null)buildWheel()
 const turn=wheelIndex===null?-i:((wheelIndex-i+18)%12)-6
 angle+=turn*30
 wheelIndex=i
 const dial=el('dial')
 dial.style.setProperty('--turn',angle+'deg')
 for(const link of dial.querySelectorAll('a')){
   if(+link.dataset.zodiac===i)link.setAttribute('aria-current','page')
   else link.removeAttribute('aria-current')
 }
 el('constellation').innerHTML=constellation(i)
}
function readEssay(){
 const first=el('part-0')
 first.querySelector('h3').focus({preventScroll:true})
 el('essay').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
el('start-reading').onclick=readEssay
el('dial').addEventListener('click',event=>{
 if(!event.target.closest('a[aria-current]')||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
 event.preventDefault()
 readEssay()
})
el('dial').addEventListener('keydown',event=>{
 const keys={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}
 const step=keys[event.key]
 if(!step||event.ctrlKey||event.altKey||event.metaKey)return
 event.preventDefault()
 const next=(portrait+step+12)%12
 el('dial').querySelector('[data-zodiac="'+next+'"]').focus({preventScroll:true})
 location.hash=portraitHash(next)
})

function storyLink(id,i){
 const link=el(id)
 link.href=portraitHash(i)
 link.textContent='读懂'+name(i)+' →'
}
function drawPortrait(i){
 const s=signs[i],parts=paragraphs(i)
 const [overviewTitle,overviewText]=portraitOf(i).overview
 rotateWheel(i)
 el('synopsis').innerHTML=`
   <div class="za-volume">十二星座图鉴</div>
   <h1>${name(i)}<em lang="en">${s[1]}</em></h1>
   <div class="za-facts">${links([element(i),mode(i),s[2],axis(i)])}</div>
   <div class="za-divider" aria-hidden="true">✦</div>
   <h2>${overviewTitle}</h2><p>${overviewText}</p>`
 const sectionLinks=chapters.map((label,n)=>
   '<button data-chapter="'+n+'">'+label+'</button>').join('')
 const content=parts.map(([title,body],n)=>
   '<section class="za-chapter" id="za-part-'+n+'"><h3 tabindex="-1"><small>'+pad(n+1)+'　'+chapters[n]+'</small>'+title+'</h3><p>'+body+'</p></section>'
 ).join('')
 const prev=(i+11)%12,next=(i+1)%12
 el('essay').innerHTML=`
   <nav class="za-jumps" aria-label="文章目录"><button id="za-back-wheel">↑ 星盘</button>${sectionLinks}</nav>
   ${content}
   <div class="za-next">
     <a href="${portraitHash(prev)}">← ${name(prev)}</a>
     <button id="za-pair-this">用${name(i)}配对</button>
     <a href="${portraitHash(next)}">${name(next)} →</a>
   </div>`
}

function reading(){
 const i=selected
 el('sections').innerHTML=buttons(topics,'data-tab',tab)
 if(tab!==3){
   const profile=portraitOf(i)
   const sections=topicChapters[tab].map(n=>profile.chapters[n])
   if(tab===0)sections.unshift(profile.overview)
   el('reading').innerHTML=sections.map(([title,text])=>
     '<section><strong>'+title+'</strong><p>'+text+'</p></section>'
   ).join('')
   return
 }
 const head='从'+qi[i]+'到'+qi[(i+1)%12]+'，太阳黄经从'+i*30+'° 走到 '+(i+1)*30+'°'
 let body='回归黄道从春分点起，每隔 30° 划分一宫。'+name(i)+'始于'+qi[i]+'，到'+qi[(i+1)%12]+'时进入'+name((i+1)%12)+'。'
   if(source==='速查'||!report.ambiguous){
    const {start,end}=source==='速查'?period(i):report
    body+='本次对应区间为 '+start.stamp+' 至 '+end.stamp+'（不含结束时刻）。'
   }
 body+='历法时刻由 6tail 的 lunar.js 推算，按 UTC+8 显示。星群图为装饰示意。'
 el('reading').innerHTML='<strong>'+head+'</strong><p>'+body+'</p>'
}
function showResult(){
 const i=selected,r=report,e=r.edge
 const choice=source!=='速查'&&r.ambiguous
 let html=''
 if(choice){
   const a=(e.sign+11)%12,b=e.sign
   html='<div class="za-meta">'+r.day+'　·　'+qi[b]+'　·　北京时间</div><h2>这一天跨越两个星座</h2><p>约在 '+e.time+' 切换。'+(r.time?'所选分钟恰逢交界，需核对秒数。':'可补填时间，或分别查看两边的解读。')+'</p><div class="za-pair">'+[a,b].map((k,j)=>'<button data-side="'+k+'" aria-pressed="'+(i===k)+'"><small>'+e.time+(j?' 起':' 前')+'</small>'+name(k)+'</button>').join('')+'</div>'
 }else{
   const quick=source==='速查'
   const meta=quick?thisYear+' 年速查　·　黄道第 '+(i+1)+' 宫':(source==='示例'?'示例 · ':'')+r.day+(r.time?' '+r.time:'')+' · 太阳星座'
   const {start,end}=quick?period(i):r
   const span=qi[i]+' '+when(start)+' — '+qi[(i+1)%12]+' '+when(end)
   html='<div class="za-profile">'+map(i)+'<div><div class="za-meta">'+meta+'</div><div class="za-name"><h3>'+name(i)+'</h3><em>'+signs[i][1]+'</em></div><div class="za-meta">'+span+'</div>'+tags(i)+'</div></div>'
   if(e&&!quick)html+='<div class="za-note">当天约 '+e.time+' 从'+name((e.sign+11)%12)+'进入'+name(e.sign)+'。</div>'
 }
 el('result').innerHTML=html
 el('sections').hidden=el('reading').hidden=i===null
 el('from-sign').hidden=i===null
 el('full').hidden=i===null
 if(i!==null){
   el('full').href=portraitHash(i)
   el('full').textContent='阅读'+name(i)+'图鉴 →'
 }
 el('from-sign').textContent=i===null?'':'看看'+name(i)+'和谁合拍 →'
 if(i!==null)reading()
 el('list').innerHTML=buttons(signs.map((s,k)=>glyph(k)+'<span>'+name(k)+'<small>'+datesFor(k)+'</small></span>'),'data-pick',i)
}
el('home').querySelector('.za-directory h2').textContent='十二星座速查 · '+thisYear
// One shared reading for each unordered pair. The invitation follows the other person's sign.
const pairRows=[
 '白羊|一起报名最痛快，轮流当领队，输的人也有机会挑下一场。|意见撞车时，先把“你必须”换成“我想要”。火气上来就约好十分钟后再聊。|去打三局羽毛球，最后一局改成合作挑战，看能连续接住多少拍。',
 '白羊金牛|白羊负责发起，金牛负责挑个舒服的落脚点。临时想改路线，先问同伴还有多少体力。|白羊想快点听到答复，金牛可能还在想。约好什么时候再谈，比一路追问更容易得到真心话。|逛早市，各挑一样没吃过的食材，回家合作做一顿早午饭。',
 '白羊双子|双子随口一提，白羊就能把人约齐。群里冒出第五个点子前，先敲定一个时间。|玩笑能拉近距离，认真的邀约得说清楚。想单独见面时，直接问对方愿不愿意约会。|坐公交去一个都没下过车的站，各找一家有趣小店，回来交换发现。',
 '白羊巨蟹|白羊能带巨蟹走出熟悉的圈子，巨蟹能发现谁还没跟上。聚会加新人前先打个招呼。|白羊想当场解决问题，巨蟹可能先需要缓一缓。暂停时说好多久后回来聊。|去公园野餐，一个带飞盘，一个选树荫，累了就坐下分零食。',
 '白羊狮子|两个人都愿意站出来，适合合办活动。开场和压轴各领一段，别抢走彼此的高光。|欣赏最好当面说，分歧留到私下谈。谁先道歉都不用把整件事的责任揽下来。|组一场双人歌单挑战，各选两首拿手歌，最后合唱一首童年金曲。',
 '白羊处女|白羊敢先试，处女容易看出哪里要改。动手前约好第一版做到什么程度就够。|提醒太密容易听成批评。先问一句“要不要一起想办法”，等对方点头再给建议。|去做手工皮具，先各画一张草图，再互相帮忙挑配色和收边。',
 '白羊天秤|白羊帮大家做决定，天秤擅长听见不同意见。先各自写下最想去的地方，再取交集。|别让一个人总拍板、另一个人总说随便。约会轮流安排，双方都保留一次改主意的机会。|一起逛设计展，各挑一件想带回家的作品，猜猜对方会选哪件。',
 '白羊天蝎|碰到难题，一个敢试，一个能深挖。调查线索可以一起，朋友的私事先问能不能分享。|话说得快和想得深都没问题。觉得被冷落时，描述具体发生了什么，别用失联试探对方。|玩双人解谜游戏，一个负责探索，一个整理线索，第二关互换角色。',
 '白羊射手|很容易从“有空吗”聊到“已经在路上”。出发前把返程时间和预算说定，玩得更尽兴。|都喜欢自由时，也需要一件说到做到的小事。留一晚固定约会，其余时间各自安排。|选一条短途骑行路线，沿路停两次，一人指定一个想看的地方。',
 '白羊摩羯|白羊先打开局面，摩羯把事情做完。一起接任务前，分清谁有权改计划。|临时的热情和提前的安排都值得被看见。给惊喜留一段空白时间，别打乱对方整天的日程。|一起走一条有清晰路标的短途步道，达成小目标后去吃提前挑好的晚饭。',
 '白羊水瓶|一个想试新玩法，一个愿意立刻上手。小范围试一次，再决定要不要拉一群人加入。|独立和主动可以并存。想一个人待着就说出下次联系的时间，想见面就直说。|去体验机器人或创客工作坊，给同一个小装置想两种完全不同的用途。',
 '白羊双鱼|白羊擅长把双鱼的灵感变成一场出行。先听完对方最喜欢的画面，再去订票。|直话前面加一句关心，委屈也尽量讲具体。猜不准的时候，问“你想我听，还是帮你做点什么”。|傍晚去河边拍一组照片，回家后各配一段音乐，拼成一分钟的短片。',
 '金牛|适合把偶尔吃饭变成每月惯例。每次留一道没点过的菜，老地方也能有新鲜感。|你们或许都用行动表达在意，偶尔也把感谢说出口。僵住时先各让出一个可商量的小选项。|买三种口味的面包做盲品，各自写下排名，再挑出下周的早餐。',
 '金牛双子|双子会找新去处，金牛能挑到值得再来的店。行程里只定一站，余下看心情。|一个重视稳定，一个喜欢变化。把见面的时间固定下来，地点轮流保密。|逛老街，找一家开了十年的小店和一家刚开张的新店，分别试一道招牌。',
 '金牛巨蟹|会记得彼此的口味，很适合做常来常往的饭友。采购和收拾也记得轮换。|舒服的日常容易让人安心。谁累了就说，别让总是做饭或总是安慰人的一方默默扛着。|互教一道家里的拿手菜，把两家的做法写进同一本小食谱。',
 '金牛狮子|金牛能把聚会安排得舒服，狮子能让大家玩开。预算先讲好，排场由两个人一起定。|有人看重仪式感，有人珍惜长久实用的东西。纪念日前，各说一件最想收到的小心意。|在家布置一场双人餐厅，一人设计菜单，一人选音乐和灯光。',
 '金牛处女|从搭帐篷到收拾房间都容易配合。动手前说好哪些细节值得花时间，哪些可以放过。|体贴常藏在小事里。看见对方替你做的那一步就说声谢谢，也留一个完全不用做家务的晚上。|去陶艺馆做一对杯子，各自选釉色，替对方设计杯底的小标记。',
 '金牛天秤|都愿意为好吃、好看多走几步。金牛定预算，天秤列两家候选，选店就不必聊一个晚上。|品味相近也会有不同的花钱习惯。把“偶尔值得”和“每周都能接受”分开聊。|逛花市，用相同的小预算各配一束花，再交换带回家。',
 '金牛天蝎|一旦建立信任，适合做能守住秘密的老朋友。借东西、合购和还钱最好一开始说清。|都可能很看重承诺。聊聊哪些东西愿意共享、哪些想保留隐私，让安全感建立在自愿上。|去做一场香气盲测，各选一种最像童年记忆的味道，讲讲背后的故事。',
 '金牛射手|射手把金牛带去新地方，金牛替旅途留一顿好饭。提前说好哪一站可以随时撤退。|一个期待熟悉，一个期待远方。轮流安排一个宅家周末和一次小出走，看看什么频率最舒服。|选一个没尝过的地方菜系，先找餐馆尝一遍，再一起复刻最喜欢的一道。',
 '金牛摩羯|适合长期搭伙学一项技能。把进度定得轻一点，偶尔缺席也能接得回来。|共同计划会让关系踏实。也要留些只为了开心的时间，避免每次见面都在核对任务。|去植物市场挑两盆小苗，一起换盆，每个月用同一个角度拍成长照。',
 '金牛水瓶|金牛看重用起来顺手，水瓶爱想新办法。先把旧方案留着，再试一天新玩法。|作息和习惯差得远时，商量一条共同遵守的约定，其他部分各按自己的节奏。|去旧物市集找一件小东西，回家把它改成桌面摆件或花器。',
 '金牛双鱼|适合一起听歌、吃饭、慢慢聊。一个记得带点心，一个总能挑到契合心情的歌。|浪漫想象有了具体回应会更踏实。说出想过怎样的一天，再一起确认时间和花费。|做一次唱片主题下午茶，各挑三首歌，给每首歌配一种点心。',
 '双子|话题几乎接不完，适合互相推荐新鲜事。聊到重要的约定，最后记得发一条确认消息。|分享趣事很容易，分享不安可能慢一点。遇到认真话题时，先别急着用下一个笑话带过去。|互换手机里收藏已久的三个地点，抽签选一个，当天就去打卡。',
 '双子巨蟹|双子会打开话题，巨蟹能听到故事里的情绪。把想转述的趣事先问过本人。|消息多不等于被听见。对方说今天很难熬时，先问发生了什么，再分享自己的经历。|一起翻小时候的相册，轮流给照片配一句当年最想说的话。',
 '双子狮子|一个抛梗，一个接得住，很适合做活动搭档。开玩笑前说好哪些糗事只留在两个人之间。|双子喜欢轻快的对话，狮子可能更想听一句认真肯定。夸到具体的小细节会更动人。|选一段熟悉的影视片段，关掉原声，各自即兴配一个角色。',
 '双子处女|双子找素材，处女核对细节，适合一起做攻略。先头脑风暴，最后再挑错。|追问容易被误会成质疑。先说清自己是好奇还是担心，再一次只聊一个问题。|去逛博物馆，各挑一件最奇怪的展品，出来后互当五分钟讲解员。',
 '双子天秤|从展览聊到街角招牌都能接得上。不要把时间全花在互相客气上，轮流做最后选择。|暧昧时很会聊天，也要确认彼此怎么理解这段关系。选个安静时刻，把喜欢说得明确一点。|逛独立书店，各挑一本觉得对方会喜欢的书，在咖啡区读一段给对方听。',
 '双子天蝎|双子擅长问，天蝎愿意深挖。谈到隐私时，允许对方跳过，信任会更稳。|一方随口带过的细节，另一方可能记很久。遇到误会先核对原话，别在玩笑里藏试探。|一起看悬疑片，中途暂停一次，分别写下自己的推理，片尾对答案。',
 '双子射手|双子能找到十条线索，射手能把它们串成一次旅行。先定目的地，再留时间走岔路。|聊理想很投缘，日常也需要交代。临时改计划时尽早告诉对方，并补一个可行的新时间。|给彼此当半天城市导游，各准备一个冷知识和一条从没走过的小路。',
 '双子摩羯|双子提供备选，摩羯能把其中一个变成现实。列出三个方案就停，别让同伴反复重做。|确认关系的节奏可能不同。把“改天”和“以后”换成具体日期，愿意等多久也说清楚。|选一个主题做两小时城市散步，回来一起排出一页图文游记。',
 '双子水瓶|你们很适合把离谱的假设聊成有趣的小实验。给灵感设个轻松的截止日，试一次就有得聊。|彼此都爱保留空间，偶尔需要主动确认在意。分享完链接，再问一句“你今天过得怎样”。|办一场两个人的奇怪发明展，各画一个解决生活小麻烦的装置。',
 '双子双鱼|双子能把双鱼脑海里的画面说成故事。聊天时偶尔停一停，给沉默的那个人一点时间。|一句反话可能被对方当真。心里没底时直接问“刚才是在开玩笑，还是有点不开心”。|各写一句故事开头，每隔两分钟交换续写，最后一起给故事起名字。',
 '巨蟹|很容易记住彼此的小习惯。谁今天没力气照顾人，提前说一声，两个人也可以只是安静坐着。|都等着对方先发现委屈，容易越想越远。约好难过时能直接说“今天想听一句安慰”。|买两份小时候爱吃的零食，找一部都看过的老片子，一起重温。',
 '巨蟹狮子|狮子能把人拉进热闹里，巨蟹会发现谁需要歇一会儿。聚会前商量好一起离开的暗号。|公开表达和私下陪伴可能有不同分量。先问对方喜不喜欢在人前被表白或被发照片。|办一场小型主题晚餐，各带一张有故事的照片，轮流讲给对方听。',
 '巨蟹处女|一个会察觉情绪，一个愿意帮忙收拾残局。朋友倾诉时先问要陪伴还是实际帮助。|做得细致未必让对方知道心意。把“我已经弄好了”多说半句，告诉对方你留意到了什么。|挑一组旅行照片，一起排版、写小注，做一本可以带回家的相册。',
 '巨蟹天秤|都愿意照顾气氛，反而容易没人说真心话。点餐时各报一道自己想吃的菜。|不想起争执时，先约好一个能安心表达不满的时间。可以从一件很小的事开始。|去家居店各挑一件心仪小物，再画一张两人都喜欢的客厅草图。',
 '巨蟹天蝎|适合慢慢聊到心底。替对方保密，也尊重有些经历暂时不想说的选择。|亲近感可以很深，猜测也容易跟着变多。遇到回复变慢，先问近况，给彼此独处的余地。|找一家安静的茶馆，各写三个想问的问题，抽到不想答的就跳过。',
 '巨蟹射手|射手带来新见闻，巨蟹让旅途有熟悉的落脚点。说好集合和返程时间，白天就能放心逛。|出门探索和在家陪伴都可以很亲密。分别说出一周最想留给自己的半天和想共享的半天。|坐一趟近郊小火车，带上家里准备的便当，在新地方找张长椅吃午饭。',
 '巨蟹摩羯|巨蟹记得谁需要照顾，摩羯能把帮忙安排妥当。别把关心全变成替对方做决定。|一个盼着被理解，一个习惯先解决问题。先花五分钟听感受，再问要不要一起列办法。|一起做一周便当，轮流安排主菜和小惊喜，给对方留一张便签。',
 '巨蟹水瓶|巨蟹喜欢有温度的小圈子，水瓶能带来新朋友。安排一次小范围见面，比突然拉进大群轻松。|有人靠联系感到安心，有人靠独处恢复精力。约个忙碌时也能做到的报平安方式。|参加一次社区旧书交换会，挑本书送给彼此，在扉页留一句话。',
 '巨蟹双鱼|喜欢听故事，也懂得陪人沉默。聊完心事后做点轻松的事，让两个人都喘口气。|共情很自然，但心愿还是要讲出来。把“你懂我的”换成“今天能陪我散十分钟步吗”。|傍晚去湖边录一段环境声，回家各选一首适合那片水面的歌。',
 '狮子|两个人都敢把气氛带起来。轮流当主角和摄影师，别让一场聚会变成谁更受欢迎的比赛。|欣赏可以大方说，尴尬的事留在两个人之间。争执时先问“我刚才哪句话让你难受了”。|各自策划半场迷你才艺秀，给对方颁个只有你们懂的小奖。',
 '狮子处女|狮子敢把作品拿出来，处女能让它更完整。先说最喜欢的地方，再给一条能做到的修改意见。|一句肯定和一个实际行动都很珍贵。想听夸奖时直接说，想提建议时先问对方现在想不想听。|一起拍一支探店短片，先分工出镜和剪辑，再互换角色拍个花絮。',
 '狮子天秤|很适合一起张罗聚会。狮子让气氛升温，天秤让每个人都有说话的机会。|你们可能都享受约会的仪式感。计划前各说一个小愿望，别让一个人总负责讨另一个人开心。|挑一个颜色做穿搭主题，去街上互拍三张照片，最后各选一张最喜欢的。',
 '狮子天蝎|都很看重信任。一个喜欢公开撑场，一个更在意私下守信，先问对方想怎样被支持。|表达爱意的场合值得聊清楚。狮子想被看见，天蝎或许想保留隐私，分享合照前先互相确认。|一起玩沉浸式推理剧，一个留意表演细节，一个梳理人物动机，结束后交换推理。',
 '狮子射手|一个能把人约齐，一个总有新去处。很适合当旅行搭子，记得给临时起意留半天。|狮子期待被认真放在心上，射手也想保留自由。提前约好一次只属于两个人的见面，其他安排留白。|去听一场露天演出，各挑一首最想听的歌，散场后再去找一家没吃过的夜宵店。',
 '狮子摩羯|适合一起把有难度的活动办起来。台前的表现和幕后的准备都值得公开感谢。|工作忙起来时，具体说出下一次能见面的时间。庆祝成绩之外，也留意对方没人看见的付出。|挑一场演出，提前研究背景和座位，散场后各评一个最难忘的瞬间。',
 '狮子水瓶|狮子愿意站到台前，水瓶常有出人意料的创意。把提议的人和实现它的人都写进署名。|一方想要专属感，一方重视朋友圈。提前商量哪次是两人约会，哪次欢迎朋友加入。|去互动艺术展，各挑一件最想体验的作品，帮对方记录第一次反应。',
 '狮子双鱼|双鱼会发现戏里的细节，狮子能把故事演活。给安静的人留一点慢慢表达的时间。|盛大的惊喜也可能让人紧张。先问对方喜欢怎样被庆祝，再把用心放进那个细节里。|一起选一段喜欢的故事，分角色朗读，录下配乐版送给彼此。',
 '处女|一起做事很踏实，返工也可能没完没了。提前定一个能收工的标准，做完就去休息。|看出问题很快，也试着把欣赏及时说出来。每次只商量一件想改善的小事。|合做一盒手工饼干，一半照着配方，一半自由发挥，最后蒙眼试吃。',
 '处女天秤|处女擅长筛掉不合适的选项，天秤能平衡彼此偏好。先列底线，再从两项里选。|一方追求准确，一方在乎语气。提意见时说具体影响，也给对方时间讲完原来的想法。|一起布置一张小书桌，各自挑出兼顾美观和实用的三件物品。',
 '处女天蝎|一个留心漏洞，一个愿意追根究底，很适合一起解谜。聊生活时别把朋友也当成待解的题。|担心对方时先说自己的感受。需要确认的事直接问，尊重对方暂时不想谈的边界。|参加城市寻宝活动，把线索分成地图和文字两组，走到中途再交换。',
 '处女射手|一个带攻略，一个带好奇心。把车票和住宿订好，剩下的行程允许当天再决定。|射手的随性可能打乱处女的准备。改计划时说清哪些安排还能保留，别让对方从头再来。|划一片从没逛过的街区，只选起点和终点，途中各加一个意外停靠点。',
 '处女摩羯|适合一起备考或练技能。处女帮忙发现薄弱处，摩羯提醒什么时候该收工。|很会替未来做打算，也别把相处都变成检查进度。定一晚只聊喜欢的事。|报名一次木工体验课，分工量尺寸和打磨，做个以后都用得上的小物件。',
 '处女水瓶|一个爱问能不能更方便，一个能查出哪里不顺手。试新办法前先约好用什么判断效果。|习惯不同很正常。共享空间可以约三条规则，个人空间让彼此自由安排。|逛科技馆，各找一个设计不够顺手的地方，再画出自己的改良版。',
 '处女双鱼|处女能帮双鱼把灵感落地，双鱼能让紧绷的计划松一点。先享受创作，再一起打磨。|倾诉时，一方可能只想被理解。先问“要我抱抱你，还是一起想办法”，也允许对方都不选。|做一套手写明信片，一个画画，一个排字，最后各写一张寄给未来的自己。',
 '天秤|很会互相照顾，遇到选择却容易卡住。各自提名一处，再轮流决定今天去哪。|和气之外也需要真实的不同意见。把一次“你定吧”换成“我今天其实更想去这里”。|办一次双人美术馆导览，各选三件作品，再替对方设计一条参观路线。',
 '天秤天蝎|天秤擅长照顾场面，天蝎愿意听真话。聚会过后，留点时间单独聊聊各自的感受。|一方习惯对大家友善，另一方可能在意亲密界限。说出具体场景，一起讨论怎样才舒服。|看一场人物关系复杂的话剧，散场后各挑一个角色，试着替他解释选择。',
 '天秤射手|很适合一起认识新朋友。聊天时让热心带路的人也有机会坐下休息，别赶着换下一场。|坦率和体贴可以放在同一句话里。想换个安排就给一个理由，再听听对方是否介意。|选一个异国主题日，吃当地菜、听当地音乐，各学会一句日常问候。',
 '天秤摩羯|天秤会协调人，摩羯能守住时间。办活动前约好什么时候结束讨论、谁来确认细节。|看重关系的方式可能不同。赴约准时很贴心，也别省掉一句“我今天很期待见你”。|一起挑个历史街区，先查一栋建筑的故事，再去附近找一家适合久坐的小店。',
 '天秤水瓶|天秤喜欢交换视角，水瓶爱提出新问题。很适合聊到很晚，也要给安静的人留发言机会。|容易从朋友聊到心动。想更进一步时，单独约一次见面，问问对方有没有同样的念头。|去看一场设计市集，各挑一件解决生活小麻烦的作品，交换使用想法。',
 '天秤双鱼|愿意为彼此营造舒服的氛围。两个都说“随便”时，先排除各自最不想做的一项。|氛围很动人，界限也值得说清楚。累了就坦白想早回家，不必靠勉强配合来表示喜欢。|去上一堂水彩体验课，互选三种颜色，画下同一个窗外景色。',
 '天蝎|彼此能聊很深，也要给秘密留位置。别把“只告诉我”当作友情的证明。|不确定时直接问，别让两个人都靠沉默等答案。想晚点谈，也给一个能重新开口的时间。|各挑一个悬疑播客片段，听到一半写下猜想，再一起揭晓结局。',
 '天蝎射手|一个喜欢追到底，一个爱往前走。每趟出行挑一站慢慢看，其他地方随兴走走。|自由和确定感都需要照顾。临时行程变了说一声，彼此也不必随时汇报位置。|去一座老城区，先追一条地方传说，再顺路探索一条陌生小巷。',
 '天蝎摩羯|很适合把重要的事托付给彼此。记得在需要帮忙时开口，别总等对方自己发现。|行动可靠会建立信任，心事也值得分享。遇到压力，各自说一件担心的事和希望得到的支持。|挑战一款合作型策略桌游，每一轮轮流指挥，结束后复盘最惊险的一步。',
 '天蝎水瓶|适合互相挑战观点。水瓶可以保留不同看法，天蝎也可以要求某些私事只在两人之间谈。|想要靠近时说明自己需要什么，想要空间时也交代何时再聊。少靠试探，多靠约定。|一起看科幻悬疑片，分别从人物动机和世界设定找线索，片尾交换结论。',
 '天蝎双鱼|很容易从一首歌聊到心里话。陪伴对方时，也给自己的情绪留一个出口。|直觉再强也值得核对。听出对方语气不对时，问一句“我感觉你有点失落，是这样吗”。|去看水族馆，各挑一种最喜欢的生物，回家合作写个海底小故事。',
 '射手|很适合说走就走，记得指定一个人看返程时间。下一次换人安排，谁都不用一直操心。|两个人的自由都重要。除了各自出发，也挑一个共同期待的日期，认真为彼此留出来。|抽签选个近郊目的地，各带一件神秘零食，在终点开一场小型品尝会。',
 '射手摩羯|一个负责把目标想远，一个负责算出怎么到达。先约定预算上限，里面的玩法可以自由选。|遇到想做的大事，先分清“我只是畅想”和“我想和你一起计划”。对方会更容易接住。|去走一条有几个观景点的步道，提前看好路线，沿途各挑一处停下来拍照。',
 '射手水瓶|都愿意试点新东西，聊着聊着就能组个兴趣小队。下次见面前各带一条新发现。|互相尊重独立很珍贵，也要主动表达想念。把下次见面的日子写进各自的日历。|去参加一次公开观星活动，各认一颗亮星，再试着用自己的方式给星群起名。',
 '射手双鱼|射手擅长找故事发生的地方，双鱼能想出另一种结局。出行前问问对方想走多远。|直率的话偶尔会碰到柔软处。发现对方安静下来时，先听听那句话被怎样理解了。|坐一班风景好的公交，看到喜欢的窗景就记下来，回去各写一段旅行手记。',
 '摩羯|适合并肩做一件需要耐心的事。别只在有任务时联系，偶尔约顿没议题的饭。|计划相似会让人安心。把休息和玩笑也留进日常，别让“等忙完”无限延期。|各带一个想练的小技能去自习室，四十分钟后交换教学，再一起吃甜点。',
 '摩羯水瓶|摩羯知道哪里容易卡住，水瓶愿意另找路。旧方法和新点子各试一次，再比较体验。|承诺的形式可以灵活，内容得让双方都明白。一起定一条稳定的约定，过一个月再看是否合适。|去参观旧厂房改造的文化园，各自想象如果接手一间空屋，会拿来做什么。',
 '摩羯双鱼|双鱼提供画面，摩羯安排步骤，很适合一起完成一个小作品。别让最初的乐趣被进度挤掉。|一个可能用行动示爱，一个更想听见感受。帮完忙再多说一句“我想让你今天轻松一点”。|把一个想了很久的小旅行画成愿望地图，挑出下周就能去的一站。',
 '水瓶|各有自己的兴趣，重聚时总有新话题。约一个定期交换新发现的晚上，别只在群聊里碰面。|即使都习惯独处，也可以主动说想念。把“有空再聚”变成一个双方都期待的具体约会。|各准备一场五分钟冷知识分享，选一个最意外的观点，现场做个小实验。',
 '水瓶双鱼|水瓶爱想另一种可能，双鱼能给它添上情绪。听人讲烦恼时，先收起分析，听完再提点子。|独处的需要和情绪的需要都可以直说。比如“我想先静半小时，八点回来听你讲”。|一起做一张想象中未来城市的地图，一个设计交通，一个给街道写故事。',
 '双鱼|能一起沉浸在音乐和故事里。约好见面以后，记得有人负责订票和确认时间。|都很会体谅时，也可能把真实愿望藏起来。各自写下今天最想要的一件事，再交换看看。|各带一段纯音乐，用同一套彩笔画出听到的画面，最后交换作品。',
]
const pairData=new Map(pairRows.map(row=>{
 const [key,...texts]=row.split('|')
 return [key,texts]
}))
const pairKey=(a,b)=>signs[Math.min(a,b)][0]+(a===b?'':signs[Math.max(a,b)][0])
const invites=[
 '“这周想跟你试点新鲜的。周六我来安排，还是你有个更想去的地方？”',
 '“我想找个舒服的地方，和你慢慢待一下午。你喜欢哪家店？时间我们提前定。”',
 '“有个好玩的二选一，老地方换个新玩法，还是去个我们都没去过的地方？”',
 '“这次就我们俩，找个安静的地方坐坐？要是你最近累了，改天也行。”',
 '“上次你挑的地方我一直记得。这周换我来安排一次，你想不想一起去？”',
 '“周六两点见，玩到四点左右，怎么样？你有特别想去或想避开的地方吗？”',
 '“我挑了两个去处，一个热闹，一个安静。我有点想去安静的那个，你呢？”',
 '“有件事想听听你的想法。哪天我们单独走走？不想聊的话，散散步也挺好。”',
 '“周末想跟你出去走走，只定第一站，后面边走边决定，怎么样？”',
 '“想约你留一个下午出来。这周和下周，哪个更方便？地点和路线我来查。”',
 '“我想到一个有点特别的玩法，你想听听吗？也可以一起把规则改得更有意思。”',
 '“今天听到一首歌，觉得你会喜欢。要不要一起去散散步，路上放给你听？”'
]
const plans=[
 '去室内球馆各教对方一个新动作，十分钟后试试能不能配合完成。','去菜市场各挑一种当季水果，回家拼一个双人水果盘。',
 '一起散步找三块有趣的招牌，猜猜每家店名的来历。','带上喜欢的零食，轮流放一首小时候常听的歌。',
 '用手机给对方拍一张电影海报，再各自想一句宣传语。','做一顿只用五种食材的晚饭，饭后把做法记成一张小卡片。',
 '挑家有窗景的店，轮流画对方，五分钟后同时揭晓。','玩一局二十问，选一个只有你们知道的共同回忆来猜。',
 '在地图上选一处附近的绿地，带点喝的，去找风景最好的长椅。','走一条有终点的城市步道，沿途收集三张照片做纪念。',
 '用手边的废纸盒做一件奇怪的小发明，给它起名，再互相演示。','一人选音乐，一人拿画笔，合做一张歌单封面。'
]
// Each suggestion describes one shared interest, without compatibility scores.
const picks=[
 [[2,'说走就走'],[4,'一起张罗活动'],[6,'商量着做决定'],[1,'快慢互补'],[8,'周末骑行'],[10,'创意实验']],
 [[3,'一起做饭'],[5,'手工搭档'],[9,'一起做长远计划'],[11,'把日子过浪漫'],[6,'逛花市'],[2,'探新店']],
 [[0,'随时有回应'],[10,'脑洞聊不完'],[6,'聊得来又体贴'],[4,'接得住玩笑'],[8,'城市漫游'],[7,'悬疑推理']],
 [[1,'饭桌上的默契'],[11,'放心聊心事'],[7,'慢慢建立信任'],[9,'把关心变成行动'],[8,'近郊野餐'],[5,'合做相册']],
 [[0,'一起带动气氛'],[2,'玩笑接得住'],[6,'重视仪式感'],[8,'热情又有空间'],[10,'互动艺术展'],[11,'配乐朗读']],
 [[9,'互相督促'],[7,'一起找线索'],[1,'日常默契'],[11,'灵感与行动互补'],[2,'博物馆互讲'],[8,'半计划旅行']],
 [[10,'交换新观点'],[4,'张罗聚会'],[2,'从聊天到心动'],[0,'彼此带动'],[1,'花市漫步'],[11,'一起画画']],
 [[5,'一起解难题'],[9,'可以互相托付'],[3,'重视信任'],[11,'愿意听心事'],[2,'推理观影'],[4,'沉浸式戏剧']],
 [[0,'出发很干脆'],[10,'乐意尝鲜'],[4,'热情有回应'],[2,'分享理想'],[1,'探索新菜系'],[7,'老城探秘']],
 [[5,'长线学习搭档'],[7,'遇事靠得住'],[1,'一起规划未来'],[3,'分担与陪伴'],[8,'步道看风景'],[10,'逛创意园']],
 [[2,'脑洞碰撞'],[8,'一起探索'],[6,'从分享观点开始'],[4,'欣赏彼此不同'],[0,'创客体验'],[11,'设计未来城市']],
 [[3,'听懂彼此心事'],[4,'一起讲故事'],[7,'深聊有共鸣'],[1,'浪漫落到日常'],[6,'水彩体验'],[2,'故事接龙']]
]
let matching=true,me=4,them=8,plan=0,needsSign=false
const hearts=icon('M12 21L3 12C-2 5 7 0 12 6C17 0 26 5 21 12Z')
el('love-icon').innerHTML=hearts
el('friends-icon').innerHTML=icon('M13 8a4 4 0 1 1-8 0a4 4 0 1 1 8 0M2 21v-2a7 5 0 0 1 14 0v2M16 4a4 4 0 0 1 0 8M18 15q4 1 4 6')
el('play-icon').innerHTML=icon('M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M16 8L13 13L8 16L11 11Z')
for(const id of ['me','them'])el(id).replaceChildren(...signs.map((s,i)=>new Option(name(i),i)))
function showPlan(){
 const options=[pairData.get(pairKey(me,them))[2],plans[them],plans[me===them?(me+4)%12:me]]
 el('play').textContent=options[plan]
}
function matchPage(){
 storyLink('read-me',me)
 storyLink('read-them',them)
 el('me').value=me
 el('them').value=them
 el('my-map').innerHTML=map(me)
 el('their-map').innerHTML=map(them)
 el('my-meta').textContent=element(me)+' · '+mode(me)
 el('their-meta').textContent=element(them)+' · '+mode(them)
 el('duo').textContent=name(me)+' × '+name(them)
 const [friends,love]=pairData.get(pairKey(me,them))
 el('friends').textContent=friends
 el('love').textContent=love
 showPlan()
 el('ask').textContent='想约'+name(them)+'，可以这样开口'
 el('words').textContent=invites[them]
 el('for').textContent=name(me)+'和谁合拍？'
 el('recs').innerHTML=['适合做朋友','可以试着约会','适合一起玩'].map((title,k)=>
   '<h4>'+title+'</h4>'+picks[me].slice(2*k,2*k+2).map(([i,reason])=>
   '<button data-with="'+i+'" aria-pressed="'+(i===them)+'">'+glyph(i)+'<b>'+name(i)+'</b><small>'+reason+'</small><span aria-hidden="true">'+(i===them?'✓':'›')+'</span></button>').join('')
 ).join('')
}
function pairChanged(){
 plan=0
 needsSign=false
 matchPage()
}
el('me').onchange=()=>{me=+el('me').value;pairChanged()}
el('them').onchange=()=>{them=+el('them').value;pairChanged()}
const intros=['','','','采用传统七曜守护体系，太阳和月亮也列在其中。','黄道上相隔 180° 的两个星座互为对宫。']
function shelf(){
 const q=el('query').value.trim().toLowerCase()
 el('cats').innerHTML=buttons(['全部',...groups.slice(1)],'data-cat',cat<0?0:cat)
 const matches=entries.flatMap(([g,key,brief,body,ids,alias],n)=>{
   if(g===0)return []
   if(cat!==-1&&cat!==g)return []
   const terms=[key,groups[g],brief,alias,...ids.map(name)].join(' ').toLowerCase()
   if(!terms.includes(q))return []
   return ['<button data-entry="'+n+'">'+(g===0?glyph(n):'')+'<span><strong>'+key+'</strong><small>'+brief+'</small></span></button>']
 })
 el('category').textContent=q?'搜索结果':groups[cat]||'全部基础知识'
 el('count').textContent=matches.length+' 个词条'
 el('items').innerHTML=matches.join('')||'<p>没有匹配的词条，试试其他关键词或分类。</p>'
 el('detail').hidden=detail<0
 if(detail<0)return
 const [g,key,brief,body,ids]=entries[detail]
 const cross='<div class="za-related">关联星座 '+links(ids.map(name))+'</div>'
 el('detail').innerHTML='<article class="za-panel"><div class="za-row"><small>'+groups[g]+'　/　'+brief+'</small><button class="za-link" id="za-close">收起 ×</button></div><h3>'+key+'</h3><p>'+intros[g]+body+'</p>'+cross+'</article>'
}
function display(){
 root.classList.toggle('za-in-atlas',portrait>=0)
 el('home').hidden=matching||portrait>=0
 el('portraits').hidden=portrait<0
 el('match').hidden=!matching
 el('title').textContent=portrait>=0?name(portrait):matching?'星座配对':'星座查询'
 document.title=el('title').textContent+' · 奶龙的博客'
 el('lead').textContent=matching?'做朋友、谈恋爱，还是约着一起玩？':'查一查出生那天，太阳落在哪个星座。'
 el('pair-link').innerHTML=matching?'← 星座查询':hearts+'星座配对'
 el('library').innerHTML=book+'星座图鉴'
 el('library').setAttribute('aria-current',portrait>=0?'page':'false')
 if(portrait>=0){
   document.title=name(portrait)+' · 十二星座图鉴 · 奶龙的博客'
   el('lead').textContent='十二星座图鉴'
   drawPortrait(portrait)
   shelf()
 }else if(matching)matchPage()
 else showResult()
}
function query(example){
 report=lookup(inputDay(),el('time').value)
 selected=report.ambiguous?null:report.start.sign
 needsSign=selected!==null
 tab=0
 source=example?'示例':'查询'
 showResult()
}
function setTheme(dark){
 document.documentElement.style.colorScheme=dark?'dark':'light'
 el('theme').innerHTML=dark?icon('M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1'):icon('M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z')
}
const darkMedia=matchMedia('(prefers-color-scheme:dark)')
let customTheme=null
// Keep navigation shareable without placing birth details in history.
function readView(){
 const hash=location.hash
 const legacy=hash==='#portraits'||hash==='#library'
 const basics=hash==='#atlas-knowledge'||hash==='#library'
 if(legacy)history.replaceState(null,'',location.pathname+location.search+(basics?'#atlas-knowledge':'#atlas'))
 portrait=['#atlas','#atlas-knowledge','#portraits','#library'].includes(hash)?0:signs.findIndex((_,i)=>hash===portraitHash(i))
 matching=portrait<0&&hash!=='#query'
 display()
 if(portrait>=0){
   if(basics)openKnowledge()
   else window.scrollTo(0,0)
 }
}
function syncView(){
 const hash=portrait>=0?portraitHash(portrait):matching?'':'#query'
 if(location.hash===hash)return
 history.pushState(null,'',location.pathname+location.search+hash)
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',readView)
setTheme(darkMedia.matches)
readView()
darkMedia.addEventListener('change',()=>{if(customTheme===null)setTheme(darkMedia.matches)})
el('year').onchange=el('month').onchange=days
el('query').oninput=()=>{detail=-1;shelf()}
function openKnowledge(){
 el('knowledge').open=true
 el('knowledge').scrollIntoView({block:'start'})
}
el('time').onkeydown=e=>{if(e.key==='Enter')el('submit').click()}
root.addEventListener('click',event=>{
 const b=event.target.closest('button')
 if(!b)return
 const d=b.dataset,id=b.id
 let focus=''
 if(id==='za-theme'){
   customTheme=document.documentElement.style.colorScheme!=='dark'
   setTheme(customTheme)
 }else if(id==='za-open-knowledge'){
   openKnowledge()
   el('query').focus({preventScroll:true})
   return
 }else if(id==='za-back-wheel'){
   el('dial').querySelector('a[aria-current]').focus({preventScroll:true})
   window.scrollTo(0,0)
   return
 }else if(d.chapter!==undefined){
   const heading=el('part-'+d.chapter).querySelector('h3')
   heading.tabIndex=-1
   heading.focus({preventScroll:true})
   heading.parentNode.scrollIntoView({block:'start'})
   return
 }else if(id==='za-pair-this'){
   me=portrait
   portrait=-1
   plan=0
   needsSign=false
   matching=true
   display()
   focus='#za-them'
 }else if(id==='za-pair-link'||id==='za-from-sign'){
   portrait=-1
   matching=id==='za-from-sign'||!matching
   if(matching&&(id==='za-from-sign'||needsSign)&&selected!==null){
     me=selected
     plan=0
     needsSign=false
   }
   display()
   if(matching)focus='#za-me'
 }else if(id==='za-swap'){
   const first=me
   me=them
   them=first
   pairChanged()
   return
 }else if(id==='za-other-plan'){
   plan=(plan+1)%3
   showPlan()
 }else if(d.with!==undefined){
   them=+d.with
   pairChanged()
   root.querySelector('[data-with="'+them+'"]').focus({preventScroll:true})
   if(root.clientWidth<=760)el('duo').scrollIntoView({block:'nearest'})
   return
 }else if(id==='za-library'||id==='za-all'){
   portrait=portrait>=0?portrait:selected??0
   matching=false
   cat=detail=-1
   el('query').value=''
   display()
   window.scrollTo(0,0)
   focus='#za-signs a[aria-current]'
 }else if(id==='za-example'){
   setDate(2024,3,20)
   query(true)
 }else if(id==='za-submit'){
   if(!el('time').reportValidity())return
   query(false)
 }else if(d.tab!==undefined){
   tab=+d.tab
   reading()
   focus='[data-tab="'+tab+'"]'
 }else if(d.side!==undefined){
   selected=+d.side
   needsSign=true
   tab=0
   showResult()
   focus='[data-side="'+selected+'"]'
 }else if(d.pick!==undefined){
   selected=+d.pick
   needsSign=true
   source='速查'
   tab=0
   display()
   focus='[data-pick="'+selected+'"]'
 }else if(d.entry!==undefined){
   const entry=+d.entry
   if(entry<12){
     const hash=portraitHash(entry)
     if(location.hash===hash)window.scrollTo(0,0)
     else location.hash=hash
     return
   }
   if(portrait<0){portrait=selected??0;matching=false}
   cat=-1
   el('query').value=''
   detail=entry
   display()
   syncView()
   openKnowledge()
   el('close').focus({preventScroll:true})
   return
 }else if(d.cat!==undefined){
   cat=+d.cat||-1
   detail=-1
   el('query').value=''
   shelf()
   focus='[data-cat="'+d.cat+'"]'
 }else if(id==='za-close'){
   focus='#za-items [data-entry="'+detail+'"]'
   detail=-1
   shelf()
 }
 syncView()
 if(focus)root.querySelector(focus)?.focus({preventScroll:true})
 if(d.entry!==undefined)el('detail').scrollIntoView({block:'nearest'})
 if(d.pick!==undefined||id==='za-submit'||id==='za-example')el('result').scrollIntoView({block:'nearest'})
})
})()
