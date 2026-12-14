'use strict';
const $=id=>document.getElementById(id), U=LunarUtil, G='甲乙丙丁戊己庚辛壬癸',Z='子丑寅卯辰巳午未申酉戌亥',W='木火土金水',titles=['年柱','月柱','日柱','时柱'];
const wu=x=>U.WU_XING_GAN[x]||U.WU_XING_ZHI[x], cls=x=>'c'+W.indexOf(wu(x)||x), hide=x=>U.ZHI_HIDE_GAN[x];
const rel=['同我','我生','我克','克我','生我'],effects=['扶','泄','耗','克','生'];
const index=(d,x)=>(W.indexOf(wu(x))-W.indexOf(wu(d))+5)%5;
const god=(x,d=state.dm)=>U.SHI_SHEN[d+x];
const color=x=>'<b class="'+cls(x)+'">'+x+'</b>',pair=s=>[...s].map(color).join('');
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)),pad=n=>String(n).padStart(2,'0');
const options=(id,list,n)=>{$(id).replaceChildren(...list.map(([k,v])=>new Option(v,k)));$(id).value=n;if(!$(id).value)$(id).selectedIndex=0};
let mode='solar',state,tab=0,timer,period=0,guideDay='甲';
const yearsOK=y=>Number.isInteger(y)&&y>=1901&&y<=2099;
const monthNames='正 二 三 四 五 六 七 八 九 十 冬 腊'.split(' ');
const dayName=i=>i<11?'初'+'一二三四五六七八九十'[i-1]:i===20?'二十':i===30?'三十':(i<20?'十':'廿')+'一二三四五六七八九'[i%10-1];
function dates(m=+$('month').value,d=+$('day').value){
  const y=+$('year').value;if(!yearsOK(y))return;
  $('yearPick').value=y;
  if(mode==='lunar'&&m<0&&!LunarYear.fromYear(y).getMonths().some(q=>q.getYear()===y&&q.getMonth()===m))m=-m;
  const lm=mode==='lunar'?LunarYear.fromYear(y).getMonths().filter(q=>q.getYear()===y):null;
  options('month',lm?lm.map(q=>{let j=q.getMonth();return [j,(j<0?'闰':'')+monthNames[Math.abs(j)-1]+'月']}):seq(12,i=>[i+1,i+1+'月']),m);
  m=+$('month').value;
  let n=lm?lm.find(q=>q.getMonth()===m).getDayCount():new Date(Date.UTC(y,m,0)).getUTCDate();
  options('day',seq(n,i=>[i+1,lm?dayName(i+1):i+1+'日']),Math.min(d,n));
}
function civil(){
  let args=['year','month','day','hour','minute','second'].map(id=>+$(id).value);
  if(!yearsOK(args[0])||!/^\d{4}$/.test($('year').value))throw Error('请输入 1901 至 2099 年之间的四位年份。');
  return mode==='lunar'?Lunar.fromYmdHms(...args).getSolar():Solar.fromYmdHms(...args)
}
function fillDate(s,precise=false){
  const v=mode==='lunar'?s.getLunar():s;
  $('year').value=v.getYear();dates(v.getMonth(),v.getDay());
  $('hour').value=s.getHour();$('minute').value=s.getMinute();$('second').value=precise?s.getSecond():''
}
function changeMode(next,convert=true){
  const manual=next==='manual';
  let solar;
  if(convert&&!manual&&mode!==next){
    solar=mode==='manual'?(state.solar||Solar.fromYmdHms(1998,8,15,17,30,0)):civil();
    if(!yearsOK((next==='solar'?solar:solar.getLunar()).getYear()))throw Error('转换后超出了支持的年份范围。')
  }
  if(manual&&state) state.p.forEach((v,i)=>$('p'+i).value=v);
  mode=next;$('dates').hidden=manual;$('manual').hidden=!manual;$('error').hidden=true;
  for(let b of $('calendar').children)b.setAttribute('aria-pressed',b.dataset.mode===mode);
  if(solar)fillDate(solar,state && mode!=='manual' && $('second').value!=='')
}
function correction(s){
  const lng=+$('lon').value;
  if(!(lng>=73&&lng<=136))throw Error('请填写 73 到 136 之间的东经度数。');
  const y=s.getYear(),n=(Date.UTC(y,s.getMonth()-1,s.getDay())-Date.UTC(y,0,0))/86400000;
  const a=2*Math.PI/(new Date(Date.UTC(y,1,29)).getUTCDate()===29?366:365)*(n-1+(s.getHour()-12+s.getMinute()/60)/24);
  const eq=229.18*(.000075+.001868*Math.cos(a)-.032077*Math.sin(a)-.014615*Math.cos(2*a)-.040849*Math.sin(2*a));
  const diff=Math.round((4*(lng-120)+eq)*60);
  const t=new Date(Date.UTC(y,s.getMonth()-1,s.getDay(),s.getHour(),s.getMinute(),s.getSecond()+diff));
  return Solar.fromYmdHms(t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate(),t.getUTCHours(),t.getUTCMinutes(),t.getUTCSeconds())
}
function read(){
  const gender=Number($('entry').elements.gender.value);
  if(mode==='manual'){
    const p=seq(4,i=>$('p'+i).value.trim());
    p.forEach((s,i)=>{if(!U.JIA_ZI.includes(s))throw Error(titles[i]+'不在六十甲子中，请检查干支。')});
    const mi=(Z.indexOf(p[1][1])+10)%12,ti=Z.indexOf(p[3][1]);
    const mg=G[(G.indexOf(p[0][0])*2+2+mi)%10];
    if(mg!==p[1][0])throw Error('按五虎遁，'+p[0][0]+'年对应的月柱应为'+mg+p[1][1]+'。');
    const tg=G[(G.indexOf(p[2][0])*2+ti)%10];
    if(tg!==p[3][0]&&!(ti===0&&G[(G.indexOf(tg)+2)%10]===p[3][0]))throw Error('按五鼠遁，该时柱应为'+tg+p[3][1]+'。');
    return {p,gender,dm:p[2][0],meta:'<span class="badge">手填四柱</span>按所填干支分析，未反查历法日期。'}
  }
  const solar=civil(),adjust=$('trueTime').checked,zi=$('zi').checked;
  const precise=$('second').value!=='';
  const chart=datedChart(solar,gender,adjust,zi,precise);
  if (!precise) {
    const next=chart.lunar.getNextJie();
    const cut=next.getSolar();
    if (cut.getSecond()>0 && cut.toYmdHms().slice(0,16)===solar.toYmdHms().slice(0,16)) {
      const after=datedChart(cut,gender,adjust,zi,true);
      chart.boundary={name:next.getName(),time:cut.toYmdHms().slice(11),choices:[{...chart},after]};
    }
  }
  return chart;
}

function datedChart(solar,gender,adjust,zi,precise) {
  const lunar=solar.getLunar(),e=lunar.getEightChar();
  const local=adjust?correction(solar):solar;
  const ed=adjust?local.getLunar().getEightChar():e;
  ed.setSect(zi?1:2);
  const p=[e.getYear(),e.getMonth(),ed.getDay(),ed.getTime()];
  const yun=e.getYun(gender,1),periods=yun.getDaYun(9).slice(1);
  const time=solar.toYmdHms().slice(0,precise?19:16);
  const meta='<span class="badge">'+(gender?'乾造':'坤造')+'</span><span>公历 '+time+'</span><span>农历 '+lunar.toString()+'</span>'+
    (adjust?'<span>真太阳时约 '+local.toYmdHms().slice(0,16)+'</span>':'');
  return {p,gender,dm:p[2][0],meta,solar,lunar,yun,periods,zi,adjust,precise};
}
function boundaryPanel() {
  const {boundary,side}=state;
  const panel=$('boundary');
  panel.hidden=!boundary;
  if (!boundary) {panel.replaceChildren();return}
  panel.innerHTML='<b>'+boundary.name+'交节约在 '+boundary.time+'，出生记录正好在这一分钟。</b>'+
    '<p>秒数未知，以下两盘按交节前后分别演示。点选一盘查看全部解析，也可在出生时间补填秒数。</p>'+
    boundary.choices.map((x,i)=>'<button type="button" data-side="'+i+'" aria-pressed="'+(side===i)+'">'+
      (i?'交节后':'交节前')+'　'+x.p.join(' ')+'</button>').join('');
}
function displayChart(next,sample=false,side=0) {
  const boundary=next.boundary;
  const chosen=boundary?boundary.choices[side]:next;
  state={...chosen,boundary,side,example:sample};
  tab=tab===4?4:0;
  resetTransit();
  $('error').hidden=true;
  $('meta').innerHTML=boundary?next.meta+'<b>交节'+(side?'后':'前')+'演示</b>':state.meta;
  boundaryPanel();
  render();
}
function report(err){$('error').hidden=false;$('error').textContent=err.message||'请核对输入的日期。'}
function run(scroll=false,sample=false){
  try{
    displayChart(read(),sample);
    if(scroll&&innerWidth<786)$('result').scrollIntoView({behavior:'smooth'});
  }catch(err){report(err)}
}

function render(){
  const labels=['四柱命盘','五行分析','干支关系','大运流年','命局解析'];
  $('tabs').innerHTML=labels.map((v,i)=>'<button data-tab="'+i+'" aria-pressed="'+(tab===i)+'">'+labels[i]+'</button>').join('');
  $('content').innerHTML=[chart,elements,relations,fortune,analysisReport][tab]();
}
const stage=(g,z)=>U.CHANG_SHENG[(U.CHANG_SHENG_OFFSET[g]+(G.indexOf(g)%2?-1:1)*Z.indexOf(z)+12)%12];
function ref(key,label=key){return '<button type="button" class="term" data-term="'+key+'">'+label+'</button>'}
function chart(){
  const {p,dm,lunar}=state;
  const row=(name,fn,cl='')=>'<tr class="'+cl+'"><th scope="row">'+ref(name)+'</th>'+p.map(([g,z],i)=>'<td>'+fn(g,z,i)+'</td>').join('')+'</tr>';
  const btn=(x,s,i)=>'<button data-char="'+x+'" data-col="'+i+'">'+s+'</button>';
  const big=(x,i)=>btn(x,'<span class="'+cls(x)+'">'+x+'</span><small class="'+cls(x)+'">'+wu(x)+'</small>',i);
  const table='<table class="chart"><thead>'+row('四柱',(_,z,i)=>ref(titles[i]))+'</thead><tbody>'+
  row('主星',(g,z,i)=>btn(g,i===2?'<b class="'+cls(g)+'">日主</b>':god(g),i))+
  row('天干',(g,z,i)=>big(g,i),'big')+row('地支',(g,z,i)=>big(z,i),'big')+
  row('藏干',(g,z,i)=>hide(z).map(x=>btn(x,color(x)+'<span>'+god(x)+'</span>',i)).join(''),'hides')+
  row('纳音',(g,z)=>ref(U.NAYIN[g+z]))+row('星运',(g,z)=>ref(stage(dm,z)))+row('空亡',(g,z)=>ref('空亡',U.getXunKong(g+z)))+'</tbody></table>';
  return table+previewReading()+'<div class="hint"><span>点击盘中字词查看解读　·　<button data-guide="2">十神速查</button></span>'+(lunar?'<button id="rule">节气与排盘规则 →</button>':'<button id="rule">查看排盘规则 →</button>')+'</div>'
}
const roots=g=>state.p.flatMap(([,z],i)=>hide(z).some(h=>wu(h)===wu(g))?[titles[i]+z]:[]);
function elements(){
  const {p,dm}=state,letters=[...p.join('')],month=p[1][1],r=roots(dm);
  return '<h3>日主 '+color(dm)+wu(dm)+'　<span class="badge">'+month+'月</span></h3><div class="bars">'+[...W].map(w=>{
    let n=letters.filter(k=>wu(k)===w).length;
    return '<div class="bar '+cls(w)+'"><b>'+w+'</b><div><i style="width:'+n*12.5+'%"></i></div><b>'+n+'</b></div>'
  }).join('')+'</div><p class="note">仅统计四干四支的表面五行，每字计一次。数量无法直接衡量五行旺衰。</p><div class="explain box"><h3 style="margin:0">从'+ref('月令')+'和'+ref('通根')+'开始读</h3><p>月支为'+color(month)+'，本气'+color(hide(month)[0])+'，与日主对应的十神为'+god(hide(month)[0])+'。</p><p>按同五行查根，'+color(dm)+(r.length?'在'+r.join('、')+'的藏干中有根。':'在四个地支中未见同五行的根。')+'根气强弱还要结合月令与刑冲。</p><p>其余天干中，'+p.filter((_,i)=>i!==2).map(([g])=>color(g)+wu(g)+'为'+god(g)+'（'+effects[index(dm,g)]+'）').join('，')+'。</p></div>'
}
const stemPairs='甲己 乙庚 丙辛 丁壬 戊癸';
const harmPairs='子未 丑午 寅巳 卯辰 申亥 酉戌', breakPairs='子酉 丑辰 寅亥 卯午 巳申 未戌';
const branchPairs='子丑 寅亥 卯戌 辰酉 巳申 午未';
const trines=['申子辰水','亥卯未木','寅午戌火','巳酉丑金'];
const seasons=['寅卯辰木','巳午未火','申酉戌金','亥子丑水'];
function relations(){
  const {p}=state;
  const groups=[['天干五合',stemPairs,0],['地支六合',branchPairs],['六冲','子午 丑未 寅申 卯酉 辰戌 巳亥'],['六害',harmPairs],['六破',breakPairs],['三合',trines.map(g=>g.slice(0,3)).join(' ')],['三会',seasons.map(g=>g.slice(0,3)).join(' ')],['三刑成组','寅巳申 丑未戌'],['子卯刑','子卯'],['自刑','辰辰 午午 酉酉 亥亥']];
  let out='';
  for(const [label,list,k=1] of groups){
    const found=[];
    for(const group of list.split(' ')){
      const matches=(idx,used)=>{
        if(idx===group.length){found.push(used.sort().map(i=>titles[i][0]+(k?'支':'干')+color(p[i][k])).join(' · '));return}
        p.forEach((v,i)=>{if(v[k]===group[idx]&&!used.includes(i))matches(idx+1,used.concat(i))})
      };matches(0,[])
    }
    if(found.length)out+='<div class="box"><h3>'+ref(label)+'</h3><div class="chips">'+[...new Set(found)].map(a=>'<span>'+a+'</span>').join('')+'</div></div>';
  }
  return '<h3>原局中出现的组合</h3>'+(out||'<p class="box">所查组合均未成组。</p>')+'<p class="note">检查天干五合、地支六合、六冲、六害、六破、三合、三会、三刑全组、子卯刑及自刑。只列组成关系，合化及吉凶需另行讨论。</p>'
}
function popup(title,html){
  $('dialogTitle').textContent=title;$('detail').innerHTML=html;
  if(!$('modal').open)$('modal').showModal();
  $('modal').scrollTop=0
}
function explain(x,i){
  const {dm,p}=state;
  if(Z.includes(x)){
    popup(titles[i]+' · '+x+wu(x),'<p>'+color(x)+'是地支，本气为'+color(hide(x)[0])+'。在这张盘中，以日干'+color(dm)+'为参照确定每个藏干的十神。</p>'+hide(x).map((g,n)=>'<button class="example" data-char="'+g+'" data-col="'+i+'">'+['本气','中气','余气'][n]+'　'+color(g)+wu(g)+'　'+god(g)+'　查看推导 →</button>').join('')+'<p class="note">本支相对日主的十二长生为'+stage(dm,x)+'，相对本柱天干为'+stage(p[i][0],x)+'。</p>');
    return
  }
  const r=index(dm,x),same=G.indexOf(x)%2===G.indexOf(dm)%2,who=x===dm&&i===2,rs=roots(x);
  const desc=['与日主五行相同','由日主所生','受日主所克','克制日主','生助日主'][r];
  popup(titles[i]+' · '+x+wu(x),'<p>'+color(x)+'属'+(G.indexOf(x)%2?'阴':'阳')+wu(x)+'，'+desc+'。</p><div class="box">'+(who?'日干是全盘的参照，主星一栏标为「日主」。同一天干作为藏干或出现在其他柱时，按比肩看。':'日主为'+color(dm)+wu(dm)+'，'+rel[r]+'者、阴阳'+(same?'相同':'相异')+'，所以为<b>'+god(x)+'</b>。')+'</div><p>按同五行查根，'+(rs.length?'可见于'+rs.join('、')+'。':'地支藏干中没有同类。')+'</p><p class="note">十神描述相对日干的关系。只看一个字无法推断人的性格和际遇。</p>')
}
function rules(){
  const {lunar,zi,adjust}=state;
  const jie=q=>'<p>'+q.getName()+'　'+q.getSolar().toYmdHms()+'</p>';
  popup('排盘规则',lunar?'<p>北京时间（UTC+8），立春换年，以十二节的交节时刻划分月柱。</p><div class="box"><b>出生前后的节</b>'+jie(lunar.getPrevJie())+jie(lunar.getNextJie())+'</div><p>日柱在'+(zi?'23:00':'00:00')+'换日。按历法库规则，23 点进入子时，时干按次日推。'+(adjust?'本盘使用经度和均时差估算真太阳时，仅调整日、时柱。':'本盘使用标准时间。')+'</p><p class="note">接近时辰或交节边界时，请结合出生记录核对。历法计算使用 lunar-javascript 1.7.9。</p>':'<p>手填模式校验六十甲子、年干与月干、日干与时干的对应关系。允许晚子时的两种时干排法。没有核验四柱是否对应实际历日。</p>')
}
function guide(k=0){
  let content;
  if(k===0)content='<p>每柱由一个天干和一个地支组成。先找日柱上面的字，再将其余各字与它比较。</p><div class="box">相生　木 → 火 → 土 → 金 → 水 → 木<br>相克　木 → 土 → 水 → 火 → 金 → 木</div><p>月令看出生时节，通根看地支藏干中有没有同五行的支持。透干指地支所藏的天干也出现在天干上。</p><p>以甲木为例，寅中有甲、丙、戊。甲木在寅有根，同时丙火和戊土也有根。</p><p class="note">古籍研读可从《三命通会》卷五与《滴天髓阐微·从象》开始。流派对格局的判断各有差异。</p>';
  if(k===1)content='<table><thead><tr><td>地支</td><td>本气</td><td>中气</td><td>余气</td></tr></thead><tbody>'+[...Z].map(z=>'<tr><td>'+ref(z+wu(z),color(z)+wu(z))+'</td>'+seq(3,i=>'<td>'+(hide(z)[i]?color(hide(z)[i])+wu(hide(z)[i]):'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  if(k===2)content=lookupTable(guideDay);
  popup('命理基础','<div class="tabs">'+['读盘入门','地支藏干','十神速查'].map((s,i)=>'<button data-guide="'+i+'" aria-pressed="'+(k===i)+'">'+s+'</button>').join('')+'</div>'+content);
  if(k===2)$('guideDay').onchange=e=>{guideDay=e.target.value;guide(2);$('guideDay').focus()}
}
const examples=[
  [1998,8,15,17,30,'基础示例','戊寅 庚申 甲午 癸酉','熟悉日主、十神和藏干。'],
  [1920,2,16,4,0,'命例 A · 身强与从强','庚申 戊寅 甲辰 丙寅','观察两个寅如何同时为甲、丙、戊提供根气。'],
  [1963,3,12,22,0,'命例 B · 从旺','癸卯 乙卯 甲寅 乙亥','《滴天髓阐微》从象篇，留意印星和比劫。']
];
$('examples').onclick=()=>popup('载入学习命例',examples.map((v,i)=>'<button class="example" data-eg="'+i+'">'+v[5]+'<b>'+v[6]+'</b><small>'+v[7]+'</small></button>').join('')+'<p class="note">示例使用能排出对应四柱的演示日期，统一选男命，仅用于演示计算。古籍命例的实际生年和起运日期未做考证。</p>');
function loadSample(i){
  const v=examples[i];changeMode('solar',false);fillDate(Solar.fromYmdHms(...v.slice(0,5),0));
  $('entry').elements.gender.value='1';$('zi').checked=$('trueTime').checked=false;$('advanced').open=false;sync();run(i!==0,true)
}
function sync(){
  $('geo').hidden=!$('trueTime').checked;$('lon').disabled=$('geo').hidden;
  $('optInfo').textContent=($('trueTime').checked?'真太阳时 · ':'')+($('zi').checked?'子初':'零点')+'换日'
}
$('calendar').onclick=e=>{const b=e.target.closest('[data-mode]');if(b)try{changeMode(b.dataset.mode)}catch(err){report(err)}};
$('manualFields').innerHTML=titles.map((v,i)=>'<label class="manualRow">'+v+'<input id="p'+i+'" maxlength="2"></label>').join('');
options('second',[['','秒未知'],...seq(60,i=>[i,pad(i)+' 秒'])],'');
options('hour',seq(24,i=>[i,pad(i)+' 时']),17);options('minute',seq(60,i=>[i,pad(i)+' 分']),30);
const cities={'北京':116.407,'上海':121.474,'广州':113.264,'深圳':114.058,'香港':114.169,'杭州':120.155,'南京':118.797,'武汉':114.305,'西安':108.94,'郑州':113.625,'成都':104.067,'重庆':106.552,'乌鲁木齐':87.617,'自定义':''};
options('city',Object.keys(cities).map(s=>[s,s]),'北京');
$('city').onchange=()=>{if($('city').value!=='自定义')$('lon').value=cities[$('city').value];else $('lon').focus()};
$('lon').oninput=()=>$('city').value='自定义';
$('month').onchange=$('year').oninput=()=>dates();
$('zi').onchange=$('trueTime').onchange=sync;
$('entry').onsubmit=e=>{e.preventDefault();run(true)};

$('close').onclick=()=>$('modal').close();
$('theme').onclick=()=>document.documentElement.classList.toggle('dark');
$('print').onclick=()=>window.print();
$('copy').onclick=async()=>{const text=state.p.join(' ');try{await navigator.clipboard.writeText(text);$('toast').textContent='已复制四柱';$('toast').className='show';clearTimeout(timer);timer=setTimeout(()=>$('toast').className='',1800)}catch{popup('复制四柱','<p>'+text+'</p>')}};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.side!==undefined && state.boundary){
    displayChart({...state.boundary.choices[0],boundary:state.boundary},state.example,+d.side);
    $('boundary').querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    return;
  }
  if(d.segment!==undefined){
    selectPeriod(+d.segment,state.focusYear);
    if(tab===4)refreshTransit('readingYear');
    else render();
    return;
  }
  if(b.id==='jumpFromReport'){
    savedY=scrollY;
    location.hash='library/patterns';
    return;
  }
  if(d.tab!==undefined){
    tab=+d.tab;render();
    if($('result').getBoundingClientRect().top<-40)$('result').scrollIntoView({block:'start'});
  }
  if(d.period!==undefined){selectPeriod(+d.period);render()}
  if(d.flowYear!==undefined){state.focusYear=+d.flowYear;render()}
  if(d.chapter!==undefined){
    if(tab!==4){tab=4;render()}
    const section=$('chapter'+d.chapter);
    section.focus({preventScroll:true});
    section.scrollIntoView({block:'start'});
  }
  if(d.guide!==undefined){if(!$("modal").open)guideDay=state.dm;guide(+d.guide)}
  if(d.char){
    explain(d.char,+d.col);
    const x=d.char,g=G.includes(x)?god(x):'藏干';
    if(tenNotes[g]&&!(x===state.dm&&d.col==='2'))$('detail').insertAdjacentHTML('beforeend','<div class="box"><b>'+g+' · 传统取象</b><p>'+tenNotes[g][0]+'</p>'+ref(g,'查看六亲与生活解读 →')+'</div>');
    $('detail').insertAdjacentHTML('beforeend','<div class="seeAlso">'+ref(x+wu(x)) + ref(g)+(x===state.dm?ref('日主'):'')+'</div>')
  }
  if(b.id==='rule')rules();
  if(d.eg!==undefined){$('modal').close();loadSample(+d.eg)}
});
options('yearPick',seq(199,i=>[2099-i,(2099-i)+'年']),1998);
$('yearPick').onchange=()=>{$('year').value=$('yearPick').value;dates();$('error').hidden=true};
$('yearToggle').onclick=()=>{
  const typing=$('yearBox').hidden;
  $('yearBox').hidden=!typing;$('yearPick').hidden=typing;
  $('yearToggle').textContent=typing?'列表选择':'手输年份';
  if(typing){$('year').focus();$('year').select()}else{$('yearPick').onchange();$('yearPick').focus()}
};


const entries=new Map();
function put(cat,name,brief,body,example,related='',alias=''){
  entries.set(name,{cat,name,brief,body,example,related:related.split(' ').filter(Boolean),alias});
}
function group(cat,rows){
  for(const line of rows.trim().split('\n'))put(cat,...line.split('|'))
}
group('四柱入门',`
四柱|年、月、日、时各有一干一支。|每一列竖着读，上面是天干，下面是地支。读盘时，先圈出日柱上面的字，再看月支。|庚申、戊寅、甲辰、丙寅中，甲是日主，寅是月令。|年柱 月柱 日柱 时柱|八字 命盘 原局
年柱|出生时所在干支年的标记。|本工具按立春交节时刻换年。公历元旦、农历正月初一和立春是三个不同的时间点。|2024 年 2 月 4 日交立春前是癸卯年，交节后为甲辰年。|月柱 月令
月柱|地支标记节令，天干由年干推得。|以立春起寅月，其后每遇一个节就换月。月干按年干用五虎遁起算。|甲年从丙寅月开始，接着是丁卯月、戊辰月。|年柱 月令 地支|五虎遁
日柱|干支纪日所得的一对字。|六十组干支按日依次轮转。晚子时有不同换日约定，出生在 23 时附近要核对设置。|甲辰日的下一日为乙巳日。甲是日主，辰是日支。|日主 时柱 空亡
时柱|由出生时辰和日干共同推得。|每个时辰覆盖两个小时。用五鼠遁从子时起算时干，本工具的晚子时时干依次日推。|甲日从甲子时起，丑时为乙丑，寅时为丙寅。|子水 日柱 真太阳时|五鼠遁
日主|读十神时作为参照的日干。|同一个天干对不同日主可能有完全不同的名称。确定十神前先确定参照。|同为庚金，甲日主见庚为七杀，乙日主见庚为正官。|十神 主星 比肩|日元 日干
天干|甲乙丙丁戊己庚辛壬癸，十个符号循环使用。|每一对天干对应同一种五行，前阳后阴。天干和地支按固定次序配对。|甲是阳木，乙是阴木，两者与甲日主的十神分别是比肩和劫财。|甲木 乙木 地支
地支|子丑寅卯辰巳午未申酉戌亥。|十二支可标记年份、月份、日期或时辰。读原局时还会查看每个支中的藏干。|寅既能表示立春到惊蛰之间的月份，也能表示凌晨 3 至 5 时。|寅木 藏干 月令
主星|盘面上各柱天干相对日主的十神。|本工具把日干本身标为日主。地支里的每一个藏干则单独计算十神，列在藏干行。|甲日主见月干戊，月柱主星为偏财。若月支寅，其藏干还对应比肩、食神、偏财。|十神 藏干 日主|副星
藏干|传统命理把一个地支关联到一至三个天干。|本库依排盘表按本气、中气、余气列出。排在首位的是本气，其他藏干的作用要结合月令与透干判断。|辰藏戊乙癸，甲木日主可从中读到偏财、劫财、正印。|辰土 通根 透干|本气 中气 余气 地支藏干
十神|以日干为中心，按五行关系和阴阳分成十类。|生我为印，同我为比劫，我生为食伤，我克为财，克我为官杀。每组再依阴阳同异分成两个名称。|甲见壬癸都属水生木。甲与壬同阳，壬为偏印。甲与癸阴阳相异，癸为正印。|正印 偏印 主星|十神表
纳音|六十甲子每两组配一个传统五行名称。|按整柱的干支组合查纳音。看十神时仍以日干本来的五行为参照。|甲子和乙丑的纳音都是海中金，甲日主的五行依旧是木。|海中金 日主|六十甲子
星运|日干在各地支对应的十二长生阶段。|本表固定日干，再逐一查年支、月支、日支和时支。若改用每一柱自己的天干查本柱地支，叫自坐。|甲日主见亥为长生，见寅为临官，见卯为帝旺。阶段名称是象征用语。|长生 临官 帝旺|自坐 十二长生
空亡|每一旬中没有排到的两个地支。|十天干轮一遍为一旬。地支有十二个，每旬余下两个。本工具按各柱自身所在的旬分别显示。|甲子至癸酉这一旬缺戌、亥，故甲子旬空戌亥。不能由此断定某个字完全失去作用。|日柱 地支|旬空
真太阳时|按经度与均时差估算当地太阳所示的时间。|预览以东八区标准时为输入。经度每向东相差一度约快四分钟，另加随日期变化的均时差。只据此校正日柱和时柱。|东经 105 度与标准经线 120 度相差 15 度，经度项约为负 60 分钟。临近时辰边界时要核对出生时间。|时柱 日柱
`)
group('阴阳五行',`
阴阳|同一五行下区分两种属性。|天干中甲丙戊庚壬为阳，乙丁己辛癸为阴。十神先分五行关系，再比阴阳。|同样是金克木，庚克甲和辛克甲分别对应七杀、正官。|七杀 正官
五行|木、火、土、金、水构成两套循环。|相生依次为木火土金水，金生水之后水又生木。相克依次为木土水火金，金再克木。|以木为参照，水生木、木生火、木克土、金克木。|木 火 土 金 水|生克 相生 相克
`)
;[...W].forEach((x,i)=>{
  const a=n=>W[(i+n)%5],stem=G.slice(i*2,i*2+2),branches=[...Z].filter(z=>wu(z)===x).join('');
  put('阴阳五行',x,stem+'属'+x+'，地支为'+branches+'。',a(4)+'生'+x+'，'+x+'生'+a(1)+'。'+a(3)+'克'+x+'，'+x+'克'+a(2)+'。传统取象常用'+['草木舒展','火焰上升','土地承载','金属收敛','流水润下'][i]+'来帮助记忆。','若日主属'+x+'，则'+a(4)+'为印，'+x+'为比劫，'+a(1)+'为食伤，'+a(2)+'为财，'+a(3)+'为官杀。',stem[0]+x+' '+stem[1]+x+' 五行');
})
const images=['大树向上生长，借以记忆挺拔与伸展','藤蔓沿支架攀援，借以记忆柔韧与适应','日光普照，常用来表示向外散发','灯火照亮一隅，常用来表示专注与延续','山岳厚重，常用来表示承载与稳定','田园土壤，常用来表示培育与包容','未经锻造的金属，常用来表示刚健与决断','精制的金饰，常用来表示细致与雕琢','江河奔流，常用来表示流动与开阔','雨露滋润，常用来表示细密与渗透'];
;[...G].forEach((g,i)=>{
  const w=wu(g),other=G[i^1],mate=G[(i+5)%10],z=[...Z].filter(z=>hide(z).includes(g)).join('、');
  put('十天干',g+w,(i%2?'阴':'阳')+w+' · '+images[i].split('，')[0]+'。',images[i]+'。'+g+'藏于'+z+'，与'+mate+'有天干五合关系。自然取象是一种记忆方式。','以'+g+'为日主，见'+other+'为劫财。见'+mate+'为'+god(mate,g)+'，同时也可查两干是否具备合化条件。',other+w+' '+mate+wu(mate)+' 天干五合',g+' '+(i%2?'阴':'阳')+w)
})
const gates='大雪 小寒 立春 惊蛰 清明 立夏 芒种 小暑 立秋 白露 寒露 立冬'.split(' ');
;[...Z].forEach((z,i)=>{
  const h=hide(z),opp=Z[(i+6)%12],mate=Z[(13-i)%12],hour=pad((i*2+23)%24)+':00 至 '+pad(i*2+1)+':00';
  put('十二地支',z+wu(z),'属相为'+'鼠牛虎兔龙蛇马羊猴鸡狗猪'[i]+'，'+z+'时为 '+hour+'。',z+'月从'+gates[i]+'交节起，到'+gates[(i+1)%12]+'交节前。'+z+'藏'+h.join('、')+'，本气为'+h[0]+wu(h[0])+'。与'+mate+'六合，与'+opp+'相冲。','以甲木为日主，'+z+'中'+h.map(x=>x+wu(x)+'为'+god(x,'甲')).join('，')+'。'+(h.length===1?'这一支只含一个藏干。':'看藏干时要逐个判断。'),h.map(x=>x+wu(x)).join(' ')+' '+opp+wu(opp),z+' '+z+'时 '+z+'月 '+gates[i])
})
const gods=[
['比肩','同类之间的协作与并立','比肩与日干同五行、同阴阳。遇到同伴或竞争的取象，要先看双方是否在共同扶助日主。','劫财','比劫'],
['劫财','同伴之间的分担和竞争','和比肩一样能扶身，区别在于阴阳相异。古籍常借此讨论资源如何分配，单凭名称推不出破财。','比肩','比劫'],
['食神','表达、技艺与持续产出','日主生出食神，属于泄。食神又能克制七杀，是否形成食神制杀还需比较两方力量。','伤官 食神制杀','食伤'],
['伤官','表达、质疑与突破惯例','与食神同属日主所生。伤官与正官相遇时，看两者是否有实际制约，不能见字便断冲突。','食神 正官','食伤'],
['偏财','流动资源与调配','财星是日主所克的五行。传统取象常将偏财联系到外部资源，读盘时先看财是否有根。','正财 通根','财星'],
['正财','日常资源与稳定管理','同属我克，阴阳相异。学习时可以沿食伤生财、财生官杀两条关系去找上下游的字。','偏财 正官','财星'],
['七杀','压力、约束与应对','又叫偏官，和日干同阴阳。常见读法包括看食神能否制杀，以及印星能否承接杀的生助。','正官 食神制杀 杀印相生','偏官 七煞 官杀'],
['正官','规范、职责与秩序','与日主阴阳相异的克我者。正官与七杀都克日主，名称的区别不能直接解释为吉凶。','七杀 正印','官杀'],
['偏印','独立理解与非惯常的学习方式','偏印生助日主，同时能克食神。特定结构中才会进一步讨论枭神夺食。','正印 食神','枭神 印星'],
['正印','滋养、学习与支持','印星生助日主，也可能克制食伤。若同时见官杀，可以寻找官杀生印、印生日主的路径。','偏印 杀印相生','印星 印绶']
];
gods.forEach(([name,short,body,links,alias],i)=>{
  const g=G[i],r=index('甲',g);
  put('十神',name,rel[r]+'者，阴阳'+(i%2?'相异':'相同')+'。',body+'传统取象常关联'+short+'。','甲木日主见'+g+wu(g)+'为'+name+'，作用归为「'+effects[r]+'」。换成乙木日主，同一个'+g+'就成了'+god(g,'乙')+'。',links+' 十神',alias+' '+short)
});
group('干支关系',`
天干五合|甲己、乙庚、丙辛、丁壬、戊癸。|对应的化神依次为土、金、水、木、火。先认出配对，再看季节、根气和其他干支是否支持合化。|盘中同时有甲和己，只能先记甲己相合。若甲木有强根，不能直接把甲从盘中改成土。|合化 通根|甲己合土 乙庚合金 丙辛合水 丁壬合木 戊癸合火
地支六合|子丑、寅亥、卯戌、辰酉、巳申、午未。|六合按两支配对。先看位置，再查这两个支是否还有其他合冲。六合和合化应分两步看。|寅亥既是六合，也有流派将它列入六破。两项同时出现时要注明各自依据。|合化 六破|子丑合 寅亥合 卯戌合 辰酉合 巳申合 午未合
六冲|子午、丑未、寅申、卯酉、辰戌、巳亥。|在十二地支顺序上相隔六位的两支相冲。结合月令、根气与距离看双方的作用。|命例 A 的申同时对应两处寅。需分开看年支与月支、年支与时支的位置。|寅木 申金 月令|子午冲 丑未冲 寅申冲 卯酉冲 辰戌冲 巳亥冲 相冲
六害|子未、丑午、寅巳、卯辰、申亥、酉戌。|传统上可通过六合与冲的关系来记忆。找到与第一支六合的地支，再找与之相冲的地支。|子与丑合，未与丑冲，由此记子未害。只凭一组害不能推导具体的生活事件。|六冲 地支六合|子未害 丑午害 寅巳害 卯辰害 申亥害 酉戌害 穿
六破|子酉、丑辰、寅亥、卯午、巳申、未戌。|一种地支配对分类，各流派对其重视程度不同。查盘时可把它与其他关系并列记录。|巳申既合又破。两支之间存在多种取象，不能机械地把一种抵消另一种。|地支六合|子酉破 丑辰破 寅亥破 卯午破 巳申破 未戌破
三合|申子辰水、亥卯未木、寅午戌火、巳酉丑金。|每组由长生、帝旺、墓三支构成。本工具在三支齐全时标出整组，再由读者判断是否成局。|寅、午同现而缺戌，可讨论半合。加上戌才符合这里的三支齐全条件。|三会 合化|三合局 半合 申子辰合水 亥卯未合木 寅午戌合火 巳酉丑合金
三会|寅卯辰木、巳午未火、申酉戌金、亥子丑水。|三个相邻的季节地支组成一方。三会按季节相连，三合则在十二支中间隔四位。|寅卯辰同属春季，亥卯未却跨越三个季节。这两组都和木有关，组成方式不同。|三合 月令|三会局
三刑成组|寅巳申、丑未戌各成一组。|本工具只标三支齐全的这两组。子卯相刑与自刑单独列出。两支能否论刑，各家有不同取法。|申和寅同时出现时会显示六冲。加入巳才会显示寅巳申三刑全组。|子卯刑 自刑 六冲|寅巳申三刑 丑未戌三刑
子卯刑|子和卯同时出现的相刑关系。|有些古籍称之为无礼之刑。它是传统分类名称，不能据此给人的品行下结论。|若年支子、时支卯，可标出这组关系，再看子水与卯木的生克及位置。|子水 卯木 三刑成组|无礼之刑 子卯相刑
自刑|辰辰、午午、酉酉、亥亥。|本表按四种指定地支重复出现来查。其他地支重复出现不在这一查法内。|两处午可查到午午自刑。两处寅虽然重复，却不符合该表。|三刑成组 子卯刑|辰辰自刑 午午自刑 酉酉自刑 亥亥自刑
合化|从配对走到五行转化的条件判断。|命理中常考察化神能否得令、原有五行根气和其他干支的制约。不同流派判定标准并不一致。|甲己合土遇木旺而甲有根时，要先讨论木根能否保留。不能只凭甲己两个字就判化土。|天干五合 地支六合|合而不化 合绊
`)
group('旺衰与格局',`
月令|以出生月的地支考察时令。|先判断日主五行在该季节的状态，再看附近有哪些根、哪些印比与克泄耗。|甲木生寅月得令。若其他天干都是有根的财、官杀和食伤，仍要看这些字的制约。|通根 旺相休囚死 得地|得令 失令
旺相休囚死|描述五行随时令的相对状态。|常用记法是当令者旺，旺者所生为相，生旺者为休，克旺者为囚，受旺者所克为死。土月的分法存在差异。|以春木为例，木旺、火相、水休、金囚、土死。这里的死只代表季节上的弱势。|月令 五行
通根|从地支藏干中寻找天干的同类。|本工具采用同五行查根。记下根在何支、是本气还是其他藏干，然后再判断它的作用。|甲见寅有甲木本气根，见辰有乙木同类根。两者都能查到木，根气并不相等。|透干 藏干 得地|根气 有根
透干|藏在地支里的某个天干也出现在天干行。|查是否透出时看同一个字。查同类根时，本工具放宽到同五行。两种查法可以同时使用。|寅藏甲丙戊，若天干有丙，可说寅中丙火透出。若只见丁火，要区分丁与丙。|通根 虚透|透出
虚透|天干出现，地支中找不到同类根。|无根时再看是否得到其他五行生助，是否受制。把有根、得生和透出三个问题分别回答。|辛金透出，四支卯午寅亥都不藏金，按同类查根为无根。|通根 透干|虚浮 无根
得地|日主在地支中有可依托的根。|先把藏干展开，找到同五行的字，再看所在的位置、时令和刑冲。|甲木见寅、卯通常有较直接的根。即使月令在秋，也要把这些根列入分析。|通根 得势 月令
得势|考察全局是否形成对日主的支持。|常看印比是否集中、有没有根气，再与财星、官杀、食伤的作用比较。|甲日主在天干又见癸乙乙，有印比帮扶。若天干换成庚戊丙，就需要分析克耗泄。|月令 得地 身强
身强|日主得到较多有效生扶，仍有其他力量制衡。|传统分析会比较时令、根气、印比和克泄耗。数木有几个、水有几个，只是准备工作。|庚申、戊寅、甲辰、丙寅中甲有两处寅根，但庚、戊、丙也有根。可先作身强命例讨论。|身弱 从强 从旺|偏强 身旺
身弱|综合判断日主的生扶相对不足。|先看月令，再核对日主是否有根、印比是否能生扶。遇到强根时要重新衡量。|秋天木失令，若仍有寅卯为根并有水生木，单靠月份无法定弱。|身强 从弱 月令|偏弱
从强|严格分法下，印比共同形成压倒性气势。|《滴天髓阐微》对从强的要求很严，强调日主当令、印比强旺，还须查财官是否能形成反向作用。|甲日主得令时若另见庚申、戊辰，官杀和财都有根，就要谨慎看待从强。|身强 从旺
从旺|比劫为主，日主同类形成极旺之势。|任铁樵在从象篇中把从旺与从强分开讨论。读命例要看同类是否成势，以及财官能否发挥作用。|癸卯、乙卯、甲寅、乙亥中，地支寅卯为木根，天干乙木帮扶。寅中仍有丙戊，需判断其实际作用。|从强 身强
从弱|日主极弱而顺从局中另一方的气势。|一些现代讲法用从弱概括从财、从杀等情形。判断时重点核对根与印比是否仍能有效生扶。|甲木失令而仍有寅木强根时，先查寅根是否受制。不能看到金多就直接定从杀。|身弱 通根|从财 从杀
食神制杀|食神所代表的五行克制七杀。|先确认相对日主的十神，再比较食神、七杀的根气和位置。若财星又生杀，需要把这条路径也列出。|甲木见丙为食神，见庚为七杀。丙火克庚金，构成制杀的基本关系。|食神 七杀
杀印相生|官杀生印，印再生日主。|要看印有没有承接生助的条件，还要看是否有财星来克印。找到相生路径后再谈格局。|甲木见庚壬，庚金生壬水，壬水生甲木。庚是七杀，壬是偏印。|七杀 偏印
大运|按月柱顺排或逆排的一系列十年干支。|本工具用年干阴阳和所选性别定顺逆，以出生到相应节令的间隔折算起运时间。|戊寅月顺排第一步为己卯，逆排为丁丑。起运前的一段时间不计入这八步大运。|流年 月柱|起运 顺排 逆排
流年|某一年的干支，用于对照原局和大运。|先把当年的干支单独列出，再查它和原局有哪些关系。年表只列年份，具体日期还要核对立春。|2024 立春后进入甲辰年。甲日主见甲为比肩，再把辰中戊乙癸分别对照十神。|大运 年柱
`)
const phases=['初生，开始萌发','初长，像新生后的洗沐','渐长，借穿戴衣冠作比','渐能独立，借到任履职作比','气势达到盛处','由盛转缓','继续减弱','这一段生长走到尽头','归藏，像种子收入库中','旧气告一段落','新的可能开始孕育','蓄养，等待新一轮生长'];
U.CHANG_SHENG.forEach((s,i)=>{
 const a=U.CHANG_SHENG[(i+11)%12],b=U.CHANG_SHENG[(i+1)%12];
 put('十二长生',s,phases[i]+'。','十二长生的第'+(i+1)+'位，前一位是'+a+'，后一位是'+b+'。这些名称比喻气势的变化，不能用来推断疾病、寿命或现实事件。','用排盘的星运行查找，甲木见'+[...Z].find(z=>stage('甲',z)===s)+'为'+s+'，乙木见'+[...Z].find(z=>stage('乙',z)===s)+'为'+s+'。换日干后要重新查表。',a+' '+b+' 星运')
});
const naImages='水下深藏的金属|炉中聚拢的火焰|成片生长的树木|道路两侧的土地|磨成锋刃的金属|山巅可见的火光|山涧中的细流|筑成城垣的夯土|熔炼中的金属|枝条柔韧的杨柳|地下涌出的泉水|铺在屋顶的陶瓦|雷电闪过的光|四季常青的松柏|延绵不断的水流|藏在砂砾中的金属|山脚处的火光|平野中的树木|附在墙面的泥土|延展成薄片的金属|灯盏中的火光|从天而降的雨水|驿道上铺展的土地|制成首饰的金属|桑树与柘树|汇聚成溪的水流|混有砂砾的土地|天空中的日光|开花结果的石榴树|广阔汇流的海水'.split('|');
naImages.forEach((image,i)=>{
 const [a,b]=U.JIA_ZI.slice(i*2,i*2+2),s=U.NAYIN[a];
 put('三十纳音',s,a+'、'+b+'两柱的纳音。','以'+image+'取象，便于记住这组干支对应的纳音五行为'+s.slice(-1)+'。一个纳音名称对应连续两组干支。','若日柱是'+a+'，日主取'+a[0]+wu(a[0])+'。若换成'+b+'，日主取'+b[0]+wu(b[0])+'。两柱纳音相同，查十神时仍要区分日干。','纳音 '+a[0]+wu(a[0])+' '+b[0]+wu(b[0]),a+' '+b)
});



// 词条顺序独立于天干次序，切换日主时仍按印、比劫、食伤、财、官杀排列。
const tenNotes={
偏印:[
'偏门学问、独立钻研、非典型的照料',
'部分古籍借偏印指祖父或“偏母”。今天读这些文字，可以把照料者、启发自己的人也列入联想。只见偏印，不能反推家庭结构。',
'有些知识来自一位偶然遇见的师傅、一本冷门书，或在别人忽略的地方反复试验。偏印常用来讲这种绕开常规课程、自己摸索出方法的学习经历。',
'导师没有给出完整答案，只提醒你重新检查样本。你由此找到另一套研究方法。这种点拨与自学，和正印常指的系统传授可以对照着记。',
'能另辟蹊径，也可能把时间都花在搜集线索和推翻旧想法上，迟迟不肯完成作品。',
'甲木见壬水为偏印，见丙火为食神。壬水能克丙火。若要谈“枭神夺食”，还须看丙有没有根、壬是否过强、有没有其他字调节，不能把偏印一概叫作夺食。'],
正印:[
'母亲、师长、教育、文书与庇护',
'传统六亲常以正印取象母亲。推导从“生我者为印”开始，借母亲养育子女的关系来记。再延伸到传授知识的老师、提供照顾的长辈。',
'在家里可联想到长期照料，在学校可联想到课程、教材和导师，在工作中又可联想到培训、资质证明和正式文件。它们的共同点是有人或制度提供了持续支持。',
'准备答辩时，母亲照顾起居，导师逐章修改论文，学院提供正式的答辩材料。三件事分别对应照料、传授和文书，都能帮助理解正印。',
'稳定的支持可以让人安心学习。若凡事都等别人给出标准答案，同一种取象也可以用来讨论依赖和被动。',
'甲木见癸为正印。若又见辛金，辛生癸、癸生甲，可以读作官印相生的路径。正印没透出时还可查子、辰、丑中的癸。盘中即使完全不见正印，也不能据此断母亲缺位或亲子关系不好。'],
比肩:[
'兄弟姐妹、同辈、同学与独立行动',
'传统上常借比肩指兄弟姐妹，也可联想到与自己地位相近的同学、同行或合作者。有的口诀另按性别区分比肩与劫财，不能据此推断排行和人数。',
'比肩强调并肩而立。独立做决定、与能力相当的人分工、互相比较进度，都可以作为理解这一关系的场景。',
'两位同学各负责一个实验模块，使用相同的设备和标准，最后把结果合起来。可以先从两人身份对等、各自承担一份工作来理解比肩。',
'同伴既能相互支持，也可能在意见相左时各执己见。是否存在竞争，还取决于双方争取的是不是同一份资源。',
'甲日主在年干又见甲，年干甲为比肩。若只在寅中藏甲，仍可查到比肩，但要区分藏干与明透。日主本身不算额外多出的一位同伴。'],
劫财:[
'手足、朋友、合伙与资源分配',
'常与比肩合看兄弟姐妹、同辈和伙伴。部分取法将不同性别的手足配给劫财。现代举例也可用合伙人来说明共同承担和分配。',
'名字里的“劫”容易让人只想到损失。读现实场景时，先观察谁和谁共用一笔钱、一段时间或一个名额，合作和竞争都可能出现。',
'几位朋友合租工作室，一同承担租金和设备费，又要商量利润按什么比例分。这里最值得观察的是共同投入之后的分配问题。',
'有人分担时可以动员更多资源。分工或边界不清时，同样的关系也可能表现为争执或冲动承诺。',
'甲木见乙为劫财。甲、乙都可克土，碰到同一份土财时，可以讨论分配。只有乙木出现，不能直接推出破财或朋友不可靠。'],
食神:[
'子女取象、技艺、日常表达与享受',
'传统女命论子女常从食伤入手，取“我生者”的意思。不同古籍对子女性别和辈分另有分法。学习时可以先记住养育和创造这层联系。',
'把学到的东西转化成可供别人使用的成果，例如写教程、做饭、带新人、展示工艺，都能帮助理解食神的输出与分享。',
'把一项复杂实验整理成清晰的操作说明，让下一届同学按步骤成功复现。这既有自己的产出，也包含让别人受益的意味。',
'从容练习有助于把技巧做熟。若只顾过程舒适，也可能不断推迟交付。两种表现都需要具体情境才能讨论。',
'甲见丙为食神，丙又能生戊土偏财。例如从技能到作品，再到作品出售，可以借来理解“食神生财”。看到丙、戊两个字并不保证收入。'],
伤官:[
'子女取象、创作、质疑与改进',
'一些传统女命取法将伤官和食神一起用于子女议题。古籍还有借伤官指祖母等读法，须先看作者采用的六亲系统。',
'同样是输出，伤官的教学例子常突出表达差异、指出漏洞、挑战现成办法。文章评论、设计改造和辩论都可拿来对照。',
'发现旧流程会遗漏一类数据后，你公开说明问题，给出修订方案，并用实验比较两种结果。这里着重看质疑如何变成具体改进。',
'直言有助于发现问题。若只指出别人的错误而不给证据，沟通也容易受阻。食神与伤官的分界最终仍依阴阳判断。',
'甲见丁为伤官，见辛为正官。丁火克辛金，因此传统上会讨论“伤官见官”。再查印能否制伤、财能否通关，不能见到丁辛就断官非。'],
偏财:[
'父亲、外部资源、项目与调配',
'常见六亲法以偏财取象父亲。以甲日主为例，正印癸水取母亲，戊土是癸水的正官，同时又是甲木的偏财。这是传统亲属关系的一种推导。',
'可以联想到家庭提供的物质支持、临时项目、跨团队的人脉和可调度的资金。用偏财讲一笔资源怎样被组织起来，更容易理解其含义。',
'组织一次校内活动，有人联系赞助，有人借场地和设备。把分散的资源协调到一起，是偏财常用的生活例子。',
'灵活调配资源可能带来机会，也可能出现承诺太多、账目不清。偏财这个名称并不意味着意外收入或投资收益。',
'甲木见戊土为偏财。戊在天干可以直接看见，在辰、戌等地支也有根。论父亲时还要分清六亲取象与宫位，不能把每个戊都解释成父亲。'],
正财:[
'传统男命的妻子、家庭收支与日常经营',
'传统男命常以正财取象妻子。这里保留古籍的用语，便于对照阅读。现实伴侣关系需要结合双方经历来理解，也不能用星的数量推算婚姻次数。',
'正财常用来联想经常性收入、家庭预算、按约交付的报酬，以及维护已有资源所需的责任和投入。',
'按月分配房租、交通和日常开销，分别留出学习预算和应急资金。可用这类持续管理的任务理解正财与日常经营的联系。',
'规划细致有助于维持稳定。若过于拘泥账面，也可能忽略时间、体验或合作的价值。固定工资只是一个例子。',
'甲木见己土为正财。甲己又符合天干五合的配对。正财回答它对日主是什么关系，五合回答这两个天干怎样配对，两条信息应分别记录。'],
七杀:[
'传统子女取象、竞争、压力与决断',
'部分传统男命取法以七杀指儿子，也有将官杀合看子女的做法。旧式女命论伴侣时也会参考官杀，不能用这些标签认定某段关系的性质。',
'七杀也叫偏官，常用突发任务、严格考核、竞争性选拔和时间压力来举例。读这种取象时，重点观察一个人有哪些应对条件。',
'比赛临时更改验收标准，团队只有两天完成调整。可把额外要求看作七杀的压力，把改进方案或导师的帮助分别放到食神、印星的关系里分析。',
'目标明确时压力可以促成行动。要求过高而支持不足时，也容易仓促和紧张。不能从七杀这个词推出伤灾或疾病。',
'甲木遇庚金为七杀。丙火克庚金，可查食神制杀。庚金生壬水、壬水生甲木，可查杀印相生。两条路径的条件不同，先列出实际存在的字。'],
正官:[
'传统女命的丈夫、职责、规范与职位',
'传统女命常借正官指丈夫，部分男命六亲表又用正官指女儿。前者讨论配偶，后者讨论子女，阅读时先弄清古籍正在谈哪种关系。',
'规则明确的职务、被授予的责任、学校制度、合同要求和考核标准，都可作为正官在生活里的例子。',
'担任班长后，需要按制度安排值班，公开收支并按时交材料。这里的关键是职位附带了清楚的责任和约束。',
'明确标准可以帮助协作。过度担心不合规定，也可能让人不敢作决定。看到正官并不能推断一个人会担任什么职务。',
'甲见辛为正官，见庚为七杀。若辛又生癸、癸再生甲，便可沿官印相生来读。十神的正偏由阴阳关系决定，不是对人品的评价。']
};
const godOrder=Object.keys(tenNotes);
const stemFor=(d,n)=>[...G].find(g=>god(g,d)===n);
const detailNotes={};
function addNote(name,label,text){(detailNotes[name]??=[]).push([label,text])}
function addLines(label,lines){
  for(const line of lines.trim().split('\n')){
    const [name,txt]=line.split('|');if(!entries.has(name))throw Error('Missing term '+name);
    addNote(name,label,txt)
  }
}
put('四柱入门','六亲','古籍中以命主为中心讨论的亲属关系。','十神由日干与其他天干的关系算出，六亲则是古人给这些关系附加的亲属象征。常见取法用正印指母亲、偏财指父亲。夫妻与子女的配法还会受古籍所设定的性别与家庭角色影响。','甲日主见癸，水生木、阴阳相异，先定正印。问家庭照料时可联想到母亲，问学习时则可联想到师长。换一个问题，五行关系没有变化，取象的重点会变。','正印 偏印 偏财 正财 正官','母亲 父亲 亲属 父母 子女');
put('四柱入门','宫位','以年、月、日、时的位置讨论人生议题。','常见读法把年柱联系到家族背景，月柱联系到成长环境和父母手足，日支联系到配偶，时柱联系到子女或后期成果。这类位置分工与十神的五行计算属于两层信息。','若甲日主的时干是癸，按十神癸仍为正印。放在时柱，可以讨论照料或教育怎样延伸到下一代，不能把子女宫和母亲取象直接画等号。','六亲 年柱 月柱 日柱 时柱','夫妻宫 子女宫 父母宫');
put('四柱入门','取象','从生克关系延伸到人物、事物和生活场景。','先选问题，再选与问题有关的象。每个十神都能对应多种情境。这里所写的生活显化是帮助记忆的场景，没有经过科学验证的预测效力。','正印的共同线索是生助。谈亲属可以想到母亲，谈学习可以想到老师，谈办事可以想到提供资格证明的文书。三者不必同时出现。','十神 六亲 宫位','显化 象义');
for(const [key,[tag,family,scene,caseText,contrast,combo]] of Object.entries(tenNotes)){
  const t=entries.get(key);t.tag=tag;t.alias+=' '+tag;
  t.related=[...new Set([...t.related,'六亲'])];
  addNote(key,'六亲取象',family);addNote(key,'生活中的显化',scene);addNote(key,'举个例子',caseText);
  addNote(key,'换个角度看',contrast);addNote(key,'与其他字一起看',combo)
}


addLines('放进命盘怎么读',`
四柱|试着横着读一次天干，找出哪些关系在盘面上直接可见。再竖着读每一柱，检查下方的支能否给上方的干提供根。最后观察各柱之间的合冲，避免只看一个字就下结论。
年柱|传统宫位常把这里联系到祖辈、家庭早期环境和家族传承。例如年柱出现印星时，可把长辈提供的教育与照顾列为阅读线索。具体由谁提供、程度如何，不能由年柱单独决定。
月柱|月支先提供时令信息，之后才讨论传统宫位。有的书从这里看父母或兄弟姐妹，有的更强调成长、求学环境。月令是时间信息，宫位是延伸解释，两种读法可以并存。
日柱|把日干和日支分开。日干是确定十神的基准，日支在传统宫位中常称夫妻宫。夫妻宫里的藏干可能是印、比或其他十神，无须恰好等于传统的配偶星。
时柱|时柱常用于讨论子女、后辈以及后期完成的成果。出生时间若只记得“大约九点”，可分别排辰、巳两盘，比较变化的时干、藏干和组合，不宜把不确定的信息当作定论。
日主|日主是计算起点。比如甲日主与乙日主都属木，但十神里的正偏会互换。学习时可以打开十神速查，切换日主再观察同一个庚金所属的行。
天干|按甲乙、丙丁、戊己、庚辛、壬癸五对记忆。阳干和阴干只标示分类，不能拿阴阳代替强弱。某个阴干若当令又有根，也可能比失令的阳干更有力。
地支|同一个“子”出现在年柱可联系生肖，在月柱要查节令，在时柱要查时间段。遇到跨日的子时，还需先核对排盘工具采用的换日约定。
主星|先把日干写在纸上，再分别连向年干、月干和时干，逐一算十神。若某个十神在主星行没有出现，继续展开藏干检查。只数第一行，很容易遗漏地支所藏的关系。
藏干|可用“藏了什么、有没有透出、能否作根”三个问题检查。例如辰中乙木若不透，仍可以讨论它给甲木提供的同类根。余气也不能直接当成一个固定百分比。
十神|记忆时按偏印、正印开始，接着看比劫、食伤、财星和官杀。每对先判断五行方向，再比较阴阳。读人物关系时再查六亲，例如正印可取母亲，偏财可取父亲。
纳音|在命盘里纵向取同一列的干支，合起来查一个名称。两柱纳音同属金，也可能分别是海中金和剑锋金。排日主、十神和表面五行数量时，无须把纳音再加一次。
星运|星运这一行也叫十二长生。横向比较四支时日干保持不变。即使某一格显示帝旺，也要结合月令、根气和其他天干再讨论全局强弱。
空亡|按本表时，先看当前一柱所属的旬。若书上写“以日柱查空亡”，则要拿日柱对应的两个空支去对照其他柱。查法不同，会得到不同的标记。
真太阳时|以成都约东经 104 度为例。经度校正约慢 64 分钟，再叠加当天的均时差。若钟表时间在 23 时附近，校正后可能回到亥时，日柱是否也变要看换日设置。
阴阳|同一对天干如果互换观察方向，十神也会变化。例如以甲看癸是正印，以癸看甲却是伤官。练习时先写“谁是我”，再看谁生谁、谁克谁。
五行|可按木、火、土、金、水围成一圈。顺着走一步是我生，走两步是我克。反向一步是生我，反向两步是克我。这样可以先推关系，再核对十神的正偏。
天干五合|读甲己相合时，可把两项信息并列。甲日主见己，先定己为正财，再记甲己成对。讨论合作、牵制或化土，都要说明为何采纳某一种解释。
地支六合|常见生活类比是双方建立联结，也可能互相牵制。若一个支同时与两处支有合，先逐对标明位置。不能据此直接推断感情或合作结果。
六冲|“动”是常见取象，可用原安排受到另一项要求冲击来理解。分析时先列出两支所在地，再比较季节和根气。冲不等于某一方从命盘里消失。
六害|有的书以彼此妨碍来解释害。可以联想本来已有合作安排，又出现与原约定不兼容的要求。实际查盘只确认组合，不能据此认定有人在背后使坏。
六破|可借原有组合出现缺口来理解“破”的字面。因为各派采用程度不一，做命例笔记时最好单独标注，别把它与六冲各记一分再加总。
三合|先找中心的子、午、卯、酉，再查同组的另外两支是否齐全。原局有寅午、大运有戌时，应写成“大运补齐寅午戌”，保留时间层次。
三会|看三会时可直接翻节气表找连续的三个月。寅卯辰是春季三个月，辰虽属土仍在这一组里。会局出现并不会改变辰原有的藏干表。
三刑成组|传统取象有时借“刑”谈约束和反复磨合。先标记三支是否齐全，再看其中有无冲合重叠。不能把同一组三支推成确定的疾病或官非。
子卯刑|把子和卯按两种方法各读一次。按五行看，子水生卯木。按地支关系表看，子卯相刑。一个讲五行生克，一个讲特定配对，不必强行只留一条。
自刑|“重复、反复”可作为记忆线索。例如重复修改同一份作品是一种生活类比。实际排盘只检查指定支的重复，同一地支出现两次不能用来诊断心理状态。
合化|先在笔记里写下“相合”，再写支持化神和阻碍化神的条件。若仍有争议，可同时保留“合而不化”和“化”的两种读法，比较对后续通根和取用的影响。
月令|春季木当令时，甲木得到季节支持。接着比对两张盘，一张有多处庚辛申酉，另一张有水木帮扶。两张都得令，最后的强弱判断仍可能不同。
旺相休囚死|月令的旺衰表以季节为参照，十二长生以天干与地支的配对为参照。两表给出的字眼很像，但查表的问题不同，不能相互替换或重复计分。
通根|把年、月、日、时四个支分别列成四行，标出根在哪个藏干。根与天干是否同柱、是否当令、根所在的支又与谁相冲，都比只写“有根”更有信息。
透干|透干可理解为从藏干表走到天干行。若地支有两处寅而天干只有一丙，记录“一丙透出、两处有根”即可。不要因此把天干丙计算成两个。
虚透|先查同类根，再查有没有印生。失根与失去一切帮助是两件事。无根但得生、无根又被制的两种情况，应当分别记录。
得地|给所有根标上本气或其他藏干，再看其中是否有冲合。例如两寅一申，不能把申冲寅理解成简单减掉一个寅，仍要看哪两支相邻、谁占月令。
得势|把印比、食伤、财、官杀分别圈出，再找关系路径。例如财可生官杀，也可能被比劫所克。出现次数相同，两张命盘里的作用仍可能不同。
身强|“身”在这里指日主。身强只描述日主和其他字的相对力量，不能推到体力、健康或成功概率。读到偏强后，可以追问哪些字能泄、耗、克，以及它们是否有根。
身弱|失令时先找根与印比，这是判断普通身弱和从弱的分界之一。印比虽然少，若有根且能作用，仍需把它算进来。身弱也不能用来评价现实中的意志力。
从强|建议把正反证据分两栏。正面写得令、印比多且有根。另一栏逐一写财、官杀、食伤在哪里、是否有根、是否被制。有力的反例比数量多少更值得注意。
从旺|与从强对读时先确认书中定义。任氏更突出比劫极旺，有的现代教材则把两者合并讲。读古籍命例时，可先保留原名，再在旁边写对应的现代用法。
从弱|确定是否顺从一方后，还要说明顺从的对象。财星集中、官杀集中、食伤成势所讨论的路径不同。遇到混杂局面，可以先保留判断，不必强行归类。
食神制杀|可借“用专业能力回应压力”来记。比如验收要求提高，团队用具体设计解决问题。这个例子只帮助理解克制路径，实际判格还要看食神和七杀能否同时发挥作用。
杀印相生|可以借“通过学习和训练承接要求”来理解。与食神制杀对照，一条是火克金的直接制约，另一条是金生水、水生木的转化。这里以甲木日主为例。
大运|先抄下第一步大运的交运日，再往后排。界面按年份列出十年范围，同一个公历年可能包含前后两步大运。若问某一天，需再按实际交运日期分段。
流年|把原局、大运和流年用三行记录。原局有寅和午、某流年出现戌时，写明戌来自流年。这样就不会把临时出现的组合误记为原局一直具备的条件。
`);
const scenes=[
'沿着一个方向生长。可以想象从零搭建课程框架、先确定主干再补充枝节。若只顾向上延伸，也需要有人提醒检查根基。',
'顺应周围条件寻找支点。像小组讨论中根据对方反馈调整表达，再把零散意见串成可行的计划。',
'把信息照亮给更多人看。公开演示、向全班讲解一个概念，都适合帮助记忆这种外放的取象。',
'围绕一小块地方持续照明。比如夜里反复校对一段文字，或者用一对一讲解帮人跨过一个难点。',
'先把结构稳住。像确定团队边界、守住时间安排，在变动中维持共同依据。过于固定时也可能难以调整。',
'把条件整理得适合生长。像备好实验材料、记录每个人的进度，让一件事有持续推进的条件。',
'在原材料上作取舍。比如删去不必要的步骤、作出明确选择。这个比喻强调决断，不能据此认定一个人强硬。',
'注意成品的细节与尺度。比如检查零件公差、核对论文引文，重点在精细校正。',
'把各处来水汇成主流。跨团队整合资料、让信息在不同部门流动，可以用来帮助记忆壬水的取象。',
'把支持分散到细小之处。像长期积累读书卡片，或留意同伴没说出口的疑问，重在细微和持续。'];
[...G].forEach((g,i)=>{
 const k=g+wu(g);addNote(k,'生活取象',scenes[i]);
 addNote(k,'换成这个日主试算',godOrder.map(n=>stemFor(g,n)+'为'+n).join('，')+'。这些是相对'+g+'日主的十神关系，看到其他日主时需要重算。');
});
const seasonal=['冬至在子月，常取深冬潜藏、静中有动的意象。子时跨过午夜，出生在这一时段尤其要确认换日规则。','丑在冬末，常用寒土中保留种子的画面来记。丑的本气虽为土，里面还藏癸水和辛金。','立春后草木初展，传统取象重在开始与伸展。一个寅同时藏木火土，可以顺着木生火、火生土的路线读。','仲春草木舒展，常以枝叶繁茂来记。卯中只藏乙，甲日主见卯仍有同类根，十神却是劫财。','辰在暮春，传统上称水库。记忆时可以想湿土中留水的画面。辰的本气仍是戊土，不能把整支都当水。','巳是夏初，常取热力逐渐显露的意象。巳中有庚，提醒读盘时不能只看表面属火便漏掉金。','午在仲夏，时辰涵盖正午。用日照强烈来记火势，同时留意午中还有己土，未必只有火这一种关系。','未在夏末，传统称木库。想象土中保留草木的根，便于记住未中乙木。遇到未时不能直接当作纯木。','申从立秋起，传统常以收敛、整理来记。申中庚金、壬水并见，可以查金生水的路径。','酉在仲秋，本气为辛金。常借收成后的筛选、分级来记。酉藏一辛，遇卯时先查卯酉冲。','戌是秋末的土，传统称火库。入秋之后火藏于内的画面，能帮助记住戌中丁火。','亥从立冬起，常以收存、孕育来记。亥中壬水与甲木同在，所以甲木见亥时既能讨论生助，又能查根。'];
[...Z].forEach((z,i)=>{
 const k=z+wu(z);addNote(k,'节令与取象',seasonal[i]);
 const group=['申子辰','巳酉丑','寅午戌','亥卯未'].find(v=>v.includes(z)),season=['寅卯辰','巳午未','申酉戌','亥子丑'].find(v=>v.includes(z));
 addNote(k,'怎样查组合','先查另外两支是否齐全。'+z+'参加的三合为'+group+'，三会为'+season+'。再查看月令和有无其他冲合，不能直接把整支改成合局的五行。');
});
const ways=['筹划新项目、搭建框架、让一个想法发芽','把想法讲给别人、做公开展示、调动气氛','承接具体事务、分配物资、维护共同基础','确定标准、划分边界、删减多余步骤','收集信息、建立联系、寻找替代路径'];
[...W].forEach((w,i)=>addNote(w,'生活取象','用'+ways[i]+'来联想'+w+'的象征意义。例如把一个项目分成构思、呈现、落实、检验和信息回流五步，就能看到同一件事里存在多种取象。命盘中某行较少，并不表示本人不具备对应的能力。'));
const stageImages=['种子第一次露出嫩芽。可以用刚学会一项基础操作来理解，已有起点，还有成长空间。','幼苗刚移栽，对光照和水分敏感。用初次尝试、不断调整来理解，不宜直接引申成感情判断。','新芽长成能辨认的形态。可以类比零散笔记第一次整理成一篇完整文章。','开始独立承担任务。临官也常称禄地，读到“甲禄在寅”时可以回到这一格查证。','事物发展到充分展开的阶段。好比一个项目进入最繁忙的交付期，既有动能也会消耗资源。','高峰过后节奏放缓。可联想从扩张转向维护，同一个项目仍在继续，工作重点已有改变。','传统以这个字比喻生长力进一步减退。可以用资源投入减少后的修整期理解，不能视作疾病信号。','用上一段任务结束来记。它表示循环中的一个相位，下一步仍会转入墓、绝、胎、养，和现实生死无关。','完成阶段性工作，把资料归档保存。古书也有“库”的说法，是否能取用还需另看条件。','旧阶段的延续性降到很低，新的办法还没形成。可以联想旧方案停用、新方案待定的间隙。','下一轮刚有雏形。比如脑中已有选题，还没有形成具体的研究计划。','为下一轮积蓄条件。可以联想收集资料、做小样和试验，随后进入长生。'];
U.CHANG_SHENG.forEach((name,i)=>addNote(name,'怎样理解这个阶段',stageImages[i]));
const naKeys=['藏于水下，突出未显露的状态','热气聚在炉内，突出集中与加工','树木成林，借群体成势来取象','道路边的土，借通行和承载来记','经锻造显出锋芒，借成形和分辨来记','远处可见火光，火源在山体之后','沿着沟涧流动，借狭窄的水道来记','堆筑为城，借边界和防护来记','取金属在熔炼中渐成形的画面','枝条低垂而柔韧，借顺势摆动来记','水从地下冒出，重点放在源头','泥土烧成瓦片，借遮蔽风雨来记','雷电顷刻发亮，重在突然显现','寒季仍有青色，借耐久来记','源流不断，重点在持续','散在砂中，要筛选才能看清','山脚近处的火光，照见的范围有限','平野中的树，借周围开阔的环境来记','涂在墙面，借附着和修饰来记','金属压成极薄的一层，借延展与装饰来记','有限范围内的灯火，借照明与接续来记','从天空降下的雨，取滋润四方之意','人来人往的驿道，借联结各地来记','由原料制成饰品，重在精工细作','古人以桑柘养蚕，借培育和供给来记','支流合成较大的溪流，借汇聚来记','沙土混合，借颗粒和疏松来记','取日光普照的画面，重在覆盖范围','开花后结出多籽的果实，重在积累成果','众流归海，借广大与包容来记'];
naKeys.forEach((txt,i)=>{
 const k=U.NAYIN[U.JIA_ZI[2*i]],w=k.slice(-1);
 const all=[...entries.values()].filter(t=>t.cat==='三十纳音'&&t.name.endsWith(w)).map(t=>t.name);
 const other=all[(all.indexOf(k)+1)%all.length];
 addNote(k,'同一五行怎样区分',k+'与'+other+'的纳音都属'+w+'。前者'+txt+'，后者'+naKeys[U.JIA_ZI.findIndex(z=>U.NAYIN[z]===other)/2]+'。这些画面用来辨认名称，不能据以推断职业或际遇。');
 entries.get(k).related.push(other);
});


const moreCats=['十二长生','三十纳音'];
const tips={
'十神':'先从生我的印星开始。每一组先列阴阳相同者，再列相异者。点击任一词条，查看六亲、生活取象与本盘位置。',
'十二长生':'辅助读法 · 以日干为起点，对照每一柱的地支。命盘里的「星运」行采用这套表。「病」「死」等名称比喻阶段变化，不能用来预测身体状况或寿命。',
'三十纳音':'辅助读法 · 六十甲子每两柱共用一个纳音名，所以共有三十种。查纳音用整柱，查日主用日干。例如甲子纳音为海中金，日主仍是甲木。'
};
const nameByCat=cat=>cat+(moreCats.includes(cat)?' · 辅助':'');
function locationNote(key){
  const stem=stemFor(state.dm,key),listed=[],hidden=[];
  state.p.forEach(([g,z],i)=>{
    if(i!==2&&g===stem)listed.push(titles[i][0]+'干'+g);
    const j=hide(z).indexOf(stem);
    if(j>=0)hidden.push(titles[i][0]+'支'+z+'的'+['本气','中气','余气'][j]+stem)
  });
  const intro=(state.example?'示例盘':'当前盘')+' · '+state.p.join('　');
  return '<div class="placement"><small>'+intro+'</small><p>日主'+color(state.dm)+wu(state.dm)+'，见'+color(stem)+wu(stem)+'为'+key+'。</p><p><span>天干</span>'+(listed.join('、')||'未透出')+'</p><p><span>藏干</span>'+(hidden.join('、')||'四支未藏此干')+'</p>'+(key==='比肩'?'<small>日主本身不重复计入比肩。</small>':'')+'</div>';
}
function extraReading(t){
 if(t.roles)return patternChart(t);
 const {cat,name}=t;
 if(cat==='十神')return locationNote(name);
 if(cat==='十二长生'){
   const z=[...Z].find(z=>stage(state.dm,z)===name);
   const places=state.p.flatMap(([,v],i)=>v===z?[titles[i]]:[]);
   return '<div class="placement">按本盘日主'+color(state.dm)+wu(state.dm)+'查，遇'+color(z)+'为'+name+'。'+(places.length?'查看星运行的'+places.join('、')+'。':'本盘四支没有'+z+'。')+'</div>';
 }
 if(cat==='三十纳音'){
   const cols=state.p.flatMap((pair,i)=>U.NAYIN[pair]===name?[titles[i]+pair]:[]);
   return '<div class="placement">'+(cols.length?'本盘的'+cols.join('、')+'对应'+name+'。':'本盘四柱未见'+name+'。')+'本盘日柱为'+pair(state.p[2])+'，日主为'+color(state.dm)+wu(state.dm)+'，日柱纳音为'+U.NAYIN[state.p[2]]+'。</div>';
 }
 return ''
}
const classic='https://zh.wikisource.org/zh-hans/';
function readingSource(t){
  let links=[];
  if(t.roles)links=[['三命通會/卷五','《三命通会》卷五'],['三命通會/卷六','《三命通会》卷六']];
  if(t.cat==='十神'||['六亲','取象','宫位','十神'].includes(t.name))links=[['淵海子平大全','《渊海子平·六亲》'],['三命通會/卷五','《三命通会》卷五']];
  else if(t.cat==='十二长生'||t.name==='星运')links=[['三命通會/卷二','《三命通会》卷二 · 五行寄生十二宫']];
  else if(t.cat==='三十纳音'||t.name==='纳音')links=[['三命通會/卷一','《三命通会》卷一 · 纳音取象']];
  else if(['从旺','从强','从弱'].includes(t.name))links=[['滴天髓闡微','《滴天髓阐微·从象》']];
  return links.length?'<div class="sources">延伸阅读　'+links.map(([path,name])=>'<a href="'+classic+path+'" target="_blank" rel="noreferrer">'+name+' ↗</a>').join('　')+'</div>':''
}
function readArticle(t){
 const notes=detailNotes[t.name]||[];
 const accent=t.cat==='十神';
 const stage=moreCats.includes(t.cat);
 const head='<span class="badge">'+nameByCat(t.cat)+'</span><p class="lead">'+t.brief+'</p>';
 const blocks=notes.map(([heading,txt])=>'<section class="exegesis"><h3>'+heading+'</h3><p>'+txt+'</p></section>');
 const sample='<div class="box"><b>读盘示例</b><p>'+t.example+'</p></div>';
 const intro=accent?'<p class="tag">'+t.tag+'</p>':'<p>'+t.body+'</p>';
 const foot=accent?'<p class="note">六亲沿用传统称谓，各家配法有差异。生活例子用来理解取象，不能据此推断个人经历。</p>':'';
 const path=t.path?'<div class="pathway"><small>甲木日主示意</small><strong>'+t.path+'</strong></div>':'';
 return '<article class="reader">'+head+path+intro+(accent?blocks.slice(0,2).join(''):'')+sample+extraReading(t)+(accent?blocks.slice(2):blocks).join('')+foot+(stage?'<p class="note">'+tips[t.cat]+'</p>':'')+readingSource(t)+'</article>';
}
function openTerm(key){
  const t=entries.get(key);if(!t)return;
  const list=isLibrary()&&visibleTerms.includes(t)&&$('query').value.trim()?visibleTerms:allTerms.filter(v=>v.cat===t.cat);
  const pos=list.indexOf(t);
  let reading=readArticle(t);
  reading+='<div class="seeAlso">'+t.related.map(x=>ref(x)).join('')+'</div>';
  reading+='<div class="row paging">'+(pos>0?ref(list[pos-1].name,'← '+list[pos-1].name):'<span></span>')+'<button class="link" id="browse">'+(isLibrary()?'回到目录':'查看资料库')+'</button>'+(pos<list.length-1?ref(list[pos+1].name,list[pos+1].name+' →'):'<span></span>')+'</div>';
  popup(t.name,reading);
}
function lookupTable(d){
 return '<div class="quick"><label>切换日主　<select id="guideDay">'+[...G].map(g=>'<option value="'+g+'" '+(g===d?'selected':'')+'>'+g+wu(g)+'</option>').join('')+'</select></label><p class="note">同、异表示阴阳同异。点十神名称看详解，词条中的本盘位置以已排命盘为准。</p><table><thead><tr><td>十神</td><td>天干</td><td>关系</td><td>常见取象</td></tr></thead><tbody>'+godOrder.map((n,i)=>{
 const g=stemFor(d,n);
 return '<tr><td>'+ref(n)+'</td><td>'+color(g)+wu(g)+'</td><td>'+rel[index(d,g)]+' · '+(i%2?'异':'同')+'（'+effects[index(d,g)]+'）</td><td>'+tenNotes[n][0].split('、').slice(0,2).join('、')+'</td></tr>';
 }).join('')+'</tbody></table></div>';
}


// 组合的读法和盘上能查到的字分开。下方只核对十神的出现位置。
const patternRows=[
['杀印相生','七杀生印，印生日主。','七杀 印星','庚金 → 壬水 → 甲木','庚为七杀，壬为偏印。庚金一面克甲木，一面能生壬水。若壬水能再生甲木，就有了借印化杀的读法。','先查七杀是否有力，日主是否需要印来承接。再看印有没有根、离日主多远。财星若一边生杀、一边克印，原来的生助路径可能受阻。','把两组字并排看。甲见庚壬，金生水、水生木。若换成庚丙，丙火直接克庚金，读法转向食神制杀。','接到严格的验收要求后，导师带你学习规范并反复训练，最后能独立完成任务。这里用外部要求记七杀，用传授与训练记印。','印星包括正印和偏印。只见庚和壬，尚不能断定印足以化杀，更不能据此推断职务。','食神制杀 官印相生 财破印','煞印相生 印化杀 杀印相随 化杀生身'],
['官印相生','正官生印，印生日主。','正官 印星','辛金 → 癸水 → 甲木','辛为正官，癸为正印。正官对甲木有约束，也能通过生印给日主带来支持。','看官是否清楚有力、印能否承接、日主是否需要这份生扶。若伤官制官、财星克印，分别检查哪一段受影响。','甲见辛癸是官印的例子。换辛为庚，金生水的方向依旧，庚对甲却是七杀，名称也要改。','接手班级财务工作，学校规定报账流程，又提供培训与模板。职责是官的取象，培训和书面依据是印的取象。','官印同见不能直接推成升职。若讨论官印是否流通，要说明官如何生印、印如何生身。','杀印相生 财官印相生 伤官见官','官生印 印绶护身'],
['食神制杀','食神克七杀，以制约应对克身之力。','食神 七杀','丙火 克 庚金','甲木生丙火，庚金克甲木，而丙火又能克庚金。甲木有了用所生之火制约庚金的路径。','先查日主能否生食神，再比食神与七杀的根气。杀弱而食强可能制得过多。偏印制食，或食神转去生财、财又生杀，都要另看。','命例 A 的庚申、戊寅、甲辰、丙寅，庚坐申，丙在寅中有根。戊土也透出，因此丙克庚和丙生戊、戊生庚两条关系都要记。','项目验收突然加严，团队用一套可验证的设计解决难题。用具体成果回应压力，便于记住这里的“制”。','和杀印相生相比，关键看中间那个字怎样作用。食神直接克杀，印则承接杀所生之气。','杀印相生 枭神夺食 财滋杀','食神制煞 食制杀 食神驾杀'],
['伤官佩印','印星制约伤官，同时生助日主。','伤官 印星','癸水 克 丁火，癸水 生 甲木','甲见丁为伤官，见癸为正印。丁火由甲木所生，癸水既能生甲，又能制丁。','常见讨论从伤官有力、日主泄气较多开始。还要查印是否有根，能否护身，以及财星有没有克印。','若丁火强而甲木需要支持，可考虑癸水的双重作用。若丁火本就微弱、水势很强，就要追问继续制火是否有益。','你提出一项大胆的改进方案，老师要求补上理论、实验和引文。伤官可比作表达与质疑，印可比作知识和规范。','伤官佩印也写作伤官配印。看到印和伤官同时出现，先辨明谁强谁弱，不宜直接论成格。','伤官生财 伤官见官 财破印','伤官配印 伤官用印 印制伤官'],
['食神生财','食神所代表的五行生助财星。','食神 财星','甲木 → 丙火 → 戊土','丙为食神，戊为偏财。木生火、火生土，可以从日主一路读到财星。','看日主能否持续生食神，食神是否得力，财星是否有承接条件。再查偏印是否制食、比劫是否分财。','甲见丙戊和甲见丙己，都可以先查食神生财。前者是偏财，后者是正财，财星的阴阳不同。','将熟练的手艺整理成课程，再将课程交付给学员。可以用制作过程记食神，用交换所得记财。','食神和财星都是相对日主的名称。路线上多了一次相生，不能直接推出收入高低。','伤官生财 枭神夺食 财生官','食伤生财 食神生偏财 食神生正财'],
['伤官生财','伤官所代表的五行生助财星。','伤官 财星','甲木 → 丁火 → 己土','甲日主生丁火伤官，丁火再生己土正财。观察角度是表达或创造怎样接到资源上。','检查伤官是否有力，财星能否承接，以及日主能否承受泄耗。印若制伤，需判断输出路径还剩多少。','甲见丁己，丁火生己土。若丁旁边只有癸水，先看到的就是印制伤官，不能把两种读法混在一起。','指出旧产品的缺点、设计替代方案，最后把方案交付给客户。强调从质疑到成果的过程。','与食神生财的五行方向相同。甲见丙是食神，见丁才是伤官，区分依据是阴阳关系。','食神生财 伤官佩印 伤官见官','食伤生财 伤官用财'],
['财生官','财星生正官，观察资源怎样支持职责。','财星 正官','己土 → 辛金','甲见己为正财，见辛为正官。甲木克土，土又生金，金能克甲。','正官需要生助时，先查财星是否有力，再看日主是否能承担官的约束。财星受比劫制约时，生官的条件也会变化。','甲见己辛，己生辛。把辛换成庚，同是土生金，但目标从正官换成了七杀。','社团获得经费后能够设立正式岗位，同时要承担预算和审计责任。可用资源与职责的衔接理解财生官。','财旺生官里的“旺”需要另外判断。仅见财官二字，还不能说财旺。','财滋杀 官印相生 财官印相生','财旺生官 财官相生 财生正官'],
['财滋杀','财星生七杀，也称财生杀。','财星 七杀','戊土 → 庚金','对甲木来说，戊土是偏财，庚金是七杀。戊生庚，会增加七杀得到的支持。','第一步分清杀本来偏轻还是偏重。第二步看食神是否制杀、印是否化杀。财既能生杀又能克印，这两条关系要合看。','甲见戊庚壬，先记戊生庚、庚生壬，同时还要记戊克壬。三字排成一条线，可能漏掉财印之间的制约。','承接更大的项目带来更多预算，也带来更紧的期限和更高的要求。用同一件事记住资源和压力的联动。','财滋弱杀与杀重再得财生的判断条件不同，不能把二者归为同一结果。','财生官 杀印相生 食神制杀','财生杀 财滋弱杀 财滋七杀 财生七杀 财滋煞'],
['财官印相生','财生官、官生印、印生日主。','财星 正官 印星','己土 → 辛金 → 癸水 → 甲木','以甲日主为例，己正财、辛正官、癸正印依次相生。把长路径拆成财生官和官印相生两段更容易读。','每个字都要查根气与位置，再检查有没有跳过中间环节直接相克的关系。尤其要注意财克印。','甲见己辛癸，土生金、金生水、水生木都成立于五行关系上。若辛金很弱，单独看己土克癸水的作用也很重要。','经费支持岗位，岗位带来培训，培训又提升承担工作的能力。三个环节各有不同的作用。','财官印俱全只回答三类十神有没有出现。相生是否通畅，要逐段核对。','财生官 官印相生 财破印','财官印俱全 财官印流通 财官印三全'],
['伤官见官','伤官与正官相遇，有相克关系。','伤官 正官','丁火 克 辛金','甲见丁为伤官，见辛为正官。丁火克辛金，传统命书据此讨论表达与约束的关系。','查正官是否为局中所需，伤官有多强，再看印制伤或财通关的路径。透干相邻和深藏支中要分开记录。','甲见丁辛，又有己土时，除丁克辛外还可考察丁生己、己生辛。能否通关取决于己土的条件。','提出新方案与原有流程产生冲突。若补上验证材料、按程序申请变更，冲突就可能有其他处理方式。','仅凭名称不能断官非。伤官见正官和食神见七杀虽然都可能是火克金，十神配对不同。','伤官佩印 伤官生财 食神制杀','伤官克官 伤官见正官'],
['枭神夺食','偏印克食神，重点看食神是否受损。','偏印 食神','壬水 克 丙火','甲见壬为偏印，见丙为食神。壬水能克丙火。传统上在食神有用而受压制时，才进一步讨论“夺食”。','先查食神是否承担泄秀、生财或制杀的作用，再看偏印是否有力。财星制偏印、食神另有根时，需要重新衡量。','甲见壬丙戊，壬克丙，戊也能克壬。若只看前两个字，会漏掉财星对偏印的牵制。','不断搜集新资料、改换研究方法，反而挤占了完成作品的时间。借这个反差记忆输入对输出的影响。','偏印出现不等于枭神夺食。若丙火本来过盛，水的制约还可能有别的作用。','食神生财 食神制杀 财破印','偏印夺食 枭印夺食 枭夺食 倒食'],
['财破印','财星克印星，重点看印的作用是否受损。','财星 印星','己土 克 癸水','甲木以水为印、以土为财。土能克水，所以财星可能影响印对日主的生助。','先说明本局为什么需要印。再查财印是否直接相克、官杀能否通关，以及印有无其他根源。','甲见己癸，先记正财克正印。若另有辛金，可再查己生辛、辛生癸是否有足够支持。','为了增加兼职时数，挤掉了培训和复习时间。可以借这个例子理解两项需要之间的取舍。','若印过重而需要制约，传统上也有财制印的读法。财印相见不能直接推出与父母的关系。','伤官佩印 杀印相生 财官印相生','财坏印 贪财坏印 财克印 财制印'],
['比劫夺财','同类与日主共同克财，观察财如何分配。','比劫 财星','甲木、乙木 同克 戊土','甲日主再见甲是比肩，见乙是劫财。木能克土，多处木同时对土财产生作用。','不能把日主自身重复计为比肩。先查额外的比劫有多少根气，再看财星强弱、是否有食伤泄木生财或官杀制比劫。','甲见乙戊，乙可克戊。若丙火也有力，又能形成木生火、火生土的路径。','合伙人共同完成项目，结算时需要谈清各自投入与分成。合作和竞争都可能出现在这类场景里。','财多而日主弱时，也可能需要同类帮助承担。不能只看见劫财就推断损失。','食神生财 财生官 身弱','比劫争财 群比争财 群劫争财 比劫分财'],
['官杀混杂','正官和七杀同时出现，需分清主次。','正官 七杀','辛金、庚金 同克 甲木','甲日主见辛为正官、见庚为七杀。二者同属金，对甲木都有制约作用。','分辨两者是都透干有根，还是一透一藏、力量悬殊。再看有无合去、制约或印星转化。不同流派对“混杂”的门槛有差异。','甲见庚辛，若乙又透出，可考察乙庚合对七杀的影响。能否论去杀留官，不能只凭乙庚两个字。','一边要遵循长期制度，一边要处理突发要求。先排出主次，再看两套要求是否真的冲突。','官杀同见是可查的现象，混杂到何种程度需要判断。不能由此推断个人品行或婚姻。','官印相生 杀印相生 天干五合','官煞混杂 官杀并见 官杀混见 去杀留官'],
['食伤泄秀','日主生食伤，以输出疏导偏旺的同类之气。','食伤','甲木 → 丙火或丁火','甲木生丙火食神或丁火伤官。传统上把日主有余力、所生食伤又能发挥作用的情形称为泄秀。','先找日主得令、得地或得势的依据，再查食伤有无根气、是否被印星过度压制。身弱时继续泄气要另论。','甲木有寅卯为根，天干见丙。若再见有力的戊土，可以从泄秀进一步看食神生财。','长期积累的知识终于写成教程、做成作品或讲给他人听。重点在表达本身，是否换来报酬另行讨论。','只见一个食神或伤官，无法自动判断已经泄秀。这里尤其需要核对日主的强弱。','身强 食神生财 伤官生财','食神泄秀 伤官泄秀']
];
const patternFamilies={印星:['正印','偏印'],财星:['正财','偏财'],比劫:['比肩','劫财'],食伤:['食神','伤官']};
for(const [name,brief,parts,path,body,condition,example,scene,caution,links,alias] of patternRows){
 const roles=parts.split(' '),names=roles.flatMap(r=>patternFamilies[r]||[r]);
 entries.delete(name);
 put('常见命局',name,brief,body,example,links+' '+names.join(' '),alias+' '+parts);
 const t=entries.get(name);t.roles=roles;t.path=path;
 detailNotes[name]=[['怎么看是否成立',condition],['生活取象',scene],['容易误判的地方',caution]];
 for(const x of names){
    const e=entries.get(x);
    if(!e.related.includes(name))e.related.push(name);
 }
}
tips['常见命局']='这里收录常见的十神组合。以甲木为例学看生克，再对照自己的四柱查位置。盘中出现相关十神，还要结合月令、根气和制化判断是否成格。';
function patternChart(t){
 const lines=t.roles.map(role=>{
   const choices=patternFamilies[role]||[role],spots=[];
   state.p.forEach(([g,z],i)=>{
      if(i!==2&&choices.includes(god(g)))spots.push(titles[i][0]+'干'+color(g)+'（'+god(g)+'）');
      hide(z).forEach(x=>{if(choices.includes(god(x)))spots.push(titles[i][0]+'支'+z+'藏'+color(x)+'（'+god(x)+'）')});
   });
   return '<div class="found"><b>'+role+'</b><span>'+(spots.length?spots.join('、'):'四柱天干和藏干中未见')+'</span></div>'
 }).join('');
 return '<div class="placement"><small>'+(state.example?'示例盘':'当前盘')+' · '+state.p.join('　')+'</small><p>以'+color(state.dm)+wu(state.dm)+'为日主查位置</p>'+lines+'<p class="note">这里只核对原局中的字，不含大运和流年，也不自动判定成格。</p></div>'
}


const allTerms=[...entries.values()],categories=['全部',...new Set(allTerms.map(t=>t.cat))];
let selected='全部',visibleTerms=[],savedY=0;
// A reproducible reading aid, not a measured strength or a traditional fixed scoring system.
// Scope of the model: relations are computed; interpretations are conditional.
// Each pillar supplies at most one branch per element, even with repeated stems.
const familyNames = ['比劫','食伤','财星','官杀','印星'];
const depthNames = ['本气','中气','余气'];
const showPlace = x => x.loc + color(x.g);
const placesOf = xs => xs.map(showPlace).join('、');
const topicStar = x => showPlace(x)+'（'+ref(x.name)+'）';
const topicStars = xs => xs.map(topicStar).join('、');
const branchName = x => titles[x.i][0]+'支'+color(x.z);
const elementRoot = (r,x) => r.families[x.type].roots;
const isCore = x => x.depth <= 0;
const roleMatches = (x,role) => (patternFamilies[role]||[role]).includes(x.name);

function chartRelations(r) {
  const links=[];
  for (const a of r.branches) {
    for (const b of r.branches.slice(a.i+1)) {
      const kinds=branchLinks(a.z,b.z).filter(k=>k!=='同支');
      if (kinds.length) links.push({a,b,kinds});
    }
  }
  const groups=[];
  for (const [kind,list] of [['三合',trines],['三会',seasons]]) {
    for (const group of list) {
      const members=[...group.slice(0,3)];
      if (members.every(z=>r.p.some(pillar=>pillar[1]===z))) {
        groups.push({kind,members,element:group[3],type:(W.indexOf(group[3])-W.indexOf(wu(r.dm))+5)%5});
      }
    }
  }
  const joins=[];
  r.p.forEach(([g],i)=>r.p.forEach(([other],j)=>{
    if (i<j && formsPair(stemPairs,g,other)) {
      joins.push({i,j});
    }
  }));
  return {links,groups,joins};
}

function readStructure() {
  const {p,dm}=state;
  const positions=[];
  function add(i,g,depth) {
    const z=p[i][1],type=index(dm,g);
    const loc=titles[i][0]+(depth<0?'干':'支'+z+'藏');
    positions.push({i,g,z,depth,loc,name:god(g),type,help:type===0||type===4});
  }
  p.forEach(([g,z],i)=>{
    if (i!==2) add(i,g,-1);
    hide(z).forEach((h,n)=>add(i,h,n));
  });
  const sky=positions.filter(x=>x.depth<0);
  const branches=positions.filter(x=>x.depth===0);
  const ordered=[...sky,...branches,...positions.filter(x=>x.depth>0)];
  const families=familyNames.map((name,type)=>{
    const all=ordered.filter(x=>x.type===type);
    const visible=all.filter(x=>x.depth===-1);
    const roots=all.filter(x=>x.depth>=0);
    const main=roots.filter(x=>x.depth===0);
    return {name,type,all,visible,roots,main,first:all[0],
      core:all.filter(isCore), grounded:Boolean(visible.length && roots.length)};
  });
  const month=p[1][1],base=branches[1].g,season=branches[1].type;
  const r={dm,p,month,base,season,positions,sky,branches,families,
    root:families[0].roots,main:families[0].main,resources:families[4].all,
    support:sky.filter(x=>x.help),other:sky.filter(x=>!x.help),
    axis:['月令同气','月令泄身','日主耗力','月令克身','月令生身'][season]};
  Object.assign(r,chartRelations(r));
  r.clashes=r.links.filter(x=>x.kinds.includes('相冲'));
  r.clashed=new Set(r.clashes.flatMap(x=>[x.a.i,x.b.i]));
  for (const f of families) {
    f.exposed=f.visible.filter(x=>f.roots.some(y=>y.g===x.g));
    f.unopposed=f.main.filter(x=>!r.clashed.has(x.i));
  }
  Object.assign(r,strengthReading(r));
  r.patterns=matchPatterns(r);
  r.trade=r.patterns.filter(x=>['食神生财','伤官生财'].includes(x.name))
    .sort((a,b)=>Number(b.connected)-Number(a.connected)||b.shown-a.shown||a.distance-b.distance);
  return r;
}

function rootDescription(r,x) {
  const xs=elementRoot(r,x);
  if (!xs.length) return '四支无同五行根';
  const exact=xs.filter(y=>y.g===x.g);
  const other=xs.filter(y=>y.g!==x.g);
  const describe=ys=>ys.map(y=>branchName(y)+'藏'+color(y.g)+'（'+depthNames[y.depth]+'）').join('、');
  return [exact.length?'同字透出，根在'+describe(exact):'',other.length?'同五行根见'+describe(other):''].filter(Boolean).join('。');
}
function sharedRootNotes(r) {
  return r.families.filter(f=>f.visible.length>1 && f.roots.length).map(f=>
    placesOf(f.visible)+'共用'+f.roots.map(branchName).join('、')+'的'+wu(f.first.g)+'根，按地支计 '+f.roots.length+' 处。').join('');
}
// 两柱的联系用实际相处对象描述。优先列出涉及的两支，再说作用。
const pillarMatters={
  '01':['父母和其他长辈','家庭规矩、照护分工'],
  '02':['伴侣和家中长辈','探亲、居住安排'],
  '03':['你和家中长辈','照护责任与个人长期规划'],
  '12':['父母和伴侣','居住选择、家庭决策'],
  '13':['你和父母','今后去向、家庭责任'],
  '23':['你和伴侣','共同生活和长期发展']
};
const branchEffects={
  六合:'较容易取得共识，宜保留各自的决定空间',
  相冲:'容易出现意见分歧，宜先明确各自底线',
  相害:'容易因顾虑没说开而产生误解，宜直接说明需求',
  相破:'容易出现约定反复、分工落空的情况，变动时宜及时沟通'
};
const stemEffects={
  '02':'钱和人情容易互相牵制，合伙前宜谈清分配',
  '03':'容易在同伴情面和岗位职责之间为难，办事宜守边界',
  '13':'个人表达容易受管理要求约束，宜争取明确的自主空间',
  '14':'师长指导有助于提升专业表达，也要防止依赖认可而迟迟不动手',
  '24':'短期回报和长期学习容易争用精力，宜留出稳定的进修时间',
};

const groupEffects=[
  '同辈合作和竞争更值得关注，宜事先明确分工与利益归属',
  '表达、创作和专业输出是重点，宜控制同时承担的任务量',
  '资源和收支安排是重点，宜量力承接业务，避免过度承诺',
  '工作责任和考核压力更值得关注，宜明确自己的权限和期限',
  '师长支持和学习积累是重点，宜听取有经验者的建议，也要保留独立判断'
];
const stemMatters=['同伴关系','专业表达','收入与资源','岗位责任','学习与师长支持'];
function relationNotes(r) {
  const rows=[];
  const add=(fact,impact)=>rows.push('<p><b>'+impact+'。</b><br><span class="subtle">'+fact+'</span></p>');
  for (const {a,b,kinds} of r.links) {
    const [people,subject]=pillarMatters[String(a.i)+b.i];
    const impact=kinds.map(kind=>branchEffects[kind]).join('，但也');
    let fact=branchName(a)+'与'+branchName(b)+kinds.join('、')+'，本气分别为'+a.name+'、'+b.name+'。';
    if (kinds.includes('相冲')) {
      const roots=[a,b].filter(x=>x.help);
      if (roots.length) fact+=roots.map(x=>branchName(x)+'为'+familyNames[x.type]+'本气根').join('，')+'，受冲后生扶力度有变数。';
    }
    add(fact,people+'在'+subject+'上'+impact);
  }
  for (const g of r.groups) {
    const fact=g.members.join('')+g.kind+g.element+'，按'+g.element+'取象，涉及'+familyNames[g.type]+'。';
    add(fact,groupEffects[g.type]);
  }
  const jointEffects=new Map();
  for (const {i,j} of r.joins) {
    const a=r.p[i][0],b=r.p[j][0];
    const name=k=>k===2?'日主':god(r.p[k][0]);
    const fact=titles[i][0]+'干'+color(a)+'（'+name(i)+'）与'+titles[j][0]+'干'+color(b)+'（'+name(j)+'）五合'+
      (j===i+1?'，两干相邻。':'，两干隔柱。');
    const types=[i,j].filter(k=>k!==2).map(k=>index(r.dm,r.p[k][0])).sort();
    const impact=types.length===1?'个人选择容易受'+stemMatters[types[0]]+'牵动，宜保留自主决定的余地':
      stemEffects[types.join('')];
    if (!jointEffects.has(impact)) jointEffects.set(impact,[]);
    jointEffects.get(impact).push(fact);
  }
  for (const [impact,facts] of jointEffects) add(facts.join(''),impact);
  if (!rows.length) return '<p>原局未见五合、六合、六冲、六害、六破或完整三合三会。</p>';
  return '<div class="reality">'+rows.join('')+'</div>'+
    '<p class="subtle">以上按柱位和十神取象，合会保留原藏干，未自动按合化处理。</p>';
}

const forceAdvice={
  正印:'多听取师长和贵人的建议，主动争取专业指导，重要决定自己把关。',
  偏印:'重视有专长的前辈和不同思路，避免反复推敲而拖延行动。',
  比肩:'善用同辈互助，分工后给对方独立处理的空间。',
  劫财:'朋友之间宜分清人情与利益，合伙前谈清责任和分配。',
  食神:'宜长期打磨一项专长，保持稳定产出，避免过度消耗精力。',
  伤官:'保留独立见解，注意进言的时机和分寸，少用指责的语气。',
  正财:'重视稳定收入和履约能力，先安排固定开支再承诺额外负担。',
  偏财:'留意外部合作机会，先确认对方能兑现的条件，量力投入。',
  正官:'争取职责清楚的岗位，主动了解考核标准，避免权责失衡。',
  七杀:'分清任务轻重，遇到超出权限的压力宜尽早争取支持。'
};
function branchForces(r) {
  const labels=['比劫帮身','食伤泄身','财星耗身','官杀克身','印星生身'];
  return '<div class="forceRows">'+[4,0,3,1,2].map(type=>{
    const f=r.families[type];
    const evidence=f.all.map(x=>showPlace(x)+'（'+x.name+
      (x.depth>=0?'·'+depthNames[x.depth]:'')+'）').join('、');
    const names=[...new Set((f.core.length?f.core:f.all).map(x=>x.name))];
    const advice=names.map(name=>forceAdvice[name]).join('');
    return '<div><b>'+labels[type]+'</b><span>'+
      (advice?'<strong>'+advice+'</strong><br>':'')+
      '<span class="subtle">'+(evidence||'原局未见')+'</span></span></div>';
  }).join('')+'</div>';
}


// Qualitative screen. Compare distinct sources of support, not counts of stems.
// "mixed" is an unresolved judgment, not a numeric balance score.
function strengthReading(r) {
  const [peers,output,wealth,office,study]=r.families;
  const seasonHelps=r.branches[1].help;
  const backing=[peers,study],drains=[output,wealth,office];
  const roots=backing.flatMap(f=>f.main);
  const reliable=f=>f.unopposed.length>0;
  const supported=backing.some(reliable);
  const anchored=side=>side.some(f=>f.grounded && reliable(f));
  const stableRoot=reliable(peers);
  const dominant=side=>side.some(f=>f.core.length && f.type===r.season && f.grounded);
  const intact=backing.some(f=>f.grounded && f.roots.some(x=>!r.clashed.has(x.i)));
  const core=[...r.sky,...r.branches];
  const pure=core.every(x=>x.help),bare=core.every(x=>!x.help);
  const challenged=roots.length && !supported;
  const competingGroup=r.groups.some(g=>[0,4].includes(g.type)!==seasonHelps);
  let direction='mixed',reason='';
  if (pure || bare) {
    direction=pure?'strong':'weak';
    reason=pure?'年、月、时干与四支本气全属印比。':'年、月、时干与四支本气全落在食伤、财星或官杀一侧。';
  } else if (competingGroup) {
    reason='月令本气与成组地支分别支持不同方向。合会能否改变原来的作用，需要另查。';
  } else if (seasonHelps) {
    if (anchored(drains) && (!stableRoot || !intact)) {
      reason='月令虽生扶，另一侧也有明见且通本气根的天干。日主自身的本气根或印比接应仍有争议。';
    } else if (stableRoot || anchored(backing)) {
      direction='strong';
      reason='月令生扶，'+(stableRoot?'又有未逢六冲的同类本气根。':'印比在天干可见，地支又有未逢六冲的本气支持。');
    } else reason='月令有助，但日主自身缺少未逢冲的本气根，地支和天干的支持还不足以单定偏强。';
  } else if (stableRoot && anchored(backing) && !anchored(drains)) {
    direction='strong';
    reason='月令虽不助身，日主另有未逢冲的本气根，天干印比也有本气根接应。克泄耗一侧未见同样的接应。';
  } else if (!stableRoot && !anchored(backing) && (drains.some(reliable) || dominant(drains))) {
    direction='weak';
    reason='月令'+['同气','泄身','耗身','克身','生身'][r.season]+'，'+
      (r.main.length?'同类本气根均逢六冲。':'四支没有同类本气根。')+
      (challenged?'能生扶的地支本气也都逢冲，支持程度存疑。':'印比缺少明干与未逢冲本气根的共同支持。');
  } else {
    reason='月令指向克泄耗，地支根气或天干印比又有接应。两侧证据并存，暂不指定强弱。';
  }
  const special=pure||bare;
  const contrary=r.positions.filter(x=>x.depth>0 && x.help!==pure);
  const focus=pure?'从旺、从强':'从弱';
  const exception=special?'可对照'+focus+'。'+(contrary.length?'反向藏干有'+topicStars(contrary)+'，要先查它们能否起作用。':'未见反向藏干，仍要核对特殊格局的条件。'):'';
  const counter=direction==='strong'?drains:backing;
  const key=counter.flatMap(f=>f.visible.length?f.visible:f.main);
  const contrast='生扶见'+topicStars(core.filter(x=>x.help))+'。克泄耗见'+topicStars(core.filter(x=>!x.help))+'。';
  const note=key.length?'另一侧有'+topicStars(key)+'。'+(counter.some(f=>f.grounded)?'其中有天干通根，不能只看月令。':'还要查这些字能否得到接应。'):'反向作用要再查中余气和岁运。';
  const conflicts=r.clashes.filter(({a,b})=>a.help||b.help).map(({a,b})=>
    branchName(a)+'与'+branchName(b)+(b.i===a.i+1?'相邻相冲':'隔柱相冲'));
  const hinge=challenged?conflicts.join('、')+'。本页保留受冲的根，但不视作稳固支持。若按完整根气看，旺衰判断可能改变。':'';
  const trace=r.families.filter(f=>f.grounded).map(f=>f.name+'见于'+placesOf(f.visible)+'，同五行根在'+f.roots.map(branchName).join('、')).join('。');
  const tendency=direction==='mixed'?'旺衰待定':direction==='weak'?'初判身偏弱':pure&&r.main.length?'初判身偏旺':'初判身偏强';
  return {direction,tendency,special,trigger:reason,hinge,
    caveat:exception || (direction==='mixed'?contrast:note),
    trace:trace?trace+'。':'年、月、时三干均未见同五行根。'};
}

function previewReading(){
  const r=readStructure();
  return '<button type="button" class="peek" data-tab="4"><span><strong>'+color(r.dm)+wu(r.dm)+'日主 · '+r.month+'月</strong><span>'+r.tendency+'</span></span><b>查看命局解析 →</b></button>';
}
function shapeOfChart(r) {
  const month=r.branches[1];
  const out=r.sky.filter(x=>x.g===month.g);
  const others=r.sky.filter(x=>x.g!==month.g && hide(month.z).includes(x.g));
  const line=out.length?'本气'+month.g+'在'+placesOf(out)+'同字透出。':
    (month.g===r.dm?'本气与日干相同。':'月令本气未透。')+(others.length?'月支另有藏干在'+topicStars(others)+'透出。':'');
  const header=r.month+'月本气为'+month.name;
  return '<h2>'+color(r.dm)+wu(r.dm)+'日主 · '+header+' <span class="outlook">'+r.tendency+'</span></h2>'+
    profileReading(r)+'<p>'+line+sharedRootNotes(r)+'</p>';
}

// 性格、思路和优势取月令，外在做法取可见的天干。组合的影响单列在第四节。
const traitReadings={
  正印:{nature:'温和谨慎，重视信任与安全感',mind:'习惯先理清原理，再结合前人的经验判断',action:'愿意听取师长意见，做事讲求准备充分',strength:'善于吸收、归纳和传授知识',risk:'容易依赖认可，独立决断偏慢'},
  偏印:{nature:'敏锐内敛，独立意识较强',mind:'喜欢从细节和反常之处追究原因',action:'习惯独自钻研，倾向自己验证结论',strength:'观察细致，能从不同角度找到解法',risk:'容易过度推敲，影响行动和沟通'},
  比肩:{nature:'自主性强，看重平等和个人空间',mind:'重视亲身经验，倾向自己作判断',action:'愿意独当一面，希望掌握自己的进度',strength:'有主见，做事有持续性',risk:'坚持己见时容易忽略不同意见'},
  劫财:{nature:'好胜，重义气，参与意识强',mind:'对机会和竞争敏感，决策较快',action:'善于召集同伴，愿意主动争取资源',strength:'行动力强，能调动身边的人',risk:'容易因人情承诺过多，忽略利益边界'},
  食神:{nature:'随和耐心，重视生活品质和做事节奏',mind:'偏重实践，习惯从反复尝试中总结规律',action:'乐于分享经验，愿意把成果反复打磨',strength:'能把复杂内容讲清楚，擅长稳定产出',risk:'节奏被打乱时容易拖延，处理冲突偏慢'},
  伤官:{nature:'有主见，表达直接，对不合理的要求较敏感',mind:'习惯先找漏洞，再想更有效的办法',action:'倾向主动提出异议，争取改进空间',strength:'善于发现问题，表达和创新意识强',risk:'容易急于纠正别人，忽略对方的感受'},
  正财:{nature:'务实稳健，重承诺和确定性',mind:'重视投入、回报和可持续性',action:'倾向先定预算和期限，再按计划执行',strength:'善于管理细节，履约意识强',risk:'容易过于计较眼前得失，调整计划偏慢'},
  偏财:{nature:'灵活外向，重视人情和机会',mind:'善于把人脉、资源与需求联系起来',action:'愿意主动牵线，同时推进几件事',strength:'善于协调资源，适应变化快',risk:'容易分散精力，对后续成本估计不足'},
  正官:{nature:'自律稳重，在意责任和声誉',mind:'先看规则、职责和后果，再做取舍',action:'做事有章法，重视交代与承诺',strength:'可靠、有秩序，适合统筹进度',risk:'容易给自己过高要求，遇到变化时顾虑较多'},
  七杀:{nature:'果断好强，对压力和竞争敏感',mind:'习惯先判断风险和轻重缓急',action:'遇到压力会主动承担，倾向迅速作决定',strength:'执行力强，能迅速抓住重点',risk:'容易长期紧绷，急于求成时耐心不足'}
};

// 组合同时说明可发挥的优势和容易遇到的阻力。
const combinationReadings={
  杀印相生:['善于把压力转化为学习动力，适应高要求的环境','缺少指导时容易独自扛下过多责任'],
  官印相生:['学习有章法，能把专业知识用到管理与执行中','容易过分依赖既有规范和外部评价'],
  食神制杀:['临场较沉着，善于凭专业能力化解压力','任务过多时，容易因持续消耗而失去耐心'],
  伤官佩印:['有独立见解，善于用知识和证据支撑自己的判断','对依据要求高，遇到质疑容易反复争辩'],
  食神生财:['擅长把熟练技能转为稳定的产品或服务','容易低估持续交付所需的时间和精力'],
  伤官生财:['市场敏感度较高，善于把改进思路转化为商业价值','容易频繁改变方向，忽略成本与收尾'],
  财生官:['善于统筹资源，有承担管理职责的倾向','容易接下超出权限和精力的责任'],
  财滋杀:['机会意识强，在竞争和期限压力下行动较快','容易高估承受力，机会越多越难兼顾'],
  财官印相生:['重视专业积累，善于协调资源、职责与学习机会','容易同时追求回报、职位和资历，分散精力'],
  伤官见官:['独立判断强，善于发现制度或流程中的问题','直言批评时，容易和管理者产生分歧'],
  枭神夺食:['钻研细致，擅长探索少见的思路','思虑过重时，容易影响表达、动手和持续产出'],
  财破印:['重视实际回报，善于判断知识的应用价值','短期收益容易挤占长期学习和积累的时间'],
  比劫夺财:['擅长借助同伴力量争取机会','人情与利益混在一起时，容易出现分配争议'],
  官杀混杂:['对规则和紧急要求都较敏感，适应不同管理方式较快','多方要求不一致时，容易顾此失彼'],
  食伤泄秀:['表达欲强，善于把积累转化为作品或成果','兴趣过多时，容易分散精力，影响完成度']
};

function verdict(label,point) {
  return '<p><span class="subtle">'+label+'</span>　<b>'+point+'。</b></p>';
}
function profileReading(r) {
  const month=r.branches[1];
  const main=traitReadings[month.name];
  const leading=r.patterns.find(m=>m.connected && m.monthly);
  const visible=leading?.found.find(x=>x.depth<0) ||
    r.sky.find(x=>x.name!==month.name && elementRoot(r,x).length) ||
    r.sky.find(x=>x.name!==month.name) || r.sky[0];
  const behavior=traitReadings[visible.name];
  const strength=main.strength;
  const risk=behavior.risk;
  const basis='性格、思路和优势取月令'+month.name+'，行为与不足取'+topicStar(visible)+'。'+
    (leading?'第 4 节详见'+ref(leading.name,neutralNames[leading.name]||leading.name)+'。':'');
  return '<div class="reality">'+
    verdict('性格特点',main.nature)+verdict('思维方式',main.mind)+verdict('行为表现',behavior.action)+
    verdict('主要优势',strength)+verdict('潜在不足',risk)+
    '<p class="subtle">'+basis+'</p></div>';
}


const neutralNames={枭神夺食:'偏印与食神相见',财破印:'财印相见',比劫夺财:'比劫与财相见',官杀混杂:'官杀同见'};

function patternChecks(r,name,found) {
  const [peers,skill,money,duty,study]=r.families;
  const blocks=[],rescues=[];
  const add=(test,note)=>{if(test) blocks.push(note)};
  const help=(test,note)=>{if(test) rescues.push(note)};
  const hidden=found.filter(x=>x.depth>0);
  if (hidden.length) blocks.push(topicStars(hidden)+'只在中余气中找到。');
  const unsupported=found.filter(x=>x.depth<0 && !elementRoot(r,x).length);
  if (unsupported.length) blocks.push(placesOf(unsupported)+'在地支无同五行根。');
  for (const f of new Set(found.map(x=>r.families[x.type]))) {
    if (f.main.length && !f.unopposed.length) {
      const roots=f.main.map(branchName).join('、');
      blocks.push(f.name+'的本气根在'+roots+'，逢冲后支持可能减弱。');
    }
  }
  const weak=r.direction==='weak';
  const clear=name=>r.positions.some(x=>x.name===name && isCore(x));
  switch(name) {
    case '杀印相生': case '官印相生': case '伤官佩印':
      add(money.grounded || money.main.length,'财星有根或居本气，财克印可能削弱印的作用。');
      help(study.grounded,'印在天干可见，地支有同类根。');
      if (name==='伤官佩印') {
        add(!weak,'尚未确立日主需要印来扶身。');
        add((found[0].i!==1 || found[0].depth!==0) && !skill.grounded,'伤官未得月支本气，食伤也缺少明干与根气的接应。');
      }
      break;
    case '食神制杀':
      add(weak,'身偏弱，制杀同时也泄身。');
      add(clear('偏印'),'另见偏印，需看是否制食。');
      break;
    case '食神生财': case '伤官生财':
      add(weak,'日主偏弱，食伤泄身、财星耗身，承受力有限时容易顾此失彼。');
      add(r.direction==='mixed','旺衰未定，能否任财仍有分歧。');
      add(study.grounded,'印星有根，印制食伤可能减弱生财的力量。');
      help(found[0].i===found[1].i,'食伤和财在同一柱。');
      break;
    case '财生官': case '财滋杀':
      add(weak,'财又生官杀，要看日主能否承受。');
      help(study.grounded,'印星有根，有化官杀生身的条件。');
      break;
    case '财官印相生':
      add(!duty.grounded,'官星这一环缺少明干与根气的接应。');
      add(money.grounded && study.grounded,'财印各有根，还要检查财印相克。');
      break;
    case '伤官见官':
      help(study.grounded,'有印制伤的可能。');
      help(money.grounded,'有财承接食伤、转生官星的可能。');
      break;
    case '枭神夺食':
      help(money.grounded,'财可制印，可能减轻食神所受的制约。');
      add(!skill.grounded,'食伤缺少明干和根气的共同支持，单凭相克难定夺食。');
      break;
    case '财破印':
      help(duty.grounded,'官杀有根，可能在财印间通关。');
      add(!weak,'需先说明印为何是此局所需。');
      break;
    case '比劫夺财':
      add(weak,'身偏弱，比劫还可能帮身任财。');
      help(skill.grounded || duty.grounded,'可查食伤引泄或官杀制比劫。');
      break;
    case '官杀混杂':
      add(!found.every(x=>x.depth<0),'官杀未同时见于天干。');
      help(found.some(x=>x.depth<0 && r.p.some(([g],i)=>i!==x.i && formsPair(stemPairs,x.g,g))),
        '官杀中有天干参与五合，作用可能受牵制。');
      break;
    case '食伤泄秀':
      add(!peers.unopposed.length,'日主缺少未受冲的同类本气根。');
      add(study.grounded,'另有印制食伤的可能。');
      break;
  }
  return {blocks,rescues};
}
function matchPatterns(r) {
  const result=[];
  for (const [name] of patternRows) {
    if (name==='食伤泄秀' && r.direction!=='strong') continue;
    const entry=entries.get(name);
    const choices=entry.roles.map(role=>r.positions.filter(x=>roleMatches(x,role)));
    if (choices.some(list=>!list.length)) continue;
    // Compare equivalent placements by visibility and distance. Never use this
    // ordering to infer strength or a person's attributes.
    const combinations=choices.reduce((sets,list)=>sets.flatMap(set=>list.map(x=>[...set,x])),[[]]);
    const options=combinations.map(found=>{
      const shown=found.filter(x=>x.depth<0).length;
      const secondary=found.some(x=>x.depth>0);
      const distance=Math.max(...found.map(x=>x.i))-Math.min(...found.map(x=>x.i));
      const monthly=found.some(x=>x.i===1 && x.depth===0);
      const connected=shown>0 && !secondary && (distance<=1 || monthly || shown===found.length);
      return {found,shown,secondary,distance,monthly,connected};
    });
    options.sort((a,b)=>Number(b.connected)-Number(a.connected)||Number(a.secondary)-Number(b.secondary)||
      b.shown-a.shown||Number(b.monthly)-Number(a.monthly)||a.distance-b.distance);
    const best=options[0];
    const {blocks,rescues}=patternChecks(r,name,best.found);
    result.push({name,...best,blocks,rescues});
  }
  return result.sort((a,b)=>Number(b.monthly)-Number(a.monthly)||b.shown-a.shown||a.distance-b.distance);
}

function patternLine(m) {
  const title=neutralNames[m.name]||m.name;
  const [strength,risk]=combinationReadings[m.name];
  const facts=[...m.rescues,...m.blocks].join('');
  const placement=m.shown===m.found.length?'天干可见':m.monthly?'含月支本气':'天干与地支本气相见';
  return '<section class="combo"><div class="row">'+ref(m.name,title)+'<small>'+placement+'</small></div>'+
    '<p><strong>'+strength+'。</strong>'+risk+'。</p>'+
    '<p class="subtle">'+topicStars(m.found)+'。'+facts+'</p></section>';
}
function patternReport(r) {
  const matches=r.patterns.filter(m=>m.connected);
  const extra=matches.slice(2);
  const fold=extra.length?'<details class="patternGroup"><summary>展开其余 '+extra.length+' 组取象</summary>'+
    extra.map(patternLine).join('')+'</details>':'';
  const indirect=r.trade.length && !r.trade[0].connected;
  const trade=indirect?'<p class="checkReason"><b>专业能力有变现空间，收入稳定性还要看客户和交付能力。</b>　'+tradeEvidence(r)+'</p>':'';
  let lead=matches.slice(0,2).map(patternLine).join('');
  if (!matches.length && !indirect) {
    const x=r.sky.find(y=>elementRoot(r,y).length)||r.sky[0];
    const trait=traitReadings[x.name];
    lead='<p><b>'+trait.strength+'。</b>'+trait.risk+'。</p><p class="subtle">本盘未筛出天干与本气相接的组合，取'+topicStar(x)+'单看。</p>';
  }
  return lead+fold+trade+'<button type="button" class="link" id="jumpFromReport">对照资料库中的全部组合 →</button>';
}

const imbalances=[
  {
    effect:'比劫偏重时，容易坚持己见，合作中要防争权争利',
    remedy:'宜用食伤引泄或官杀制比劫。把竞争心用在专业成果上，合作先分清权限。',aids:[1,3]
  },
  {
    effect:'食伤泄身过多时，容易想法多、精力分散，后劲不足',
    remedy:'印可生身制食伤，宜借助师长指导，集中精力完成重点任务。食神若兼制杀，制食过度也会削弱制杀的作用。',aids:[4]
  },
  {
    effect:'财星耗身过多时，容易因求财或人情负担透支精力',
    remedy:'比劫能帮身任财，印能生身。宜借助可靠同伴分担责任，给专业积累留出时间。财克印时尤其要兼顾学习。',aids:[0,4]
  },
  {
    effect:'官杀克身过重时，容易紧张，承担超出权限的责任',
    remedy:'印可化官杀生身，宜争取专业指导，明确职责。食神也能制杀，身弱时要兼顾泄身的消耗。',aids:[4,1]
  },
  {
    effect:'印星过重时，容易顾虑多、依赖认可，行动偏慢',
    remedy:'财可制印，宜用实际成果检验判断，减少重复准备。若日主仍需印来生扶，制印不宜过度。',aids:[2]
  }
];

function balanceReport(r) {
  if (r.special) {
    const focus=r.direction==='strong'?'印比集中，宜防过度依赖熟悉的人和方法。':'克泄耗集中，宜防任务和承诺超过承受力。';
    return '<p><b>'+focus+'</b></p><p>'+r.caveat+'特殊格局与普通扶抑的取法有别，暂不指定用神。</p>';
  }
  const sides=r.direction==='mixed'?[[0,4],[1,2,3]]:r.direction==='strong'?[[0,4]]:[[1,2,3]];
  return sides.map(side=>{
    const items=r.families.filter(f=>side.includes(f.type) && f.core.length);
    items.sort((a,b)=>Number(b.type===r.season)-Number(a.type===r.season)||
      Number(b.grounded)-Number(a.grounded)||b.main.length-a.main.length);
    const chosen=r.direction==='mixed'?items.slice(0,1):items.filter(f=>f.grounded || f.main.length);
    return chosen.map(f=>{
      const {effect,remedy,aids}=imbalances[f.type];
      const support=aids.map(t=>{
        const h=r.families[t];
        if (!h.all.length) return '原局未见'+h.name+'。';
        const hit=h.roots.filter(x=>r.clashed.has(x.i));
        return h.name+'见'+placesOf(h.all)+'。'+(hit.length?hit.map(branchName).join('、')+'逢冲。':'');
      }).join('');
      const condition=r.direction==='mixed'?(side.includes(0)?'若按身强看，':'若按身弱看，'):'';
      return '<section class="balance"><h3>'+condition+effect+'。</h3><p>'+remedy+'</p>'+
        '<p class="subtle">'+f.name+'见'+topicStars(f.core)+'。'+support+'</p></section>';
    }).join('');
  }).join('');
}


function pairingReason(m) {
  if (m.secondary) return m.found.filter(x=>x.depth>0).map(x=>
    x.name+'在'+branchName(x)+'中属'+depthNames[x.depth]).join('，')+'。';
  if (!m.shown) return '相关字都藏于地支。';
  return '两字相隔较远。';
}

function tradeEvidence(r) {
  const m=r.trade[0];
  if (!m) return '原局未同时见到食伤和财星。';
  const [a,b]=m.found;
  const text=topicStar(a)+'生'+topicStar(b)+'。';
  return text+(m.connected?m.blocks.join(''):pairingReason(m)+'这条联系较间接，只作取象。');
}

// 顺序表示本页取象的支持与牵制情况，缺少线索和正反并见都列中间。
const topicLevels=['较有利','看条件','需留意'];
function topic(category,benefit,pressure,opinion,advice,basis) {
  let rank=1;
  if (benefit && !pressure) rank=0;
  if (!benefit && pressure) rank=2;
  return {category,rank,opinion,advice,basis};
}
function topicCard(item,index,topics) {
  const {category,rank,opinion,advice,basis}=item;
  const heading=index===0||topics[index-1].rank!==rank?'<p class="reality">'+topicLevels[rank]+'</p>':'';
  return heading+'<section class="lifeTopic" data-level="'+rank+'"><h3><span>'+category+'</span>'+opinion+'。</h3>'+
    '<p>'+advice+'</p><p class="basis">'+basis+'</p></section>';
}
function familyEvidence(f) {
  if (!f.all.length) return '原局未见'+f.name+'。';
  return topicStars(f.core.length?f.core:f.all)+(f.core.length?'。':'，仅见于中余气。');
}
function allRootsClash(r,f) {
  return f.roots.length>0 && f.roots.every(x=>r.clashed.has(x.i));
}
function educationTopic(r) {
  const [,skill,,,study]=r.families;
  const guided=study.core.length>0;
  const output=skill.core.length>0;
  const inquiry=study.core.some(x=>x.name==='偏印')||skill.core.some(x=>x.name==='伤官');
  const restricted=allRootsClash(r,study);
  const aligned=guided && (study.grounded || study.main.length || output);
  const pressure=restricted || r.patterns.some(m=>m.connected && m.name==='财破印' && !m.rescues.length);
  let opinion,advice;
  if (guided && output) {
    opinion=inquiry?'较适合研究型深造，优势在独立分析和论证':'较适合专业深造，学以致用更能发挥优势';
    advice=inquiry?'宜选允许自主选题、重视论证的方向。要控制研究范围，避免反复推敲影响进度。':
      '宜选课程与实践联系紧密的方向，重视写作、答辩和作品积累。';
  } else if (guided) {
    opinion='适合系统学习，有师长指导时更容易发挥';
    advice='偏重吸收知识，宜加强独立选题、表达和实践能力。';
  } else if (output) {
    opinion='更适合实践型学习，纯理论深造要看自学基础';
    advice='宜选重视动手能力、作品和实际成果的方向，主动补足理论基础。';
  } else {
    opinion='深造方向宜结合已有成绩和学习基础判断';
    advice='印星、食伤在明干和本气中的线索较少，宜先明确目标专业对研究和实践的要求。';
  }
  if (restricted) advice+='印根逢冲，尤其要培养脱离指导后独立推进的能力。';
  if (pressure && !restricted) advice+='财印相克时，要防短期收入挤占学习时间。';
  const basis=familyEvidence(study)+familyEvidence(skill)+(restricted?'印根逢冲。':'')+
    (pressure&&!restricted?'财印相见，财能克印。':'');
  return topic('学业与深造',aligned,pressure,opinion,advice,basis);
}

const jobReadings={
  杀印相生:['适合专业门槛高、有培训支持的岗位','能在压力下学习。长期缺乏指导、只加责任的环境容易消耗精力。'],
  官印相生:['较适合职责明确、重视专业资历的岗位','适合循序积累经验，向专业管理、审核或培训方向发展。'],
  食神制杀:['较适合靠技术和临场判断解决问题的岗位','技术攻关、质量控制和现场协调有发挥空间，宜留足准备时间。'],
  伤官佩印:['较适合研究、分析和方案改进类工作','独立见解与专业积累可以相互支持。缺少自主空间、只要求照办的岗位较难发挥。'],
  伤官见官:['更适合有自主空间的专业岗，过度僵化的管理容易引起摩擦','宜把不同意见落实到事实和改进办法上，少与上级直接争执。'],
  官杀混杂:['更适合汇报关系清楚的岗位，多头管理容易带来压力','宜优先明确最终决策人和考核标准，避免承担互相冲突的职责。']
};
const employmentBySeason=[
  ['适合分工清楚、能独立负责的工作','善用同辈协作，避免反复争夺决定权。'],
  ['适合以技术、表达或创作为主的工作','宜让成果直接体现能力，注意交付节奏。'],
  ['适合业务协调、运营和资源管理','重视实际回报和执行效率，宜把权责与收益讲清。'],
  ['适合目标明确、权责清楚的岗位','行动和责任意识有发挥空间，要注意连续考核带来的压力。'],
  ['适合重视专业积累、研究或带教的工作','擅长吸收整理知识，宜加强独立决策和实际交付。']
];
function workTopic(r) {
  const duty=r.families[3];
  const route=r.patterns.find(m=>m.connected && jobReadings[m.name]);
  const [opinion,advice]=route?jobReadings[route.name]:employmentBySeason[r.season];
  const conflict=r.patterns.find(m=>m.connected && ['官杀混杂','伤官见官'].includes(m.name) && !m.rescues.length);
  const pressure=r.direction==='weak' && duty.grounded;
  const helps=route && !['官杀混杂','伤官见官'].includes(route.name);
  const benefit=route?helps:r.families[r.season].grounded;
  const basis=route?topicStars(route.found)+'。'+route.blocks.join(''):'月令'+topicStar(r.branches[1])+'。';
  const fit=route?.name==='伤官佩印' && allRootsClash(r,r.families[4])?
    '印根逢冲，选择岗位时尤其要了解能否获得持续的专业指导。':'';
  const caution=pressure?'身偏弱又有官杀通根，宜争取足够的人手和权限。':'';
  return topic('就业与事业',benefit,pressure||conflict,opinion,advice+fit+caution,
    basis+(conflict && conflict!==route?topicStars(conflict.found)+'，职责与自主性容易冲突。':'')+
    (pressure?familyEvidence(duty):''));
}
function businessTopic(r) {
  const [peers,skill,money]=r.families;
  const trade=r.trade[0];
  const connected=trade?.connected;
  const weak=r.direction==='weak' && (money.main.length || money.grounded);
  const split=r.patterns.some(m=>m.name==='比劫夺财' && m.connected && !m.rescues.length);
  let opinion,advice;
  if (connected) {
    opinion=trade.name==='食神生财'?'较适合靠专业技能和长期客户经营':'较适合靠创新、专业改进和差异化服务经营';
    advice='宜优先做自己熟悉、能控制交付质量的业务。';
  } else if (trade) {
    opinion='更适合先验证付费需求，再考虑独立经营';
    advice='食伤与财的联系较间接，技术能力能否变成收入，主要看客户需求和持续交付能力。';
  } else if (money.core.length) {
    opinion='可发挥资源协调能力，独立经营还需稳定的产品或服务';
    advice='宜先明确获客、交付和售后分别由谁承担。';
  } else {
    opinion='自主创业的优势不明显，宜先积累专业和客户基础';
    advice='现有取象对经营方向的支持有限，实际选择还要看需求和可承担的成本。';
  }
  if (weak) advice+='身偏弱又见财星有根，尤其不宜同时承接过多业务。';
  if (split) advice+='合伙宜先讲清出资、分账和退出条件。';
  if (allRootsClash(r,money)) advice+='财根逢冲，宜给回款和成本变动留余地。';
  const basis=tradeEvidence(r)+(trade?'':familyEvidence(skill)+familyEvidence(money))+
    (split?familyEvidence(peers):'')+(weak && trade && !connected?familyEvidence(money):'');
  const pressure=weak||split||allRootsClash(r,money)||(connected && trade.blocks.length>0);
  return topic('从商与创业',connected,pressure,opinion,advice,basis);
}


function tiesAt(r,i) {
  const links=r.links.filter(x=>x.a.i===i||x.b.i===i);
  const other=x=>x.a.i===i?x.b:x.a;
  const has=kind=>links.find(x=>x.kinds.includes(kind));
  const clash=has('相冲');
  const friction=has('相害')||has('相破');
  const union=has('六合');
  const evidence=links.map(x=>branchName(r.branches[i])+'与'+branchName(other(x))+x.kinds.join('、')+'。').join('');
  return {clash,friction,union,other,evidence};
}

function partnerTopic(r) {
  const day=r.branches[2],male=state.gender===1;
  const partners=r.families[male?2:3];
  const {clash,friction,union,other,evidence}=tiesAt(r,2);
  const basis='夫妻宫'+color(day.z)+'本气为'+day.name+'。'+evidence+
    (male?'按传统男命取财星。':'按传统女命取官杀。')+familyEvidence(partners);
  let opinion=[
    '适合彼此独立、平等商量的伴侣关系',
    '适合重视交流、愿意回应彼此感受的伴侣',
    '适合生活目标接近、共同承担日常责任的伴侣',
    '适合承诺清楚、能稳定履约的伴侣',
    '重视理解和照顾，适合能给彼此安全感的伴侣'
  ][day.type];
  let advice=[
    '遇到分歧要给彼此保留决定空间，避免争强。',
    '表达关心时宜先倾听，减少直接批评。',
    '宜提前谈清共同开支和家务分配，也要主动表达感受。',
    '对彼此的要求宜具体，避免把责任感变成控制。',
    '宜分清关心与代替对方作决定的边界。'
  ][day.type];
  if (clash) {
    opinion={
      0:'伴侣与长辈的期待容易冲突，宜先明确小家庭的边界',
      1:'父母意见容易影响婚恋决定，适合能共同做主的伴侣',
      3:'长期规划容易挤占陪伴，适合生活节奏相近的伴侣'
    }[other(clash).i];
  }
  if (union) advice+='夫妻宫逢合，重视关系中的配合，也要把自己的需求说清楚。';
  if (friction) advice+='容易因小事积累不满，承诺有变宜及时沟通。';
  // 排序关注当事人需要处理的直接冲突，六合的配合作用仍写在正文中。
  return topic('婚恋与伴侣',union && !clash,clash||friction,opinion,advice,basis);
}

function householdTopic(r) {
  const {clash,friction,union,other,evidence}=tiesAt(r,1);
  const themes=[
    '家中各有主见，适合分工后各自负责',
    '对家人说话容易过直，宜先听完对方的想法',
    '重视实际付出，家庭开支宜共同商量',
    '重视家庭责任，宜避免把规矩变成压力',
    '重视长辈的支持，宜逐步建立自主权'
  ];
  let opinion=themes[r.season];
  if (clash) {
    opinion={
      0:'两代人对家庭规矩容易有分歧，宜减少居中传话',
      2:'家人参与婚恋决定较多时，容易出现立场分歧',
      3:'个人发展与家庭责任容易争用时间，宜提前分工'
    }[other(clash).i];
  } else if (union) {
    opinion={
      0:'家人之间较容易形成共识，也要给不同意见留空间',
      2:'家庭与伴侣较容易相互支持，重要决定宜由双方商定',
      3:'个人发展较易得到家庭配合，宜说清双方期待'
    }[other(union).i];
  }
  const advice=clash||union?themes[r.season]+'。':'家庭大事宜先听取各方意见，再明确谁负责、谁做决定。';
  return topic('家人关系',union && !clash,clash||friction,opinion,
    advice+(friction?'对家人的付出和承诺容易理解不一，宜避免替彼此作主。':''),
    '月柱'+pair(r.p[1])+'，本气为'+r.branches[1].name+'。'+evidence);
}

function parentsTopic(r) {
  const mother=r.families[4].all.filter(x=>x.name==='正印');
  const father=r.families[2].all.filter(x=>x.name==='偏财');
  const early=xs=>xs.some(x=>x.i<2 && isCore(x));
  const ties=r.links.filter(x=>x.a.i===0 && x.b.i===1);
  const union=ties.some(x=>x.kinds.includes('六合'));
  const pressure=ties.some(x=>x.kinds.some(k=>k!=='六合'));
  const disputed=mother.length>0 && allRootsClash(r,r.families[4]);
  const opinion=pressure?'与父母沟通时容易有代际分歧，重要决定宜自己把关':
    disputed?'容易在接受关心和坚持己见之间为难，宜明确自己的决定':
    early(mother)&&early(father)?'较容易借助父母的经验和资源，宜主动沟通需求':
    early(mother)?'更容易接受长辈的经验指导，宜保留自主判断':
    early(father)?'家人的实际协助较值得借力，具体安排宜提前商量':
    '与父母相处宜主动表达需求，少靠猜测判断亲疏';
  const maternal=early(mother)?'较重视她的意见，宜听取建议后自己作决定。':
    mother.length?'宜主动谈想法，让对方知道你希望得到哪种支持。':'宜直接说明需要倾听还是需要建议。';
  const paternal=early(father)?'可多交流现实规划，主动争取经验和资源上的支持。':
    father.length?'宜重视行动上的帮助，也要增加情感交流。':'宜把自己的打算、顾虑和需要的帮助说清。';
  const fact=(name,xs)=>xs.length?name+'见'+placesOf(xs)+'。':'原局未见'+name+'，相关建议按一般相处原则给出。';
  const basis='传统六亲以正印取母亲，偏财取父亲。'+fact('正印',mother)+fact('偏财',father)+
    ties.map(x=>branchName(x.a)+'与'+branchName(x.b)+x.kinds.join('、')+'。').join('')+
    (disputed?'印根逢冲。':'');
  return topic('与父母相处',union||early(mother)||early(father),pressure||disputed,opinion,
    '与母亲或照顾者相处，'+maternal+'<br>与父亲或长辈相处，'+paternal,basis);
}
function peersTopic(r) {
  const peers=r.families[0];
  const mutual=peers.grounded && !allRootsClash(r,peers);
  const split=r.patterns.some(m=>m.name==='比劫夺财' && m.connected && !m.rescues.length);
  const clash=allRootsClash(r,peers);
  const opinion=split?'同辈之间容易因利益分配起分歧，钱和人情宜分清':
    clash?'手足互助宜把责任说清，避免临时变动引起埋怨':
    mutual?'适合与手足、同辈分工协作，能互相分担压力':
    '手足相处宜主动说明需求，分工要兼顾各自负担';
  const advice=peers.core.some(x=>x.name==='劫财')?'重义气也要量力而行，避免替同辈包揽责任。':
    '分担家事时，宜把出钱、花时间和实际照护都算进去。';
  return topic('手足与同辈',mutual,split||clash,opinion,advice,
    '以比肩、劫财取同辈。'+familyEvidence(peers)+(split?'比劫与财同见。':'')+(clash?'比劫根逢冲。':''));
}

function directionReading(r) {
  const topics=[educationTopic(r),workTopic(r),businessTopic(r),partnerTopic(r),
    householdTopic(r),parentsTopic(r),peersTopic(r)];
  topics.sort((a,b)=>a.rank-b.rank);
  return '<section class="directions"><p class="subtle">按较有利、看条件、需留意排列。事业看岗位匹配与职责压力，婚恋和家庭优先提示日支、月支所受的冲。</p>'+
    topics.map(topicCard).join('')+'</section>';
}


function yearPillar(year) {
  return U.JIA_ZI[(year-4)%60];
}
// Intersect half-open ten-year intervals with solar years bounded by Li Chun.
// One solar year can belong to the end of one period and the start of the next.
const springs=new Map();
function spring(y) {
  if (!springs.has(y)) {
    const t=Solar.fromYmdHms(y,6,1,12,0,0).getLunar().getJieQiTable()['立春'];
    springs.set(y,t.toYmdHms());
  }
  return springs.get(y);
}
function springYear(time) {
  const y=Number(time.slice(0,4));
  return time<spring(y)?y-1:y;
}
function hkNow() {
  return new Date(Date.now()+8*3600000).toISOString().slice(0,19).replace('T',' ');
}
function periodWindows(yun,periods) {
  const start=yun.getStartSolar();
  return periods.map((dy,i)=>{
    const from=start.nextYear(i*10).toYmdHms();
    const until=start.nextYear((i+1)*10).toYmdHms();
    const first=springYear(from),endYear=springYear(until);
    const last=until===spring(endYear)?endYear-1:endYear;
    const years=seq(last-first+1,k=>[first+k,yearPillar(first+k)]);
    return {from,until,years,dy};
  });
}
function selectPeriod(i,preferred=state.focusYear) {
  const window=state.windows?.[i];
  if(!window) return;
  period=i;
  state.focusYear=window.years.some(([y])=>y===preferred)?preferred:window.years[0][0];
}
function resetTransit() {
  period=0;
  state.manualPeriod='';
  const now=hkNow();
  state.focusYear=springYear(now);
  if (!state.periods) return;
  state.windows=periodWindows(state.yun,state.periods);
  const last=state.windows.length-1;
  if (now>=state.windows[last].until) {
    selectPeriod(last,state.windows[last].years.at(-1)[0]);
  } else {
    selectPeriod(Math.max(0,state.windows.findIndex(w=>now>=w.from && now<w.until)));
  }
}
function transitChoice() {
  const win=state.windows?.[period];
  const year=state.focusYear??springYear(hkNow());
  const decade=win?win.dy.getGanZhi():state.manualPeriod||'';
  return {win,dy:win?.dy,year,years:win?.years||[],annual:yearPillar(year),decade};
}
function transitControls(c) {
  const option=(value,title,selected)=>'<option value="'+value+'"'+(selected?' selected':'')+'>'+title+'</option>';
  const periods=c.win?state.windows.map((w,i)=>option(i,w.dy.getGanZhi()+' · '+w.from.slice(0,10)+' 起',i===period)).join(''):
    option('','仅看流年',!state.manualPeriod)+U.JIA_ZI.map(x=>option(x,x,x===state.manualPeriod)).join('');
  const annuals=c.win?c.years:seq(299,i=>[1901+i,yearPillar(1901+i)]);
  return '<div class="transitFields"><label>'+(c.win?'选择大运':'手选已知大运')+
    '<select id="readingPeriod">'+periods+'</select></label><label>选择流年<select id="readingYear">'+
    annuals.map(([y,gz])=>option(y,y+' · '+gz,y===c.year)).join('')+'</select></label></div>';
}
function yearInterval(c) {
  if (!c.win) return '<p class="subtle">手填四柱无法推算起运日。流年从当年立春算起，可手选已知的大运作对照。</p>';
  const start=spring(c.year),end=spring(c.year+1);
  const from=c.win.from>start?c.win.from:start;
  const until=c.win.until<end?c.win.until:end;
  const related=state.windows.map((w,i)=>({w,i})).filter(({w})=>w.from<end && w.until>start);
  const both=related.length>1;
  const buttons=both?'<p>此流年跨两步大运。选择交运前或交运后分别看。</p><div class="phaseButtons">'+
    related.map(({w,i},j)=>'<button type="button" data-segment="'+i+'" aria-pressed="'+(period===i)+'">'+
      (j?'交运后':'交运前')+' · '+w.dy.getGanZhi()+'</button>').join('')+'</div>':'';
  return '<div class="yearRange">'+(period===0 && hkNow()<c.win.from?'<p>目前尚未起运，以下预览第一步大运。</p>':'')+buttons+'<p><b>'+c.year+' '+c.annual+'年 · '+c.decade+'运</b></p>'+
    '<p>按本站起运法，本段从 '+from+' 至 '+until+' 前（北京时间）。</p>'+
    (from>start && period===0?'<p>这是第一步大运，起运前的时间不计入本段。</p>':'')+'</div>';
}
function fortune() {
  const {yun,periods}=state;
  if (!yun) return '<p class="box">手填四柱缺少起运日期。<button class="link" data-chapter="7">手选大运和流年 →</button></p>';
  const c=transitChoice();
  return '<h3>'+ref('大运')+(yun.isForward()?'顺排':'逆排')+'　<span class="badge">'+
    yun.getStartSolar().toYmd()+' 起运</span></h3><p class="note">出生后 '+yun.getStartYear()+' 年 '+
    yun.getStartMonth()+' 个月 '+yun.getStartDay()+' 天起运。按节令及整时辰差折算，三天折一年。</p>'+
    '<div class="periods">'+periods.map((a,i)=>'<button data-period="'+i+'" aria-pressed="'+(i===period)+'"><small>'+
      a.getStartYear()+'</small><span>'+pair(a.getGanZhi())+'</span><small>'+god(a.getGanZhi()[0])+'</small></button>').join('')+
    '</div><h3>'+c.decade+'大运 · '+ref('流年')+'</h3><p class="note">流年以立春为界。交运年可同时出现在相邻两步大运中。</p>'+
    '<div class="periods years">'+c.years.map(([y,gz])=>'<button type="button" data-flow-year="'+y+'" aria-pressed="'+
      (c.year===y)+'"><small>'+y+'</small><span>'+pair(gz)+'</span><small>'+god(gz[0])+'</small></button>').join('')+
    '</div>'+yearInterval(c)+'<button class="link" data-chapter="7">查看 '+c.year+' 年的岁运分析 →</button>';
}
function formsPair(list,a,b) {
  return list.split(' ').some(pair=>pair===a+b||pair===b+a);
}
function branchLinks(a,b) {
  const links=[];
  if (a===b) links.push('同支');
  if (Math.abs(Z.indexOf(a)-Z.indexOf(b))===6) links.push('相冲');
  if (formsPair(branchPairs,a,b)) links.push('六合');
  if (formsPair(harmPairs,a,b)) links.push('相害');
  if (formsPair(breakPairs,a,b)) links.push('相破');
  return links;
}
const decadeAdvice={
  正印:'这步运宜借助师长和专业平台深造，注意培养独立判断，避免长期依赖他人安排。',
  偏印:'这步运宜集中钻研一项专长，注意把研究转化为成果，避免频繁换方向。',
  比肩:'这步运宜增强独立承担的能力，与同辈合作要明确长期分工和决策权。',
  劫财:'这步运要留意人情负担和利益分配，长期合作宜事先谈妥权责。',
  食神:'这步运宜沉淀专业技能，保持稳定的创作和交付节奏，避免只求舒适而放松积累。',
  伤官:'这步运适合发挥表达和改进能力，尤其要注意与上级的沟通方式和职业口碑。',
  正财:'这步运宜重视稳定收入和长期收支平衡，避免固定负担增长过快。',
  偏财:'这步运宜经营长期合作关系，注意筛选机会，避免同时铺开太多业务。',
  正官:'这步运宜积累职业信誉和管理经验，承担新职责前先厘清权限。',
  七杀:'这步运宜提高专业能力和应变能力，长期处于竞争压力下要主动争取支持。'
};
const annualAdvice={
  正印:'本年宜主动争取师长和贵人的建议，注意进修、资格申请和材料提交的期限。',
  偏印:'本年要防反复改方向影响进度，宜优先完成手头的研究和学习任务。',
  比肩:'本年要留意同辈竞争，提前讲清共同任务的分工、署名和成果归属。',
  劫财:'本年要留意共同开支和人情支出，合伙前先商定分账和退出条件。',
  食神:'本年宜集中精力完成作品，给交付和收尾留足时间。',
  伤官:'本年要留意言语和公开表达，提出异议前先确认事实与权限。',
  正财:'本年要留意日常支出、回款时间和履约成本，避免额外承诺挤占固定开支。',
  偏财:'本年要留意临时合作的兑现条件，先确认对方能交付什么，再安排时间和资源。',
  正官:'本年要注意正式考核、手续和职责变化，提前确认验收要求。',
  七杀:'本年要留意突发任务和期限冲突，优先处理后果较重的事项。'
};
function periodImpact(r,gz,isDecade) {
  const [g,z]=gz;
  const text=(isDecade?decadeAdvice:annualAdvice)[god(g)];
  const siteTips=isDecade?
    ['长辈照护与家庭责任宜提早分工','宜协调职业方向与父母的期望','长期发展方向宜和伴侣共同商量','宜给进修、子女照护和长期规划留出余地']:
    ['家中长辈的安排有变时宜及时沟通','宜协调工作、学业与家事的时间','要留意伴侣之间的时间分配和承诺','要给长期任务留出调整和收尾时间'];
  const contacts=r.branches.map(x=>({x,kinds:branchLinks(z,x.z)}));
  const clashes=contacts.filter(item=>item.kinds.includes('相冲')).map(item=>item.x);
  const notes=clashes.map(x=>branchName(x)+'逢冲，'+siteTips[x.i]+'。');
  if (!clashes.length) {
    const friction=contacts.find(({kinds})=>kinds.includes('相害')||kinds.includes('相破'));
    const join=contacts.find(({kinds})=>kinds.includes('六合'));
    const focus=friction||join;
    if (focus) {
      const {x,kinds}=focus;
      const areas=['长辈与家事安排','学业、工作与家人意见','伴侣沟通与共同计划','长远规划与任务交付'];
      const tip=friction?'要防约定反复，变动宜尽早说明。':'宜听取相关方意见，重要承诺要留余地。';
      notes.push('与'+branchName(x)+kinds.join('、')+'，涉及'+areas[x.i]+'时，'+tip);
    }
    const type=index(r.dm,hide(z)[0]);
    if (r.direction==='weak' && [1,2,3].includes(type)) {
      notes.push(['','食伤泄身，宜控制交付强度。','财星耗身，宜量力安排业务和开支。','官杀克身，宜避免独自承担多方压力。'][type]);
    } else if (r.direction==='strong' && (type===0||type===4)) {
      notes.push(type===0?'比劫帮身，宜防过于坚持己见。':'印星生身，宜减少重复准备，及时行动。');
    }
  }
  return '<p class="reality"><b>'+text+'</b>'+notes.join('')+'</p>';
}


function transitPillar(gz,label,r,isDecade) {
  const [g,z]=gz,main=hide(z)[0];
  const ties=[],added=[];
  for (const [i,[a,b]] of r.p.entries()) {
    const links=branchLinks(z,b);
    if (links.length) ties.push(color(z)+'与'+titles[i][0]+'支'+color(b)+links.join('、'));
    if (formsPair(stemPairs,g,a)) ties.push(color(g)+'与'+titles[i][0]+'干'+color(a)+'五合');
    if (hide(b).includes(g)) added.push(titles[i][0]+'支'+color(b));
  }
  const note=ties.length?ties.join('。')+'。':'与原局未见同支、五合或所查合冲害破。';
  return '<article class="transitLine"><h4>'+label+' '+pair(gz)+'</h4>'+periodImpact(r,gz,isDecade)+'<p>天干'+color(g)+'为'+ref(god(g))+
    '，地支'+color(z)+'本气'+color(main)+'为'+ref(god(main))+'。'+
    (added.length?'原局'+added.join('、')+'也藏'+color(g)+'。':'')+'</p><p>'+note+'</p></article>';
}

function transitAdvice(c,r) {
  const [g,z]=c.annual;
  const lines=[];
  if (c.decade) {
    const [d,b]=c.decade;
    const links=branchLinks(b,z);
    const link=['同属'+wu(g),'运干生流年天干','运干克流年天干','流年天干克运干','流年天干生运干'][index(d,g)];
    lines.push((d===g?'运干与流年天干同为'+color(g):wu(d)===wu(g)?'运干与流年天干'+link:link)+'。'+
      (formsPair(stemPairs,d,g)?'两干同时有五合关系。':'')+
      (links.length?'运支'+color(b)+'与流年地支'+color(z)+links.join('、')+'。':''));
  }
  const natal=new Set(r.branches.map(x=>x.z));
  for (const [kind,groups] of [['三合',trines],['三会',seasons]]) {
    for (const group of groups) {
      const missing=[...group.slice(0,3)].filter(x=>!natal.has(x));
      if (missing.length && missing.every(x=>x===z||x===c.decade[1]))
        lines.push('岁运补入'+missing.join('、')+'，凑齐'+group.slice(0,3)+kind+group[3]+'的三支。保留原藏干，合化另议。');
    }
  }
  const contact=r.branches.filter(x=>branchLinks(z,x.z).includes('相冲'));
  if (contact.length) {
    const sites=contact.map(x=>['年支','月令','夫妻宫','时支'][x.i]+color(x.z)).join('、');
    lines.push('流年地支冲到'+sites+'。先检查这些支承载的根或印是否另有接应，再联系现实安排。');
  }
  const annualType=index(r.dm,g);
  const same=r.families[annualType].core;

  lines.push('流年干'+color(g)+'为'+god(g)+'，对日主有'+effects[annualType]+'的关系。'+
    (same.length?'原局在'+placesOf(same)+'也见'+familyNames[annualType]+'。':'')+
    (wu(hide(z)[0])===wu(r.dm)?'流年地支本气与日主同类，原局根数仍单独计算。':''));
  return '<div class="yearAdvice"><b>'+c.year+' 年 · 与原局对照</b>'+
    lines.map(x=>'<p>'+x+'</p>').join('')+'</div>';
}
function transitReading(r) {
  const c=transitChoice();
  return '<div id="transitReading">'+transitControls(c)+yearInterval(c)+
    (c.decade?transitPillar(c.decade,c.dy?'大运注意事项 ·':'手选大运注意事项 ·',r,true):'')+
    transitPillar(c.annual,c.year+' 流年注意事项 ·',r,false)+transitAdvice(c,r)+
    '</div>';
}

function refreshTransit(control) {
  const panel=$('transitReading');
  const top=panel.getBoundingClientRect().top;
  panel.outerHTML=transitReading(readStructure());
  $(control).focus({preventScroll:true});
  window.scrollBy(0,$('transitReading').getBoundingClientRect().top-top);
}
document.addEventListener('change',event=>{
  const {id,value}=event.target;
  if (id==='readingPeriod') {
    if (state.periods) selectPeriod(Number(value),state.focusYear);
    else state.manualPeriod=value;
  } else if (id==='readingYear') state.focusYear=Number(value);
  else return;
  refreshTransit(id);
});

function analysisReport(){
 const r=readStructure(),{p,dm,month,base,root,sky}=r;
 const ix=Z.indexOf(month),b=wu(base),w=wu(dm);
 const monthShown=sky.filter(x=>x.g===base);
 const transfer=monthShown.length?'本气'+base+'又透在'+monthShown.map(x=>x.loc).join('、')+'，月支给它提供了本气根。':dm===base?'月支本气与日干相同，日主直接通根于月令。':'月支本气'+base+'没有透到天干，需把它与明透的十神分开看。';
 const rootsText=root.length?root.map(x=>showPlace(x)+'（'+['本气','中气','余气'][x.depth]+'）').join('、')+'，按同五行查根，共有 '+root.length+' 处。':'四个地支都没有藏'+w+'，按同五行查根，日主无根。';
 const help=r.resources.length?'印星见于'+placesOf(r.resources)+'，可以从'+wu(r.resources[0].g)+'生'+w+'来理解。':'天干和藏干中都没有印星。';
 const stemLine=sky.map(x=>'<div class="stemLine"><span>'+showPlace(x)+'</span><span>'+
   ref(x.name)+' · '+effects[x.type]+'</span><span>'+rootDescription(r,x)+'</span></div>').join('');
 const sub=(i,title)=>'<h2 id="chapter'+i+'" tabindex="-1" class="readTitle"><span>0'+i+'</span>'+title+'</h2>';
 const shortcuts=['全局','月令','生克','组合','病药','事务','岁运'].map((title,i)=>
   '<button type="button" data-chapter="'+(i+1)+'">'+title+'</button>').join('');
 const key=r.main.length?'本气根 '+r.main.length+' 处':root.length?'根在中气或余气':'地支无同类根';
 return '<article class="analysis"><div class="chapterNav">'+shortcuts+'</div>'+
 sub(1,'整体命局与成因')+'<p class="subtle">以下为传统命理取象，结合自身经历对照。</p>'+'<div class="overview"><div class="row"><small>'+(state.example?'教学示例':'本次排盘')+' · '+p.join('　')+'</small><span class="badge">'+r.axis+'</span></div>'+shapeOfChart(r)+'<p class="verdictWhy">'+r.trigger+'</p><p class="counter"><b>还要看</b>　'+r.caveat+'</p>'+(r.hinge?'<p class="turning">'+r.hinge+'</p>':'')+'<div class="readFacts"><span>'+month+'月 · '+god(base)+'</span><span>'+key+'</span><span>天干见印比 '+r.support.length+' 处</span></div><details class="decision"><summary>为什么这样判？</summary><p>'+r.trace+'</p><p>本站先以月支本气分辨生扶或克泄耗，再查同类本气根、印比和克泄耗各自能否通根。受冲的本气根保留在表中，单独标作有争议。同一地支被多干共用时只记一处。若关键证据冲突，或三合三会的方向与月令有分歧，保留待定。这里只作定性初判，未给合化、距离和藏干分日司令赋权。</p></details></div>'+
 sub(2,'月令、根气与合冲影响')+'<p>'+color(month)+'月从'+gates[ix]+'交节起，到'+gates[(ix+1)%12]+'交节前。月支本气为'+color(base)+b+'，对日主是'+ref(god(base))+'。'+transfer+'</p><p>'+rootsText+help+
   '</p>'+relationNotes(r)+'<button class="link" data-tab="2">查看合冲</button>'+
 sub(3,'哪些字在生扶，哪些字在克泄耗')+'<div class="stemLines">'+stemLine+'</div><p>'+(r.support.length?'生扶一侧有'+placesOf(r.support)+'。':'年、月、时三干都在克泄耗一侧。')+(r.other.length&&r.support.length?'克泄耗一侧有'+placesOf(r.other)+'。':'')+'地支藏干与天干同字才称该字透出，查根按同五行。</p>'+
 branchForces(r)+
 sub(4,'十神组合与生活显化')+patternReport(r)+
 sub(5,'命局的病与药')+balanceReport(r)+
 sub(6,'学业、事业、从商、婚恋与家人')+directionReading(r)+
 sub(7,'大运流年与注意事项')+transitReading(r)+
 '<p class="note">本页按传统命理作简化解读。性格、适合方向与相处建议属于取象，具体选择应结合实际能力和经历。</p><div class="hint"><button data-tab="0">← 回到四柱</button><button data-guide="2">十神速查</button><button data-tab="3">查看大运流年 →</button></div></article>'
}


const isLibrary=()=>location.hash.split('/')[0]==='#library';
categories.splice(categories.indexOf('常见命局'),1);
categories.splice(categories.indexOf('旺衰与格局')+1,0,'常见命局');
const catOrder=categories.slice(1);
allTerms.sort((a,b)=>catOrder.indexOf(a.cat)-catOrder.indexOf(b.cat)||(a.cat==='十神'?godOrder.indexOf(a.name)-godOrder.indexOf(b.name):0));
function shelf(){
  const q=$('query').value.trim().replace(/\s+/g,'');
  const matches=t=>!q||[t.name,t.alias,t.brief,t.body,t.example,t.cat,...(detailNotes[t.name]||[]).flat()].some(x=>x.replace(/\s+/g,'').includes(q));
  const results=allTerms.filter(matches);
  const rank=t=>t.name===q?0:t.name.startsWith(q)?1:t.tag?.includes(q)?2:t.alias.includes(q)?3:t.brief.includes(q)?4:5;
  visibleTerms=results.filter(t=>selected==='全部'||t.cat===selected);
  if(q)visibleTerms.sort((a,b)=>rank(a)-rank(b));
  $('cats').innerHTML=categories.map(cat=>'<button data-cat="'+cat+'" aria-pressed="'+(cat===selected)+'">'+'<b class="catTitle" style="font-weight:inherit">'+cat+(moreCats.includes(cat)?'<em>辅助</em>':'')+'</b><span>'+results.filter(t=>cat==='全部'||t.cat===cat).length+'</span></button>').join('');
  $('shelfTitle').textContent=selected==='全部'?(q?'搜索结果':'全部词条'):selected;
  $('hits').textContent='共 '+visibleTerms.length+' 条';
  $('items').classList.toggle('pairView',selected==='十神'&&!q);
  $('shelfTip').textContent=tips[selected]||'';
  $('items').innerHTML=visibleTerms.map(t=>'<button class="reading card" data-term="'+t.name+'"><span class="row"><small>'+(t.roles?'常见命局 · '+t.roles.join(' / '):nameByCat(t.cat))+'</small><span aria-hidden="true">↗</span></span><strong class="'+(wu(t.name[0])&&['十天干','十二地支'].includes(t.cat)?cls(t.name[0]):'')+'">'+t.name+'</strong>'+(t.tag?'<span class="highlights">'+t.tag+'</span>':'')+'<span>'+t.brief+'</span></button>').join('')||'<div class="card noResult">没有找到匹配词条。可以试试“偏官”或“藏干”。<button class="link" id="clearFind">查看全部</button></div>';
}
function switchView(){
  const on=isLibrary();
  if($('modal').open)$('modal').close();
  $('library').hidden=!on;$('calculator').hidden=on;
  const name=on?'命理资料库':'八字算盘';
  document.querySelector('h1').textContent=name;
  document.querySelector('.seal').textContent=on?'辑录':'四柱';
  document.querySelector('.hero p').textContent=on?'查干支，识十神，结合命例读懂术语。':'排一张四柱命盘，读懂每个字的来历。';
  $('dest').textContent=on?'返回算盘':'命理资料库';
  document.title=name+' · 奶龙的博客';
  if(on){
    const dest=location.hash.split('/')[1];
    const routes={gods:'十神',mother:'十神',stages:'十二长生',nayin:'三十纳音',patterns:'常见命局',shayin:'常见命局'};
    if(Object.hasOwn(routes,dest)){selected=routes[dest];$('query').value=''}
    shelf();
    if(dest==='mother')openTerm('正印');
    if(dest==='shayin')openTerm('杀印相生')
  }
  if(location.hash==='#analysis'){tab=4;render();if(innerWidth<786){$('result').scrollIntoView({block:'start'});return}}
  window.scrollTo(0,on?0:savedY);
}
function toggleLibrary(){
  if(!isLibrary())savedY=scrollY;
  location.hash=isLibrary()?'chart':'library';
}
$('libraryLink').onclick=toggleLibrary;
$('query').oninput=()=>{selected='全部';shelf()};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.cat){selected=b.dataset.cat;
   if(!location.protocol.startsWith('file')&&isLibrary())history.replaceState(null,'',selected==='常见命局'?'#library/patterns':'#library');
   shelf();$('cats').querySelector('[aria-pressed=true]').focus({preventScroll:true})}
 if(b.id==='clearFind'){$('query').value='';$('query').oninput();$('query').focus()}
 if(b.dataset.term)openTerm(b.dataset.term);
 if(b.id==='jumpPatterns'){
    selected='常见命局';$('query').value='';shelf();
    if(!location.protocol.startsWith('file'))history.replaceState(null,'','#library/patterns');
 }
 if(b.id==='browse'){$('modal').close();if(!isLibrary())toggleLibrary()}
});
loadSample(0);
window.addEventListener('hashchange',switchView);
switchView();
