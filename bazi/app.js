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
  let args=['year','month','day','hour','minute'].map(id=>+$(id).value);
  if(!yearsOK(args[0])||!/^\d{4}$/.test($('year').value))throw Error('请输入 1901 至 2099 年之间的四位年份。');
  return mode==='lunar'?Lunar.fromYmdHms(...args,0).getSolar():Solar.fromYmdHms(...args,0)
}
function fillDate(s){
  const v=mode==='lunar'?s.getLunar():s;
  $('year').value=v.getYear();dates(v.getMonth(),v.getDay());
  $('hour').value=s.getHour();$('minute').value=s.getMinute()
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
  if(solar)fillDate(solar)
}
function correction(s){
  const lng=+$('lon').value;
  if(!(lng>=73&&lng<=136))throw Error('请填写 73 到 136 之间的东经度数。');
  const y=s.getYear(),n=(Date.UTC(y,s.getMonth()-1,s.getDay())-Date.UTC(y,0,0))/86400000;
  const a=2*Math.PI/(new Date(Date.UTC(y,1,29)).getUTCDate()===29?366:365)*(n-1+(s.getHour()-12+s.getMinute()/60)/24);
  const eq=229.18*(.000075+.001868*Math.cos(a)-.032077*Math.sin(a)-.014615*Math.cos(2*a)-.040849*Math.sin(2*a));
  const diff=Math.round((4*(lng-120)+eq)*60);
  const t=new Date(Date.UTC(y,s.getMonth()-1,s.getDay(),s.getHour(),s.getMinute(),diff));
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
  const solar=civil(),lunar=solar.getLunar(),e=lunar.getEightChar(),adjust=$('trueTime').checked,zi=$('zi').checked;
  const local=adjust?correction(solar):solar,ed=adjust?local.getLunar().getEightChar():e;
  ed.setSect(zi?1:2);
  const p=[e.getYear(),e.getMonth(),ed.getDay(),ed.getTime()];
  const g=gender,yun=e.getYun(g,1),periods=yun.getDaYun(9).slice(1);
  const meta='<span class="badge">'+(g?'乾造':'坤造')+'</span><span>公历 '+solar.toYmdHms().slice(0,16)+'</span><span>农历 '+lunar.toString()+'</span>'+(adjust?'<span>真太阳时约 '+local.toYmdHms().slice(0,16)+'</span>':'');
  return {p,gender,dm:p[2][0],meta,solar,lunar,yun,periods,zi,adjust}
}
function report(err){$('error').hidden=false;$('error').textContent=err.message||'请核对输入的日期。'}
function run(scroll=false,sample=false){
  try{
    const next=read();state=next;state.example=sample;tab=tab===4?4:0;period=0;
    resetTransit();
    $('error').hidden=true;$('meta').innerHTML=state.meta;render();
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
function relations(){
  const {p}=state;
  const groups=[['天干五合',stemPairs,0],['地支六合',branchPairs],['六冲','子午 丑未 寅申 卯酉 辰戌 巳亥'],['六害',harmPairs],['六破',breakPairs],['三合','申子辰 亥卯未 寅午戌 巳酉丑'],['三会','寅卯辰 巳午未 申酉戌 亥子丑'],['三刑成组','寅巳申 丑未戌'],['子卯刑','子卯'],['自刑','辰辰 午午 酉酉 亥亥']];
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
function fortune(){
  const {yun,periods}=state;
  if(!yun)return '<p class="box">手填四柱无法确定起运时间。可在命局解析中选流年或手动指定大运。<button class="link" data-chapter="7">查看岁运分析 →</button></p>';
  const start=yun.getStartSolar(),dy=periods[period];
  return '<h3>'+ref('大运')+(yun.isForward()?'顺排':'逆排')+'　<span class="badge">'+start.toYmd()+' 起运</span></h3><p class="note">出生后 '+yun.getStartYear()+' 年 '+yun.getStartMonth()+' 个月 '+yun.getStartDay()+' 天起运。选择一柱查看对应的十年流年。</p><div class="periods">'+periods.map((a,i)=>'<button data-period="'+i+'" aria-pressed="'+(i===period)+'"><small>'+a.getStartYear()+'</small><span>'+pair(a.getGanZhi())+'</span><small>'+god(a.getGanZhi()[0])+'</small></button>').join('')+'</div><h3>'+dy.getGanZhi()+'大运 · '+ref('流年')+'</h3><div class="periods years">'+dy.getLiuNian().map(a=>'<button type="button" data-flow-year="'+a.getYear()+'" aria-pressed="'+(state.focusYear===a.getYear())+'"><small>'+a.getYear()+'</small><span>'+pair(a.getGanZhi())+'</span><small>'+god(a.getGanZhi()[0])+'</small></button>').join('')+'</div><button class="link" data-chapter="7">查看 '+state.focusYear+' 年的岁运分析 →</button><p class="note">按年干阴阳与性别定顺逆，按三天折一年推起运。以起运年份列示，交运当年以实际交运日为界。</p>'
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
function strengthReading({dm,p,month,base,season,positions,sky,root,main,clashes}){
 const label=dm+wu(dm), good=season===0||season===4;
 const where=x=>x.loc+x.g;
 const join=(xs,fn=where)=>xs.map(fn).join('、');
 const branch=x=>titles[x.i][0]+'支'+x.z;
 const support=x=>x.help;
 const prime=positions.filter(x=>x.depth===0);
 const outside=prime.filter(x=>x.i!==1);
 const own=outside.filter(x=>x.type===0),nourish=outside.filter(x=>x.type===4);
 const same=outside.filter(support),drain=outside.filter(x=>!x.help);
 const qi=['与'+label+'同属'+wu(dm)+'，帮身','由'+label+'所生，泄身', '受'+label+'所克，耗身','直接克制'+label,'生助'+label][season];
 const seasonal=month+'月本气'+base+wu(base)+'为'+god(base)+'，'+qi+'。';
 const rootList=x=>positions.filter(y=>y.depth>=0&&wu(x.g)===wu(y.g));
 const anchor=x=>rootList(x).some(y=>y.depth===0);
 const rooted=sky.filter(x=>rootList(x).length),solid=rooted.filter(anchor);
 const tail=rooted.filter(x=>!anchor(x));
 // Compare stems with main-qi roots first. Secondary roots only break a tie.
 const diff=xs=>xs.filter(support).length-xs.filter(x=>!x.help).length;
 const push=Math.sign(diff(solid)||diff(tail));
 const reinforced=own.length>0||nourish.length>=2;
 const decisive=(diff(solid)?solid:tail).filter(x=>x.help===(push>0));
 const listStem=xs=>xs.map(x=>where(x)+x.name).join('、');
 const land=reinforced?1:same.length===0?-1:0;
 const pure=prime.every(support)&&sky.every(support);
 const bare=!prime.some(support)&&!sky.some(support);
 const outRoots=main.filter(x=>x.i!==1);
 const hasStrong=main.length>=2;
 const pillar=x=>where(x)+'（'+x.name+'）';
 const grounded=x=>where(x)+'为'+x.name+'，通根于'+join(rootList(x),y=>branch(y)+'（'+y.g+['为本气','为中气','为余气'][y.depth]+'）');
 const strongSide=good?'偏强':'偏弱';
 let plus=good,trigger='',uncertain=false;
 if(pure||bare){
   plus=pure;
   trigger=pure?'四支本气和年、月、时三干都在生扶日主。':'四支本气和年、月、时三干都落在食伤、财星或官杀一侧。';
 }else if(good&&hasStrong){
   trigger=join(main,branch)+'都以'+wu(dm)+'为本气。月令有助，日主又有多处本气根，这里把根气放在透干数量之前。';
 }else if(!good&&!main.length&&same.length<2){
   trigger=(root.length?'日主只在'+join(root,x=>branch(x)+'藏'+x.g+'（'+(x.depth===1?'中气':'余气')+'）')+'得根，四支没有本气根。':'四支没有藏'+wu(dm)+'，日主没有同类根。')+(same.length?'月令外只有'+join(same,branch)+'的本气能生身。':'其余三支本气也没有印比。');
   uncertain=push>0;
 }else if(land!==0&&push===land&&land!==(good?1:-1)){
   plus=land>0;
   trigger=(plus?(own.length?join(own,branch)+'给了日主本气根':join(nourish,branch)+'的本气都是印星'):'其余三支'+join(drain,branch)+'的本气都在克泄耗一侧')+'。'+listStem(decisive)+'也有根，进一步'+(plus?'生扶日主':'加重克泄耗')+'。因此，虽然月令'+(good?'生扶日主':'不助日主')+'，这里仍暂看'+(plus?'偏强':'偏弱')+'。';
   uncertain=true;
 }else{
   const evidence=[];
   if(good&&reinforced)evidence.push(own.length?join(own,branch)+'也给日主提供本气根':join(nourish,branch)+'的本气也生身');
   if(!good&&drain.length>=2)evidence.push(join(drain,branch)+'的本气也在克泄耗一侧');
   if(push===(good?1:-1)){
     const preferred=(diff(solid)?solid:tail).filter(x=>x.help===good);
     evidence.push(join(preferred,pillar)+'有根，作用与月令同向')
   }
   if(evidence.length)trigger=evidence.join('。')+'。';
   else{
     uncertain=true;
     trigger=land===0?'月令外仅'+join(same,branch)+'的本气生身，其他两支本气分别是'+join(drain,x=>x.g+wu(x.g))+'。':'月令之外的地支更支持'+(good?'偏弱':'偏强')+'的读法。';
     trigger+=(push===0?'透干一侧也没有明显优势':'有根的天干虽偏向'+(push>0?'生扶':'克泄耗')+'，但缺少地支本气的配合')+'，暂以月令为先。'
   }
 }
 const against=sky.filter(x=>x.help!==plus).sort((a,b)=>Number(anchor(b))-Number(anchor(a))||rootList(b).length-rootList(a).length);
 const againstBelow=prime.filter(x=>x.help!==plus).sort((a,b)=>Number(a.i===1)-Number(b.i===1));
 const concealed=positions.filter(x=>x.depth>0&&x.help!==plus);
 let caveat;
 if(against.length&&rootList(against[0]).length){
   const x=against[0];
   caveat=grounded(x)+'。'+(plus?'它仍能'+['扶','泄','耗','克','生'][x.type]+'身，所以只说偏强，不据此判从强。':'这份'+(x.type===4?'印星生助':'同类帮扶')+'有根，不能仅凭偏弱就判从弱。');
 }else if(againstBelow.length){
   const x=againstBelow.find(y=>y.type===0)||againstBelow[0];
   caveat=x.i===1&&drain.length?'月支'+month+'与'+join(drain,branch)+'的本气都能克、泄或耗身。如果更看重月令，这一盘的偏强判断就会减弱。':branch(x)+'本气'+x.g+'是'+x.name+'，'+(plus?'仍能'+effects[x.type]+'身，不能忽略这股制衡。':'仍在'+(x.type===4?'生身':'帮身')+'，不能当作毫无生扶。');
 }else if(against.length){
   caveat=join(against,pillar)+'虽透出，地支却没有对应的同类根。若只数天干，容易高估这部分力量。';
 }else if(concealed.length){
   caveat=join(concealed,x=>where(x)+'（'+x.name+'）')+'只藏在支中，既不当本气也未透干，暂不据此推翻主判断。';
 }else{
   caveat=plus?'全部藏干中也没有财星、官杀或食伤，可另查从旺与从强的区别。':'连藏干中也未见印比，可以另查从弱，还要辨明局中由哪一类十神主导。'
 }
 const conflict=clashes.find(x=>x.root);
 let hinge='';
 if(conflict){
   const {i,j,a,b}=conflict;
   const at=[i,j].filter(idx=>root.some(x=>x.i===idx));
   const remaining=main.filter(x=>!at.includes(x.i));
   hinge=titles[i][0]+'支'+a+'与'+titles[j][0]+'支'+b+'相冲。'+(remaining.length?'即使只看这对以外的地支，'+join(remaining,branch)+'仍能提供本气根。':main.length?'日主的本气根受冲，若把这处根的作用看轻，判断会向偏弱一侧移动。':'受冲的是中余气根，不能按一处完整的本气根算。');
 }
 let tendency=pure?(main.length?'印比成势，倾向偏旺':'印星集中，倾向偏强'):bare?'生扶很少，倾向偏弱':'倾向'+(plus?'偏强':'偏弱');
 if(uncertain)tendency='暂看'+(plus?'偏强':'偏弱')+'，'+(plus===good?'以月令为先':'以根气和透干为先');
 const stemMsg=solid.length?'以本气通根的有'+join(solid,pillar)+'。':'年、月、时三干都没有本气根。';
 const trace='先按月支本气看'+strongSide+'。月令外，'+(outRoots.length?join(outRoots,branch)+'提供本气根':'没有其他本气根')+'，'+(nourish.length?join(nourish,branch)+'的本气为印':'年、日、时三支本气未见印星')+'。'+stemMsg+(tail.length?join(tail,pillar)+'只通中余气根。':'')+(rooted.length===0?'三干在地支中都没有同类根。':'');
 return {strong:plus,trigger,tendency,why:seasonal+trigger,caveat,hinge,trace};
}

// Interpret the last calculated chart. Keep visible stems, branch main qi and other hidden stems separate.
function readStructure(){
 const {p,dm}=state;
 const month=p[1][1],base=hide(month)[0],season=index(dm,base);
 const positions=[];
 function add(i,g,depth){
   const z=p[i][1];
   const loc=titles[i][0]+(depth<0?'干':('支'+z+'藏'));
   positions.push({i,g,z,depth,loc,name:god(g),type:index(dm,g),help:[0,4].includes(index(dm,g))})
 }
 p.forEach(([g,z],i)=>{
   if(i!==2)add(i,g,-1);
   hide(z).forEach((x,n)=>add(i,x,n));
 });
 const sky=positions.filter(x=>x.depth===-1),support=sky.filter(x=>x.help),other=sky.filter(x=>!x.help);
 const root=positions.filter(x=>x.depth>=0&&x.type===0);
 const main=root.filter(x=>!x.depth);
 const resources=positions.filter(x=>x.type===4);

 const axis=['月令同气','月令泄身','日主耗力','月令克身','月令生身'][season];
 const clashes=[];
 p.forEach(([,a],i)=>p.forEach(([,b],j)=>{
   if(j<=i||Math.abs(Z.indexOf(a)-Z.indexOf(b))!==6)return;
   clashes.push({i,j,a,b,root:root.some(x=>x.i===i||x.i===j)})
 }));
 const verdict=strengthReading({dm,p,month,base,season,positions,sky,root,main,clashes});
 const patterns=matchPatterns(positions,verdict.strong);
 return {dm,p,month,base,season,axis,root,main,sky,support,other,resources,positions,clashes,patterns,...verdict}
}
const showPlace=x=>x.loc+color(x.g);
const placesOf=a=>a.map(showPlace).join('、');
function previewReading(){
 const r=readStructure();
 return '<button type="button" class="peek" data-tab="4"><span><strong>'+color(r.dm)+wu(r.dm)+'日主 · '+r.month+'月</strong><span>'+r.tendency+'</span></span><b>查看命局解析 →</b></button>'
}
// Group observations by visibility. A hidden stem never counts as a second exposed one.
function topicEvidence(chart) {
  const {positions, sky, clashes} = chart;
  const branches = positions.filter(x => x.depth === 0);
  const ordered = [...sky, ...branches, ...positions.filter(x => x.depth > 0)];
  function family(type) {
    const all = ordered.filter(x => x.type === type);
    const visible = all.filter(x => x.depth < 0);
    const main = all.filter(x => x.depth === 0);
    return {all, visible, main, first: all[0], prominent: Boolean(visible.length || main.length)};
  }
  const study = family(4), output = family(1), money = family(2), duty = family(3);
  const rootedStudy = study.visible.length > 0 && study.all.some(x => x.depth >= 0);
  const directTrade = output.visible.find(x => branches[x.i].type === 2);
  const trade = Boolean(directTrade || (output.prominent && money.prominent &&
    (output.visible.length || money.visible.length)));
  const official = duty.prominent && study.prominent && (duty.visible.length || study.visible.length);
  const day = branches[2];
  const opposed = clashes.filter(x => x.i === 2 || x.j === 2)
    .map(x => branches[x.i === 2 ? x.j : x.i]);
  const joined = branches.filter(x => x.i !== 2 && branchPairs.split(' ').some(pair =>
    pair === day.z + x.z || pair === x.z + day.z));
  return {chart, branches, day, study, output, money, duty, rootedStudy, directTrade,
    trade, official, opposed, joined};
}

const topicStar = x => showPlace(x) + '（' + ref(x.name) + '）';
const topicStars = xs => xs.map(topicStar).join('、');
const branchName = x => titles[x.i][0] + '支' + color(x.z);

function pathSummary(e) {
  const {chart, study, rootedStudy, trade, official, duty, output, money} = e;
  if (rootedStudy && trade) {
    if (!chart.strong) return ['先看深造和专业岗位，从商偏向技术服务',
      '透出的印星有根，食伤又能生财。日主暂看偏弱，因此更偏向先通过系统学习掌握一门技术，再到专业岗位积累经验。从商的线索集中在用这门技术为客户解决问题。'];
    return ['专业深造与自主经营可以衔接',
      '印星有根，食伤与财星也能接上。读书看专业积累，就业看成果能否独立交付，从商则看能否把这项本领发展成长期业务。'];
  }
  if (official) return ['偏向有资格门槛和晋升制度的工作',
    '官杀与印星都有明处可查。读书、考证与进入有明确职责的机构，在这张盘里可以沿着同一条路来理解。'];
  if (trade) return chart.strong
    ? ['从商倾向较突出，重产品与客户','食伤和财星都落在天干或地支本气，日主也偏强。传统取象里，独立负责业务、把作品或服务卖给客户，是这张盘较突出的方向。']
    : ['偏向业务型就业，也可看专业接单','食伤生财的线索比较清楚，日主偏弱。把专业交付与客户需求接起来，比同时承担经营各个环节更符合这套读法。'];
  if (rootedStudy || study.main.length >= 2) return ['深造和专业积累更突出',
    '印星有地支支持，先看需要持续学习的方向。'+(output.prominent?'盘中也见食伤，可以继续看研究成果怎样应用。':'独立经营的依据较少，读书与就业之间可重点比较专业训练的价值。')];
  if (duty.prominent) return ['就业先看职责明确的岗位','官杀在天干或地支本气可见，工作中的职责、标准和组织分工更值得关注。'];
  if (output.prominent) return ['偏向以技能或作品立足','食伤的线索清楚，可以从实践型专业、技术岗位和独立创作三个方向比较。'];
  if (money.prominent) return ['偏向经营管理或业务岗位','财星落在天干或地支本气，资源调配和经营事务值得关注。独立创业还要结合食伤与日主的承受力来看。'];
  return ['学业、就业和从商暂难分出先后','这几类十神在天干和地支本气里的线索有限，先分项看各自的依据。'];
}

function educationTopic(e) {
  const {study, output, official, rootedStudy} = e;
  const formal = study.all.find(x => x.name === '正印');
  const independent = study.all.find(x => x.name === '偏印');
  const anchors = study.all.filter(x => x.depth >= 0);
  let title, text;
  if (rootedStudy && formal && independent && output.prominent) {
    title = '适合继续深造，尤其是应用研究';
    text = '正印对应课程与师承，偏印对应独立钻研，食伤又能把所学表达出来。如果在读研和直接工作之间犹豫，可以重点比较有实验条件、能参与真实项目的研究生方向。';
  } else if (official) {
    title = '学历与资格考试可以放在一起看';
    text = '印星取学习与资历，官杀取选拔与规范。更贴近有明确培养方案、执业门槛或考核标准的专业。';
  } else if (rootedStudy || study.main.length >= 2) {
    title = formal ? '偏向系统深造，重视专业基础' : '偏向专题研究，适合深挖一个方向';
    text = formal ? '有连续课程、导师指导和长期训练的学科，更能体现印星的取象。' : '偏印在印星中较突出，可对照需要独立查证、专门技巧和长期钻研的课题。';
    if (!output.prominent) text += '食伤在明处较少，选研究方向时还要把论文、答辩或作品要求单独考虑进去。';
  } else if (output.prominent) {
    title = '实践型专业比纯理论训练更突出';
    text = '这里主要看食伤，偏向实验、设计、制作和表达。继续读书时，有实习或作品要求的培养方式更贴合这项取象。';
  } else {
    title = '单凭原局难分学历深造和职业训练';
    text = '盘里支持连续深造的线索有限。能否读研或通过考试，仍要看成绩、研究兴趣和实际准备。';
  }
  const evidence = [];
  if (study.visible.length) evidence.push(topicStars(study.visible)+'透出。');
  if (anchors.length) {
    const anchor = anchors[0];
    evidence.push((study.visible.length > 1 && anchors.length === 1
      ? '按同五行查根，透出的印星共用'+branchName(anchor)+'这一处'+wu(anchor.g)+'根，'
      : '') + topicStar(anchor)+'为'+['本气','中气','余气'][anchor.depth]+'。');
  } else if (study.visible.length) evidence.push('地支没有同五行的印根。');
  else evidence.push('天干和藏干均未见印星。');
  if (official) evidence.push('官杀见'+topicStar(e.duty.first)+'。');
  if (output.prominent) evidence.push('食伤见'+topicStar(output.first)+'。');
  return [title,text,evidence.join('')];
}

function careerTopic(e) {
  const {branches, study, output, duty, money, rootedStudy, official} = e;
  const visibleSkill = output.visible[0];
  if (rootedStudy && visibleSkill) {
    const quality = branches[1].name === '伤官' && visibleSkill.name === '食神';
    return ['偏向专业技术岗，兼有研究和表达空间',
      '印星取学习，食伤取成果。研发工程、技术咨询、教学培训这类工作，既要钻研专业问题，又要交付方案、产品或课程。' +
      (quality?'月令的伤官可取发现问题之意，时干的食神可取做出成果之意。两者放在一起，尤其贴近工艺改进、测试验证和方案设计。':'能保留独立判断和完整作品的岗位更贴近这种组合。'),
      topicStar(study.first)+'生助日主，日主又生'+topicStar(visibleSkill)+'。'+
      (quality?'月令本气是'+topicStar(branches[1])+'。':'')+
      (duty.visible.length?'另有'+topicStars(duty.visible)+'，也可看带项目责任的专业岗。':'官杀未透，单论行政管理的依据较少。')];
  }
  if (official) return ['偏向专业机构或制度明确的单位',
    '官杀代表岗位责任，印星代表专业训练。可对照教育、质量管理、审查或公共服务中需要资质和规范的岗位。',
    topicStar(duty.first)+'与'+topicStar(study.first)+'相见，可从官杀生印理解。'];
  if (output.prominent && money.prominent) return ['偏向能接触客户的专业岗',
    '技术服务、产品设计、售前方案和业务拓展，都把实际成果与市场需求放在同一个岗位上。',
    topicStar(output.first)+'所代表的五行生'+topicStar(money.first)+'所代表的五行。'];
  if (duty.prominent) return [duty.first.name==='七杀'?'偏向解决难题、承担项目责任':'偏向职责清晰、标准稳定的岗位',
    duty.first.name==='七杀'?'可对照项目推进、现场管理或需要快速判断的技术支持工作。':'可对照流程管理、质量审核或组织协调等工作。',
    '官杀以'+topicStar(duty.first)+'为例，取职责与约束。'];
  if (study.prominent) return ['偏向专业积累型岗位','教学、研究支持、资料整理或专业分析，都需要沿一个方向积累知识。','印星见'+topicStar(study.first)+'。'];
  if (money.prominent) return ['偏向资源协调和日常经营','可对照采购、项目运营、预算管理和客户维护等工作。','财星见'+topicStar(money.first)+'。'];
  if (output.prominent) return ['偏向专业创作和技能岗位','设计、写作、制作或讲授，主要凭作品和交付成果评价工作。','食伤见'+topicStar(output.first)+'。'];
  return ['岗位方向还需结合实际专长','可再对照自己独立完成任务和参与团队分工时的表现。','月支本气为'+topicStar(branches[1])+'，单凭这一处难以细分行业。'];
}

function businessTopic(e) {
  const {chart, branches, output, money, trade, directTrade} = e;
  const source = directTrade || output.first;
  const target = directTrade ? branches[directTrade.i] : money.first;
  const notes = [];
  if (directTrade) notes.push(titles[directTrade.i]+pair(chart.p[directTrade.i])+'，'+topicStar(source)+'生'+topicStar(target)+'。');
  else {
    if (source) notes.push('食伤见'+topicStar(source)+'。');
    if (target) notes.push('财星见'+topicStar(target)+'。');
  }
  const formation = ['寅卯辰木','巳午未火','申酉戌金','亥子丑水'].find(group =>
    [...group.slice(0,3)].every(z => branches.some(x => x.z === z)));
  if (formation && target && wu(target.g) === formation[3])
    notes.push(formation.slice(0,3)+'三支齐，按'+ref('三会')+formation[3]+'看财星线索，仍保留各支原来的藏干。');
  if (trade) {
    const service = source.name === '食神' ? '技术服务、课程、设计或长期顾问业务' : '产品改进、创意服务或定制方案';
    const peer = chart.sky.find(x=>x.type===0);
    const limits = chart.strong ? '按偏强读法，可兼看自己主导产品和经营。' :
      '日主暂看偏弱，盘中支持独自承担垫资、库存和团队管理的依据较少。';
    if (peer) notes.push('另见'+topicStar(peer)+'，合伙可兼看分工与分配。');
    if (!chart.strong && !chart.main.length) notes.push('日主在四支没有本气根。');
    return [chart.strong?'有自主经营倾向，重产品和服务':'有从商倾向，偏向以专业服务接单',
      '食伤生财，可以理解为客户愿意为一项具体成果付费。对应的经营方式包括'+service+'。'+limits, notes.join('')];
  }
  if (money.prominent) return ['经营事务有依据，独立创业还需另看',
    '财星能说明盘中有经营、交易和资源配置的取象。食伤与财星的衔接较弱，可先比较企业内的运营、采购与客户管理。',notes.join('')];
  if (!target) notes.push('天干和藏干均未见财星。');
  return ['单独从商的倾向较难判断',
    '这里还找不到清楚的食伤生财路径。'+(output.prominent?'能看到技能和作品的线索，能否形成稳定客源还要看实际需求。':'独立经营与受雇工作的取舍，还需看行业经验和已有客户。'),notes.join('')];
}

function relationshipTopic(e, gender) {
  const {day, joined, opposed, money, duty} = e;
  const male = gender === 1;
  const partners = male ? money : duty;
  const primary = male ? '正财' : '正官';
  const secondary = male ? '偏财' : '七杀';
  const spouse = partners.all.find(x=>x.name===primary);
  const extra = partners.all.find(x=>x.name===secondary);
  const notes = [(male?'男命':'女命')+'按传统六亲取法先看'+primary+'，兼看'+secondary+'。'];
  if (spouse) notes.push(primary+'见于'+showPlace(spouse)+'。');
  else notes.push('原局未见'+primary+'。');
  if (extra) notes.push(secondary+'见于'+showPlace(extra)+'。');
  notes.push('日支'+color(day.z)+'为'+ref('宫位','夫妻宫')+'，本气是'+color(day.g)+'（'+ref(day.name)+'）。');
  const ties = [];
  if (joined.length) ties.push('与'+joined.map(branchName).join('、')+ref('地支六合','相合'));
  if (opposed.length) ties.push('与'+opposed.map(branchName).join('、')+ref('六冲','相冲'));
  if (ties.length) notes.push('日支'+color(day.z)+ties.join('，又')+'。');
  const needs = ['尊重彼此的独立空间，能共同做决定','愿意表达感受，能分享日常兴趣','一起安排收支、居住和家庭生活','对承诺认真，能分担家庭责任','理解对方的学习和事业追求，愿意在精神上相互支持'][day.type];
  const opposing = opposed[0];
  let title = ['重平等与独立','重交流和共同兴趣','重生活规划','重承诺与分工','重精神支持'][day.type];
  let text = '从夫妻宫取象，适合的相处方式是'+needs+'。';
  const starInConflict = opposed.find(x => partners.all.some(star => star.i === x.i && star.depth === 0));
  if (starInConflict) {
    text += branchName(starInConflict)+'本气为'+starInConflict.name+'，正好冲到夫妻宫。'+
      (male?'财星同时对应配偶与经济事务，择偶时可多看彼此的消费观和家庭分工。':'官杀同时关联伴侣与责任，择偶时可多看彼此对承诺和个人空间的理解。');
  } else if (spouse) {
    text += male ? '结合正财，择偶时更看重生活有规划、愿意共同经营家庭的伴侣。' :
      '结合正官，择偶时更看重守约、能共同承担家庭责任的伴侣。';
  }
  if (opposing) {
    const other = ['各自的独立空间','表达方式和个人兴趣','收入安排与家庭开支','职责和承诺','进修与家庭支持'][opposing.type];
    title += day.type === 4 && opposing.type === 2 ? '，也看重现实生活的安排' : '，也要协调彼此的生活节奏';
    text += (joined.length?'日支同时逢合、逢冲，亲近和独立两种需求都值得留意。':'日支逢冲，传统上会多看双方生活节奏的差异。');
    text += day.type===4 && opposing.type===2 ?
      '放到婚姻里，最值得提前谈的是一方想进修或换城市时，双方如何平衡陪伴、收入与共同居住。' :
      '谈长期关系时，尤其要看双方对'+other+'的预期是否接近。';
  } else if (joined.length) {
    title += '，也看共同生活的边界';
    text += '夫妻宫逢合，可多看伴侣和双方家庭、工作安排之间如何协调，尤其是哪些决定由两人共同作出。';
  } else {
    text += '夫妻宫与其余三支未见六合、六冲，主要从日支本气和配偶星的位置来看。';
  }
  if (!partners.all.length) text += '盘里缺少配偶星的直接线索，婚恋仍可从夫妻宫讨论。';
  return [title,text,notes.join('')];
}

function directionReading(chart) {
  const e = topicEvidence(chart);
  const [title, lead] = pathSummary(e);
  const topics = [
    ['学业与深造',educationTopic(e)],
    ['就业与事业',careerTopic(e)],
    ['从商与创业',businessTopic(e)],
    ['婚恋与家庭',relationshipTopic(e, state.gender)]
  ];
  const sections = topics.map(([name,[heading,text,evidence]]) =>
    '<section class="lifeTopic"><h3><span>'+name+'</span>'+heading+'</h3><p>'+text+
    '</p><p class="basis"><b>盘面依据</b>　'+evidence+'</p></section>'
  ).join('');
  return '<section class="directions"><div class="directionLead"><h3>'+title+'</h3><p>'+lead+'</p></div>'+
    '<p class="topicNote">按传统十神与宫位取象，供文化学习。升学、就业、经营与婚姻选择还需结合现实条件。</p>'+
    sections+'</section>';
}
// Prefer exposed stems and main qi. Among equally visible matches, prefer
// the pair occupying one pillar, then the shorter distance between pillars.
function matchPatterns(positions, strong) {
  const results = [];
  for (const [name] of patternRows) {
    if (name === '食伤泄秀' && !strong) continue;
    const t = entries.get(name);
    const choices = t.roles.map(role =>
      positions.filter(x => (patternFamilies[role] || [role]).includes(x.name)));
    if (choices.some(list => !list.length)) continue;
    const sets = choices.reduce((sets, list) =>
      sets.flatMap(set => list.map(x => [...set, x])), [[]]);
    const candidates = sets.map(found => {
      const shown = found.filter(x => x.depth < 0).length;
      const depth = Math.max(...found.map(x => x.depth));
      const spread = Math.max(...found.map(x => x.i)) - Math.min(...found.map(x => x.i));
      return {t, found, shown, all: shown === found.length, depth, spread};
    });
    candidates.sort((a,b) => b.shown-a.shown || a.depth-b.depth || a.spread-b.spread);
    results.push(candidates[0]);
  }
  return results.sort((a,b) => Number(b.all)-Number(a.all) || b.shown-a.shown ||
    a.depth-b.depth || a.spread-b.spread);
}

const patternImpact = {
  杀印相生:'面对竞争或严格考核，系统训练和师长指导可能帮你接下更难的任务。印星若难以承接，先感受到的往往是要求高、准备时间短。',
  官印相生:'专业资历容易与岗位责任联系起来。学习有明确目标，也可能过于依赖证书和既定标准来评价自己的能力。',
  食神制杀:'遇到紧迫任务时，倾向凭熟练技术和稳定节奏解决难题。精力有限时，独自承担所有难题也容易分散注意力。',
  伤官佩印:'能看出旧方法的漏洞，也愿意找理论和证据来说明。适合把质疑变成研究问题，难处在于既想独立判断，又很在意权威认可。',
  食神生财:'擅长的技能有机会发展成别人愿意付费的产品或服务。做得细致是长处，反复追加工作却可能挤占学习和休息时间。',
  伤官生财:'容易从市场需求里发现改进机会，适合做产品和方案设计。要留意频繁改方向带来的时间成本。',
  财生官:'经营成果与岗位责任容易连在一起。能调配资源，也可能因接下更多任务而压缩个人安排。',
  财滋杀:'争取业务时也会带来期限、竞争或问责。值得留意的是机会增加时，自己能否同步获得人手和时间。',
  财官印相生:'项目经验、岗位职责和专业进修可以互相支持。若工作占满时间，最容易被挤掉的恰是后续学习。',
  伤官见官:'对规则的质疑可能成为改进流程的动力。涉及评审、上级或合作约定时，表达方式会影响意见能否被采纳。',
  枭神夺食:'可以观察独立钻研和按时完成作品之间的冲突。只有偏印确实压制了食神，才进一步讨论“夺食”。',
  财破印:'现实收入、家庭开支与长期进修可能争用同一份时间和资源。印仍有根或有官杀通关时，这种牵制要看轻一些。',
  比劫夺财:'和同伴合作能扩大分工，利益分配也更值得讲清楚。这组字本身推不出破财。',
  官杀混杂:'不同的考核标准、责任和竞争要求可能同时出现。职责界限越清晰，越容易在多种要求中做选择。',
  食伤泄秀:'精力有机会用在研究、创作、表达和技术实践上。若任务铺得太多，长处也可能变成同时开工、很少收尾。'
};

function patternLine(match,r) {
  const {t, found, all, shown} = match;
  const [first,second] = found;
  const element = x => color(x.g)+wu(x.g);
  let flow;
  if (t.name === '食伤泄秀') flow = color(r.dm)+wu(r.dm)+'生'+element(first);
  else if (t.name === '伤官佩印') flow = element(second)+'克'+element(first)+'，也生'+color(r.dm)+wu(r.dm);
  else if (t.name === '官杀混杂') flow = element(first)+'和'+element(second)+'都克'+color(r.dm)+wu(r.dm);
  else flow = found.map((x,i) => (i ? (index(found[i-1].g,x.g)===1?'生':'克') : '')+element(x)).join('');
  if (['官印相生','杀印相生','财官印相生'].includes(t.name))
    flow += '，再生'+color(r.dm)+wu(r.dm);
  const level = all?'明透':shown?'透干与藏干':'仅见于藏干';
  return '<div class="combo"><div class="row"><strong>'+ref(t.name)+'</strong><small>'+level+
    '</small></div><p>'+topicStars(found)+'。'+flow+'。</p><p class="tryIt"><b>对个人的影响</b>　'+
    patternImpact[t.name]+'</p><p class="subtle">'+detailNotes[t.name][0][1]+'</p></div>';
}

function patternReport(r) {
  const visible = r.patterns.filter(x=>x.shown);
  const hidden = r.patterns.filter(x=>!x.shown);
  const group = (list, title) => list.length ?
    '<details class="patternGroup"><summary>'+title+'（'+list.length+'）</summary>'+
    list.map(x=>patternLine(x,r)).join('')+'</details>' : '';
  return '<p class="subtle">先看明透和本气，再查中余气。下列名称表示可以对照的组合，影响要在相应条件成立时才讨论。</p>'+
    (visible.length ? visible.slice(0,2).map(x=>patternLine(x,r)).join('') :
      '<p>按资料库的组合条件，未见有相关十神透干的搭配。</p>')+
    group(visible.slice(2),'其他有透干的组合与影响')+
    group(hidden,'仅藏于地支的关系，作为补充线索');
}

function shapeOfChart(r,e) {
  const {month,base,dm,sky,p,season} = r;
  const exposed = sky.filter(x=>x.g===base);
  const main = god(base);
  const others = sky.filter(x=>x.g!==base && hide(month).includes(x.g));
  const same = sky.find(x=>sky.filter(y=>x.g===y.g).length>1);
  const pure = sky.every(x=>x.help) && e.branches.every(x=>x.help);
  const bare = sky.every(x=>!x.help) && e.branches.every(x=>!x.help);
  const headline = pure?'印比成势':bare?'克泄耗集中':month+'月'+main+'当令';
  let line = '月支'+color(month)+'以'+color(base)+wu(base)+'为本气，对'+color(dm)+wu(dm)+'日主是'+ref(main)+'。';
  if (pure) {
    line += '除日干外，三干和四支本气全为印比，先按印比成势看，再对照'+ref('从旺')+'与'+ref('从强')+'的条件。';
  } else if (bare) {
    line += '三干和四支本气都未见印比，需再查藏干中能否找到有效的根和印，再讨论'+ref('从弱')+'。';
  } else if (exposed.length) {
    line += '同一个'+base+'又见于'+exposed.map(x=>x.loc).join('、')+'，'+(season===0?'月令与同类天干相呼应。':'可先按'+main+'格的条件核对。');
  } else {
    line += (base===dm?'月支本气与日干相同。':'月支本气没有透出。')+
      (others.length?'月支另有'+topicStars(others)+'透出，也要看它们在局中的作用。':'');
  }
  let link = '';
  if (same) link += placesOf(sky.filter(x=>x.g===same.g))+'同为'+same.name+'，'+
    (r.positions.some(x=>x.depth>=0 && x.type===same.type)?'在地支有同五行的根。':'在地支未见同五行的根。');
  if (e.directTrade) link += titles[e.directTrade.i]+pair(p[e.directTrade.i])+'中'+e.directTrade.name+'生'+e.branches[e.directTrade.i].name+'，能看出食伤生财的关系。';
  if (main==='伤官' && e.rootedStudy && !pure)
    link += '月令伤官、印星有根，可按伤官佩印的条件细查，关键在财星是否牵制印。';
  if (!link && r.patterns[0]?.shown) link = '结合'+topicStars(r.patterns[0].found)+'，可再对照'+ref(r.patterns[0].t.name)+'。';
  const strength = pure && r.main.length ? '身偏旺' : r.strong ? '身偏强' : '身偏弱';
  return '<h2>'+color(dm)+wu(dm)+'日主 · '+headline+
    ' <span style="display:inline-block;color:var(--accent)">初判'+strength+'</span></h2><p>'+line+link+'</p>';
}

function branchForces(r) {
  return '<p class="subtle">再按生、扶、克、泄、耗查四支藏干。</p>'+
    '<div class="forceRows">'+[4,0,3,1,2].map(type=>{
      const xs=r.positions.filter(x=>x.depth>=0 && x.type===type);
      return '<div><b>'+['比劫帮身','食伤泄身','财星耗身','官杀克身','印星生身'][type]+'</b><span>'+
        (xs.length?xs.map(x=>showPlace(x)+'（'+x.name+'·'+['本气','中气','余气'][x.depth]+'）').join('、'):'四支未见')+'</span></div>';
    }).join('')+'</div>';
}

function balanceReport(r,e) {
  const families=['比劫','食伤','财星','官杀','印星'];
  const labels=['同类帮身','食伤泄身','财星耗身','官杀克身','印星生身'];
  const element = type => W[(W.indexOf(wu(r.dm))+type)%5];
  const pool = [...r.sky,...e.branches];
  const pure = pool.every(x=>x.help), bare = pool.every(x=>!x.help);
  const find = type => [...pool,...r.positions.filter(x=>x.depth>0)].filter(x=>x.type===type);
  const onSide = x => r.strong===x.help;
  const pressure = onSide(e.branches[1]) ? e.branches[1] :
    [...e.branches,r.sky.find(onSide)].find(x=>x && onSide(x));
  const type = pressure?.type;
  let problem, reason, relief, limit;
  if (pure || bare) {
    const hidden = r.positions.filter(x=>x.depth>0 && !onSide(x));
    problem = pure ? '印比集中，先辨能否顺势' : '明处缺少印比，先辨日主能否自立';
    reason = pure?'明处与四支本气都在生扶日主，按普通旺衰看，要查这股力量有没有出口。':
      '明处与四支本气都在克泄耗一侧，关键在于藏干里还有多少生扶。';
    relief = hidden.length ? '反方向的字只有'+topicStars(hidden)+'，都藏在中余气。要看岁运中有没有同类透出或补根。':
      '展开藏干也没有相反一侧的字，需要先核对特殊格局的条件。';
    limit = '按普通格局看重制衡，按从格则看能否顺势。两种读法对同一个字的评价可能相反，这里保留分歧。';
  } else {
    const medicines = [
      [1,'食伤能把同类的力量引向表达、创作和成果，也可看官杀能否约束比劫。'],
      [4,'印星既能生身，又能制约食伤，减轻日主的耗泄。'],
      [0,'比劫与日主同类，可以帮身任财。也要看印星是否有根，能否持续生身。'],
      [4,'官杀可以生印，再由印生日主。若有食神制杀，还得看日主能否承担这份泄气。'],
      [2,'财星能制约过多的印，也可看食伤能否把所学转为成果。']
    ];
    const [aid,mechanism]=medicines[type];
    const xs=find(type).filter(x=>x.depth<=0);
    const helpers=find(aid);
    problem = ['同类集中，力量往哪里去','日主根浅，先看食伤泄气','财星耗身，能否承担经营事务','官杀克身，压力能否得到转化','印星生扶偏重，能否化为行动'][type];
    if (type===1 && r.main.length) problem='食伤泄身，现有根气能否承接';
    reason = topicStars(xs)+'，起到'+labels[type]+'的作用。'+
      (r.strong?'本盘先按偏强看，需观察'+families[type]+'继续增加时是否失衡。':
      '本盘暂按偏弱看，'+(r.main.length?'日主虽有本气根，仍需对照生扶。':'日主在四支没有本气根。'));
    if (type===1 && e.money.prominent) reason+='食伤又生财，'+wu(r.dm)+'生'+element(1)+'、'+element(1)+'生'+element(2)+'，还要合看财星带来的耗力。';
    relief = mechanism + (helpers.length?'盘中可查'+topicStars(helpers)+'。':'原局未见'+element(aid)+families[aid]+'，可留意岁运何时补入。');
    const anchors=helpers.filter(x=>x.depth>=0);
    const hit=r.clashes.find(c=>anchors.some(x=>x.i===c.i||x.i===c.j));
    if (hit) {
      const at=anchors.find(x=>x.i===hit.i||x.i===hit.j);
      limit = (anchors.length===1?'地支中仅'+branchName(at)+'这一处藏'+element(aid)+'。':'')+
        branchName(e.branches[hit.i])+'与'+branchName(e.branches[hit.j])+'相冲，牵动'+families[aid]+'所在的'+branchName(at)+'。这处支持要结合冲合看，不能直接删去。';
    } else if (!helpers.length) limit='现有的'+families[type]+'若再从岁运得到同类支持，须同时查有没有其他力量制衡。';
    else if (!anchors.length) limit=families[aid]+'虽在天干可见，地支却没有同五行的根，制衡的依据偏弱。';
    else if (!helpers.some(x=>x.depth<0)) limit=families[aid]+'藏在地支，遇到同类透出的运年，可以再核对这条制衡关系。';
    else limit=families[aid]+'既透干又有根，已有缓解条件。再看岁运有没有冲到根，或增加'+families[type]+'的力量。';
  }
  return '<div class="balance"><h3>'+problem+'</h3><p><b>病在何处</b>　'+reason+'</p>'+
    '<p><b>如何调和</b>　'+relief+'</p><p><b>关键条件</b>　'+limit+'</p></div>'+
    '<p class="subtle">这里沿用《神峰通考》的“病药”说法，指命局中的制约与缓解条件。具体判断采用本页的简化规则。</p>';
}

// Calendar charts use the same ten-year periods and annual pillars in both tabs.
// A manual chart carries no inferred start date or direction.
function yearPillar(year) {
  return U.JIA_ZI[(year-4)%60];
}
function civilYear() {
  return Number(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Hong_Kong',year:'numeric'}).format(new Date()));
}
function selectPeriod(i, preferred=civilYear()) {
  if (!state.periods?.[i]) return;
  period=i;
  const dy=state.periods[i];
  state.focusYear=preferred>=dy.getStartYear() && preferred<=dy.getEndYear() ? preferred : dy.getStartYear();
}
function resetTransit() {
  period=0;
  state.manualPeriod='';
  const y=civilYear();
  state.focusYear=y;
  if (!state.periods) return;
  const last=state.periods.length-1;
  const nearest=Math.max(state.periods[0].getStartYear(),Math.min(y,state.periods[last].getEndYear()));
  selectPeriod(state.periods.findIndex(a=>nearest>=a.getStartYear()&&nearest<=a.getEndYear()),nearest);
}
function transitChoice() {
  const dy=state.periods?.[period];
  const year=state.focusYear||civilYear();
  const years=dy?dy.getLiuNian().map(x=>[x.getYear(),x.getGanZhi()]):[];
  const annual=years.find(v=>v[0]===year)?.[1]||yearPillar(year);
  return {dy,year,annual,years,decade:dy?dy.getGanZhi():state.manualPeriod||''};
}
function transitControls(choice) {
  const {dy,year,years}=choice;
  const option=(value,title,selected)=>'<option value="'+value+'"'+(selected?' selected':'')+'>'+title+'</option>';
  const periods=dy?state.periods.map((x,i)=>option(i,x.getGanZhi()+' · '+x.getStartYear()+'–'+x.getEndYear(),i===period)).join(''):
    option('','仅看流年',!state.manualPeriod)+U.JIA_ZI.map(x=>option(x,x,x===state.manualPeriod)).join('');
  const annuals=dy?years:seq(299,i=>[1901+i,yearPillar(1901+i)]);
  return '<div class="transitFields"><label>'+(dy?'选择大运':'手选已知大运')+
    '<select id="readingPeriod">'+periods+'</select></label><label>选择流年<select id="readingYear">'+
    annuals.map(([y,gz])=>option(y,y+' · '+gz,y===year)).join('')+'</select></label></div>';
}

const transitThemes={
  正印:['深造与资质','进修、考证或申请导师支持','把报名、准备和交付的时间放到一起，检查是否与已有工作冲突。'],
  偏印:['研究与转向','专业转向、研究选题或独立学习','改变方向前先确认已有成果哪些可以保留，给阶段成果定一个完成时间。'],
  比肩:['独立与同伴','独立承担任务、同辈竞争或分工','合作前说清谁能决定方向、谁负责交付，避免同一件事重复投入。'],
  劫财:['合作与分配','合伙、人情往来和资源分配','把投入、署名、分工和退出条件讲清楚，尤其留意口头承诺。'],
  食神:['技能与成果','作品发表、技术服务或教学','先排清交付和维护各占多少时间，给长期积累留出余地。'],
  伤官:['表达与改变','答辩、创新、岗位调整或流程改进','涉及评审和规则变动时，准备好证据与具体替代方案。'],
  正财:['收入与家用','固定报酬、家庭分工或长期经营','核对实际工作量和报酬约定，和家人谈清固定支出由谁承担。'],
  偏财:['项目与经营','项目合作、客户变化与临时机会','核对合作范围、回款约定和后续责任，分清意向与已确认的订单。'],
  正官:['岗位与考核','入职、考核、资格要求和正式承诺','提前核对所需材料、岗位权限和截止时间，尤其留意新增加的责任。'],
  七杀:['竞争与责任','竞争选拔、突发任务和责任变化','把硬性期限、可协商事项和能请求的支持分开，避免责任超过权限。']
};
function formsPair(list,a,b) {
  return list.split(' ').some(pair=>pair===a+b||pair===b+a);
}
function branchLink(a,b) {
  if (a===b) return '同支';
  if (Math.abs(Z.indexOf(a)-Z.indexOf(b))===6) return '相冲';
  if (formsPair(branchPairs,a,b)) return '六合';
  if (formsPair(harmPairs,a,b)) return '相害';
  if (formsPair(breakPairs,a,b)) return '相破';
  return '';
}
function transitPillar(gz,label,r) {
  const [g,z]=gz,main=hide(z)[0],sky=god(g),base=god(main);
  const ties=r.p.flatMap((pillar,i)=>{
    const relation=branchLink(z,pillar[1]);
    if (!relation) return [];
    const name=titles[i][0]+'支'+color(pillar[1]);
    const focus=['家庭背景与外部人际','学业、单位与工作安排','婚恋与共同生活','项目成果和长期计划'][i];
    const text=['相害','相破'].includes(relation)?'核对'+focus+'中容易忽略的约定':relation==='相冲'?'留意'+focus+'中的时间或安排变动':
      relation==='六合'?'关注'+focus+'中的合作与牵挂':'可复查'+focus+'中反复出现的议题';
    return ['与'+name+relation+'，'+text];
  });
  const note=ties.length?color(z)+ties.join('。'+color(z))+'。':'与原局四支未见同支、六合、六冲、六害或六破。';
  const unions=r.p.flatMap(([a],i)=>formsPair(stemPairs,g,a)?[titles[i][0]+'干'+color(a)]:[]);
  const union=unions.length?label+'天干'+color(g)+'与'+unions.join('、')+'有五合关系，暂不论化。':'';
  const sources=r.positions.filter(x=>x.depth>=0 && x.g===g);
  const repeats=r.sky.filter(x=>x.g===g);
  const change=repeats.length?'与原局'+placesOf(repeats)+'同干。':sources.length?
    '原局'+placesOf(sources)+'，在'+label+'天干再见。':g===r.dm?'与日干相同。':'';
  return '<article class="transitLine"><h4>'+label+' '+pair(gz)+' · '+transitThemes[sky][0]+'</h4>'+
    '<p>天干'+color(g)+'为'+ref(sky)+'，地支'+color(z)+'本气'+color(main)+'为'+ref(base)+'。'+change+union+'</p>'+
    '<p>可关注'+transitThemes[sky][1]+(base===sky?'':'，也兼看'+transitThemes[base][1])+'。</p>'+
    '<p class="subtle">'+note+'</p></article>';
}
function transitAdvice(choice,r) {
  const {annual,decade}=choice;
  const y=annual[0],theme=transitThemes[god(y)];
  const paragraphs=[];
  if (decade) {
    const d=decade[0];
    const dyTheme=transitThemes[god(d)][0];
    const link=branchLink(decade[1],annual[1]);
    const flow=index(d,y);
    const relation=['同属'+wu(d),'生流年'+wu(y),'克流年'+wu(y),'受流年'+wu(y)+'所克','受流年'+wu(y)+'所生'][flow];
    const reading=[
      '两者的天干五行相同，可以把'+theme[0]+'当作今年反复核对的重点。',
      '先看大运中的'+dyTheme+'，怎样给这一年的'+theme[0]+'提供条件。',
      '大运里的'+dyTheme+'可能牵制今年的'+theme[0]+'，要核对两者能否兼顾。',
      '今年的'+theme[0]+'可能改变原先围绕'+dyTheme+'的安排。',
      '可把今年的'+theme[0]+'与大运中的'+dyTheme+'联系起来，观察前者能否支持后者。'
    ][flow];
    const pairNote=decade===annual?'岁运干支完全相同，同一主题会被重复提示。':
      link?'运支'+color(decade[1])+'与流年地支'+color(annual[1])+link+'。':'';
    paragraphs.push((flow===0?'大运与流年天干':'运干'+color(d)+wu(d))+relation+'。'+reading+pairNote);
  }
  const important=r.positions.filter(x=>x.depth>=0 && (x.type===0||x.type===4));
  const hit=important.filter(x=>branchLink(annual[1],x.z)==='相冲');
  const movesRoot=hit.length?'流年'+annual[1]+'冲到'+topicStars(hit)+'所在的地支，可复查原局受冲位置对日主的支持。':'';
  const helps=[0,4].includes(index(r.dm,y));
  const branch=hide(annual[1])[0];
  const rooted=wu(branch)===wu(r.dm);
  const already=r.main.length>0;
  const extra=rooted?'流年地支'+color(annual[1])+'的本气'+color(branch)+'与日主同属'+wu(r.dm)+'，'+
    (already?'原有同类根又得到呼应。':'为原局缺少的同类本气根提供了这一年的支持。'):'';
  const focus=r.strong?(helps?'日主原已偏强，流年天干继续生扶，重点看精力能否转成实际成果。':'流年天干带来克泄耗，重点看原有力量是否得到疏导。'):
    (helps?'流年天干增加生扶，可留意能借助的学习资源、团队和同伴。':'流年天干又见克泄耗，要把可用时间和已有责任一起考虑。');
  paragraphs.push(extra+movesRoot+focus+theme[2]);
  return '<div class="yearAdvice"><b>'+choice.year+' 年值得留意</b>'+paragraphs.map(x=>'<p>'+x+'</p>').join('')+'</div>';
}
function transitReading(r) {
  const c=transitChoice();
  const shift=c.dy && c.year===c.dy.getStartYear();
  const note=c.dy?'按起运年份分组，流年以立春为界。'+(shift?'本年是交运年，所选大运只适用于交运之后。':'交运以实际交运日为界。'):
    '手填四柱无法唯一确定起运时间。可单看流年，或手选已知的大运作对照。流年按立春换年。';
  return '<div id="transitReading">'+transitControls(c)+'<p class="subtle">'+note+'</p>'+
    (c.decade?transitPillar(c.decade,c.dy?'大运':'手选大运',r):'')+
    transitPillar(c.annual,c.year+' 流年',r)+transitAdvice(c,r)+
    '<p class="subtle">以上只对照岁运干支、原局十神和天干五合及地支同支、合冲害破。用来提示可复核的事务，不推断具体事件或吉凶。</p></div>';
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
    if (state.periods) selectPeriod(Number(value));
    else state.manualPeriod=value;
  } else if (id==='readingYear') state.focusYear=Number(value);
  else return;
  refreshTransit(id);
});

function analysisReport(){
 const r=readStructure(),{p,dm,month,base,root,sky,clashes}=r;
 const ix=Z.indexOf(month),b=wu(base),w=wu(dm);
 const monthShown=sky.filter(x=>x.g===base);
 const transfer=monthShown.length?'本气'+base+'又透在'+monthShown.map(x=>x.loc).join('、')+'，月支给它提供了本气根。':dm===base?'月支本气与日干相同，日主直接通根于月令。':'月支本气'+base+'没有透到天干，需把它与明透的十神分开看。';
 const rootsText=root.length?root.map(x=>showPlace(x)+'（'+['本气','中气','余气'][x.depth]+'）').join('、')+'，按同五行查根，共有 '+root.length+' 处。':'四个地支都没有藏'+w+'，按同五行查根，日主无根。';
 const help=r.resources.length?'印星见于'+placesOf(r.resources)+'，可以从'+wu(r.resources[0].g)+'生'+w+'来理解。':'天干和藏干中都没有印星。';
 const clashText=clashes.length?clashes.map(({i,j,a,b,root})=>titles[i][0]+'支'+color(a)+'与'+titles[j][0]+'支'+color(b)+'相冲'+(root?'，涉及日主的根':'')).join('。')+'。相冲不能直接把某一支从盘里删掉。':'四支之间未见六冲。';
 const stemLine=sky.map(x=>{
   const foundation=roots(x.g);
   return '<div class="stemLine"><span>'+showPlace(x)+'</span><span>'+ref(x.name)+' · '+effects[x.type]+'</span><span>'+(foundation.length?'通根于'+foundation.join('、'):'地支未见同类根')+'</span></div>'
 }).join('');
 const evidence=topicEvidence(r);
 const sub=(i,title)=>'<h2 id="chapter'+i+'" tabindex="-1" class="readTitle"><span>0'+i+'</span>'+title+'</h2>';
 const shortcuts=['全局','月令','生克','组合','病药','事务','岁运'].map((title,i)=>
   '<button type="button" data-chapter="'+(i+1)+'">'+title+'</button>').join('');
 const key=r.main.length?'本气根 '+r.main.length+' 处':root.length?'根在中气或余气':'地支无同类根';
 return '<article class="analysis"><div class="chapterNav">'+shortcuts+'</div>'+
 sub(1,'整体命局与成因')+'<div class="overview"><div class="row"><small>'+(state.example?'教学示例':'本次排盘')+' · '+p.join('　')+'</small><span class="badge">'+r.axis+'</span></div>'+shapeOfChart(r,evidence)+'<p class="verdictWhy"><b>'+r.tendency+'。</b>'+r.trigger+'</p><p class="counter"><b>还要看</b>　'+r.caveat+'</p>'+(r.hinge?'<p class="turning">'+r.hinge+'</p>':'')+'<div class="readFacts"><span>'+month+'月 · '+god(base)+'</span><span>'+key+'</span><span>印比透干 '+r.support.length+' 处</span></div><details class="decision"><summary>为什么这样判？</summary><p>'+r.trace+'</p><p>这是本工具的简化读法。先看月支本气，再查年、日、时三支中的同类本气根或两处印星，最后比较有根的天干。本气根优先，中余气根只在前者相当时辅助比较。两处本气根又逢月令生扶时优先看强，失令又无本气根、印星本气不到两处时优先看弱。其余情况若地支和有根天干一致指向另一侧，再修正月令初判。相冲另列提示，不直接删根。</p></details></div>'+
 sub(2,'月令和根气')+'<p>'+color(month)+'月从'+gates[ix]+'交节起，到'+gates[(ix+1)%12]+'交节前。月支本气为'+color(base)+b+'，对日主是'+ref(god(base))+'。'+transfer+'</p><p>'+rootsText+help+'</p><p>'+clashText+' <button class="link" data-tab="2">查看合冲</button></p>'+
 sub(3,'哪些字在生扶，哪些字在克泄耗')+'<div class="stemLines">'+stemLine+'</div><p>'+(r.support.length?'生扶一侧有'+placesOf(r.support)+'。':'年、月、时三干都在克泄耗一侧。')+(r.other.length&&r.support.length?'克泄耗一侧有'+placesOf(r.other)+'。':'')+'天干按同五行查根。</p>'+
 branchForces(r)+
 sub(4,'十神组合与个人影响')+patternReport(r)+
 sub(5,'命局的病与药')+balanceReport(r,evidence)+
 sub(6,'学业、事业、从商与婚恋')+directionReading(r)+
 sub(7,'大运流年与注意事项')+transitReading(r)+
 '<p class="note">本页采用传统子平法的简化读法，原局与岁运分开对照。供传统文化学习，不自动推定合化、从格或吉凶。</p><div class="hint"><button data-tab="0">← 回到四柱</button><button data-guide="2">十神速查</button><button data-tab="3">查看大运流年 →</button></div></article>'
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
