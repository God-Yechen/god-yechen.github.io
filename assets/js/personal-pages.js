(() => {
  if (window.__personalPages) return;
  window.__personalPages = true;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (name, attrs = {}, text) => {
    const node = document.createElementNS(NS, name);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    return node;
  };
  let mapCache;
  const regionCache = new Map();
  let activeMap;
  const jsonFetch = async url => {
    const response = await fetch(url);
    if (!response.ok) throw Error(`地图加载失败 (${response.status})`);
    return response.json();
  };
  async function initMap() {
    const root = document.querySelector('[data-footprints]');
    if (activeMap?.root !== root) { activeMap?.dispose(); activeMap = null; }
    if (!root || root.dataset.initialized) return;
    root.dataset.initialized = 'true';
    const container = root.querySelector('.travel-map');
    let animation = 0, detailTimer, disposed = false;
    activeMap = { root, dispose() {
      disposed = true;
      cancelAnimationFrame(animation);
      clearTimeout(detailTimer);
      root.querySelector('dialog[open]')?.close();
    }};
    try {
      const records = JSON.parse(root.querySelector('[data-footprints-data]').textContent).map(r => ({
        ...r, code:String(r.code), cities:(r.cities || []).map(c => typeof c === 'string' ? {name:c, visits:[]} : {...c, visits:c.visits || []})
      }));
      if (!mapCache) mapCache = jsonFetch(root.dataset.mapUrl).catch(e => { mapCache = null; throw e; });
      const geo = await mapCache;
      if (disposed || !root.isConnected) return;
      const html = (tag, cls, text) => {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text !== undefined) node.textContent = text;
        return node;
      };
      // Rebuild the scaffold too: encrypted snapshots may contain the older template.
      root.querySelectorAll('.travel-toolbar,.travel-controls,.travel-legend,.travel-city-dialog,.travel-detail-status').forEach(n => n.remove());
      root.querySelector('.map-help').textContent = '滚轮缩放 · 拖动探索 · 点击城市查看记录';
      const frame = root.querySelector('.travel-map-scroll');
      frame.removeAttribute('tabindex');
      frame.setAttribute('aria-label','可缩放的中国足迹地图');
      const toolbar = html('div','travel-toolbar'), select = html('select','travel-province-select');
      select.setAttribute('aria-label','选择省级地区');
      select.append(new Option('全国 · 选择省份',''));
      records.forEach(r => select.append(new Option(r.name,r.code)));
      const controls = html('div','travel-controls');
      toolbar.append(select); frame.append(toolbar,controls);
      const summary=root.querySelector('.personal-summary');
      summary.classList.add('travel-map-stats');frame.prepend(summary);
      const context=html('div','travel-map-context','点亮走过的城市');context.setAttribute('aria-live','polite');toolbar.prepend(context);
      let panel = root.querySelector('.map-selection');
      const fresh = html('div','map-selection'); panel.replaceWith(fresh); panel = fresh;
      const legend = html('div','travel-legend');
      legend.innerHTML = '<span><i></i>暂无足迹</span><span><i></i>已有足迹</span>';
      const status = html('p','travel-detail-status');
      status.setAttribute('aria-live','polite');
      frame.append(legend);frame.after(status);
      status.classList.add('travel-sr-status');
      const dialog = html('dialog','travel-city-dialog');
      const close = html('button','travel-dialog-close','×');
      close.type = 'button'; close.setAttribute('aria-label','关闭到访记录');
      const details = html('div','travel-city-details'); dialog.append(close,details); root.append(dialog);
      close.onclick = () => dialog.close();
      dialog.onclick = e => {
        const b = dialog.getBoundingClientRect();
        if (e.target === dialog && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)) dialog.close();
      };
      const openCity = (city, recorded = true) => {
          details.replaceChildren(html('span','travel-memory-eyebrow','CITY MEMORY'),html('h2','',city.name));
        const visits = (city.visits || []).filter(v => v && (typeof v === 'string' || v.date));
        details.append(html('p','travel-visit-count',visits.length ? `已记录 ${visits.length} 次到访` : recorded ? '到访次数待补充' : '尚未记录到访'));
        if (!visits.length) details.append(html('p','travel-memory-empty',recorded ? '这一站已经点亮，等你补上旅行的日期与故事。' : '还没有记录这一站，把下一次相遇留给未来。'));
        if(visits.length){
          const dates=visits.map(v=>String(v.date||v)).sort();
          const span=html('div','travel-memory-range');
          span.append(html('span','',`初次相遇 ${dates[0]}`));
          if(dates.length>1)span.append(html('span','',`最近到访 ${dates[dates.length-1]}`));
          details.append(span);
        }
        const list = html('ol','travel-visit-list');
        [...visits].sort((a,b) => String(b.date || b).localeCompare(String(a.date || a))).forEach(v => {
          const li = html('li');
          li.append(html('strong','',typeof v === 'string' ? v : `${v.date}${v.end_date ? ' — '+v.end_date : ''}`));
          if (v.note) li.append(html('p','',v.note));
          list.append(li);
        });
        details.append(list); dialog.showModal();
      };
      // Albers projection, fitted with a single scale for both axes.
      const rad = Math.PI/180, n = (Math.sin(25*rad)+Math.sin(47*rad))/2;
      const C = Math.cos(25*rad)**2+2*n*Math.sin(25*rad), rho0 = Math.sqrt(C-2*n*Math.sin(35*rad))/n;
      const project = ([lon,lat]) => {
        const rho = Math.sqrt(C-2*n*Math.sin(lat*rad))/n, theta = n*(lon-105)*rad;
        return [rho*Math.sin(theta),rho*Math.cos(theta)-rho0];
      };
      const polys = f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
      const south = poly => poly[0].reduce((sum,p) => sum+p[1],0)/poly[0].length < 18;
      const extent = pts => pts.reduce((b,p) => [Math.min(b[0],p[0]),Math.min(b[1],p[1]),Math.max(b[2],p[0]),Math.max(b[3],p[1])],[Infinity,Infinity,-Infinity,-Infinity]);
      const fit = (pts,x,y,w,h) => {
        const [a,b,c,d] = extent(pts), scale = Math.min(w/(c-a),h/(d-b));
        return p => [x+(w-(c-a)*scale)/2+(p[0]-a)*scale,y+(h-(d-b)*scale)/2+(p[1]-b)*scale];
      };
      const features = geo.features.filter(f => f.properties.name);
      const toMain = fit(features.flatMap(f => polys(f).filter(p => !south(p)).flatMap(p => p[0].map(project))),35,30,930,680);
      const point = p => toMain(project(p));
      const southern = geo.features.flatMap(f => polys(f).filter(south).flatMap(p => p[0].map(project)));
      const toSea = fit(southern,848,518,105,135);
      const pathData = (pp,fn) => pp.map(poly => poly.map(ring => ring.map((p,i) => (i?'L':'M')+fn(p).map(v => v.toFixed(3)).join(',')).join('')+'Z').join('')).join('');
      const svg = el('svg',{viewBox:'0 0 1000 760',preserveAspectRatio:'xMidYMid meet',role:'group','aria-label':'中国足迹地图',tabindex:0});
      const defs = el('defs'), world = el('g',{'data-map-world':''}), shapes = el('g');
      const regions = el('g',{class:'travel-regions'}), labels = el('g',{'pointer-events':'none'}), regionLabels = el('g',{class:'travel-region-labels'}), markers = el('g');
      const provinceBorders=el('g',{class:'travel-province-borders','pointer-events':'none','aria-hidden':'true'});
      const urbanDots=el('g',{'pointer-events':'none'}),urbanLabels=el('g',{class:'travel-urban-labels'});
      world.append(shapes,regions,provinceBorders,urbanDots,labels,regionLabels,urbanLabels,markers); svg.append(defs,world);
      const inset = el('g',{class:'travel-sea-inset','aria-label':'南海诸岛'});
      inset.append(el('rect',{x:832,y:485,width:140,height:185,rx:8}),el('text',{x:902,y:505,'text-anchor':'middle'},'南海诸岛')); svg.append(inset);
      const bounds = new Map(), paths = new Map(), regionLayers = new Map();
      let selected = '', view = {x:0,y:0,z:1};
      const pointers = new Map();
      const normalize = name => String(name).replace(/臺/g,'台').replace(/市$/,'');
      const recordedCity = (record,name) => record.cities.find(c => normalize(c.name) === normalize(name));
      const urbanCodes=new Set(['110000','120000','310000','500000','810000','820000']);
      const urbanOffsets={'110000':[-12,-13],'120000':[20,8],'310000':[18,0],'810000':[24,-9],'820000':[-20,18]};
      // Prioritize visited city names, then reveal the remaining labels with zoom.
      const paintLabels = () => {
        const factor = 1000/Math.max(300,svg.getBoundingClientRect().width);
        const blend=Math.max(0,Math.min(1,(view.z-1.5)/.8));
        svg.classList.toggle('is-overview',blend<.5);
        svg.style.setProperty('--travel-detail',blend);
        const placed = [];
        const detailFor=code=>{
          if(!urbanCodes.has(code))return blend;
          const b=bounds.get(code),size=Math.max(b[2]-b[0],b[3]-b[1])*view.z/factor;
          return Math.max(0,Math.min(1,(size-90)/100));
        };
        const place = (node,size) => {
          const dx=+(node.dataset.dx||0)*factor/view.z,dy=+(node.dataset.dy||0)*factor/view.z;
          node.setAttribute('x',+node.dataset.x+dx);node.setAttribute('y',+node.dataset.y+dy);
          const x = (+node.dataset.x+dx)*view.z+view.x, y = (+node.dataset.y+dy)*view.z+view.y;
          const width = node.textContent.length*size*factor, height = size*factor*1.3;
          const box = [x-width/2,y-height,x+width/2,y+4*factor];
          const visible = x > 12 && x < 988 && y > 16 && y < 744 && !placed.some(b => box[0]<b[2]+4 && box[2]>b[0]-4 && box[1]<b[3]+3 && box[3]>b[1]-3);
          node.style.display = visible ? '' : 'none';
          node.setAttribute('font-size',size*factor/view.z);
          node.setAttribute('stroke-width',node.dataset.visited==='true' ? 3*factor/view.z : 0);
          if (visible) placed.push(box);
        };
        // Reserve labels for Hong Kong/Macao and city-level municipalities before collision filtering.
        for(const t of urbanLabels.children){
          const code=t.dataset.code,focus=!selected||selected===code,opacity=focus?1-detailFor(code):.2;
          t.style.opacity=String(opacity);t.style.display='none';
          t.style.pointerEvents=opacity>.3&&focus?'auto':'none';
          if(t.hasAttribute('tabindex'))t.setAttribute('tabindex',opacity>.3&&focus?'0':'-1');
          if(opacity>.08)place(t,13);
        }
        for(const dot of urbanDots.children){dot.setAttribute('r',2.5*factor/view.z);dot.style.opacity=String(1-detailFor(dot.dataset.code));}
        // City fills remain lit even in the nationwide view.
        for (const [code,layer] of regionLayers) {
          const focus=!selected||selected===code,localBlend=detailFor(code);
          layer.shapes.style.setProperty('--travel-detail',localBlend);
          layer.shapes.style.display='';layer.shapes.style.opacity=focus?'1':'.18';
          layer.labels.style.display='';
          for(const t of layer.labels.children){
            const visited=t.dataset.visited==='true';
            t.style.opacity=focus?(visited?'1':String(localBlend)):'0';
            t.style.pointerEvents=focus&&(visited||localBlend>.65)?'auto':'none';
            t.style.display='none';
            t.setAttribute('tabindex',focus&&(visited||localBlend>.65)?'0':'-1');
            if(focus&&visited)place(t,14);
          }
        }
        for (const t of labels.children) {
          const code=t.dataset.code,layer=regionLayers.get(code),focus=!selected||selected===code;
          const reserved=[...urbanLabels.children].some(n=>n.dataset.code===code);
          const opacity=reserved?0:focus?(layer?1-detailFor(code):1):.22;
          t.style.opacity=String(opacity);t.style.display='none';
          if(opacity>.08)place(t,12);
        }
        for(const [code,layer] of regionLayers){
          if(detailFor(code)<=.05||(selected&&selected!==code))continue;
          for(const t of layer.labels.children)if(t.dataset.visited!=='true')place(t,12);
        }
        for (const node of markers.children) {
          const mapped=selected&&regionLayers.get(selected)?.labels;
          const duplicate=mapped&&[...mapped.children].some(t=>normalize(t.textContent)===normalize(node.dataset.name));
          node.style.display=duplicate?'none':'';
          const circle=node.querySelector('circle'),text=node.querySelector('text');
          circle.setAttribute('r',4*factor/view.z);
          text.setAttribute('font-size',14*factor/view.z);
          text.setAttribute('x',+text.dataset.x+8*factor/view.z);
          text.setAttribute('y',+text.dataset.y-8*factor/view.z);
        }
      };
      const paint = () => {
        world.setAttribute('transform',`translate(${view.x} ${view.y}) scale(${view.z})`);
        svg.dataset.zoom = view.z.toFixed(3); inset.style.display = selected || view.z > 1.1 ? 'none' : '';
        paintLabels();
      };
      const limit = v => {
        v.z = Math.max(1,Math.min(600,v.z));
        v.x = Math.max(100-1000*v.z,Math.min(900,v.x));
        v.y = Math.max(76-760*v.z,Math.min(684,v.y));
        return v;
      };
      const visibleCodes = () => selected ? [selected] : view.z < 2.3 ? [] : features.filter(f => {
        const b = bounds.get(String(f.properties.adcode));
        return b && b[0]*view.z+view.x<1000 && b[2]*view.z+view.x>0 && b[1]*view.z+view.y<760 && b[3]*view.z+view.y>0;
      }).map(f => String(f.properties.adcode));
      const centerOf = f => {
        if (Array.isArray(f.properties.centroid || f.properties.center)) return f.properties.centroid || f.properties.center;
        const ring = polys(f).map(p => p[0]).sort((a,b) => b.length-a.length)[0];
        // Area centroid of the largest ring, rather than a bbox label in the sea.
        let area=0,x=0,y=0;
        for (let i=0;i<ring.length-1;i++) {const a=ring[i],b=ring[i+1],cross=a[0]*b[1]-b[0]*a[1];area+=cross;x+=(a[0]+b[0])*cross;y+=(a[1]+b[1])*cross;}
        return area ? [x/(3*area),y/(3*area)] : ring[0];
      };
      const installRegions = (code,data) => {
        if (regionLayers.has(code) || disposed || !root.isConnected) return;
        const record = records.find(r => r.code === code), shapeGroup = el('g',{'clip-path':`url(#travel-clip-${code})`}), labelGroup = el('g');
        const named = data.features.filter(f => f.properties.name).sort((a,b) => Number(!!recordedCity(record,b.properties.name))-Number(!!recordedCity(record,a.properties.name)));
        for (const f of named) {
          const name = f.properties.name, saved = recordedCity(record,name), [x,y] = point(centerOf(f));
          const cityPath = el('path',{d:pathData(polys(f),point),class:'travel-region'+(saved?' has-cities':''),'vector-effect':'non-scaling-stroke','data-code':code});
          cityPath.append(el('title',{},name)); shapeGroup.append(cityPath);
          const t = el('text',{x,y,'data-x':x,'data-y':y,'data-code':code,'data-visited':!!saved,'data-city-lit':!!(urbanCodes.has(code)&&recordedCity(record,record.capital)),class:'travel-region-name',role:'button',tabindex:0,'text-anchor':'middle','aria-label':`${name}，${saved?'查看到访记录':'暂无到访记录'}`},name);
          t.onclick = e => { e.stopPropagation(); openCity(saved || {name,visits:[]},!!saved); };
          t.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') {e.preventDefault();t.onclick(e);} };
          labelGroup.append(t);
        }
        regions.append(shapeGroup); regionLabels.append(labelGroup);
        regionLayers.set(code,{shapes:shapeGroup,labels:labelGroup});
        if (selected === code) {
          status.textContent = ['110000','120000','310000','500000','810000','820000'].includes(code) ? '当前显示区级行政区划；点击名称查看到访记录。' : '当前显示市／州等行政区划；点击名称查看到访记录。';
        }
        paint();
      };
      const loadRegions = async code => {
        if (regionLayers.has(code)) {
          if (selected === code) status.textContent = ['110000','120000','310000','500000','810000','820000'].includes(code) ? '当前显示区级行政区划；点击名称查看到访记录。' : '当前显示市／州等行政区划；点击名称查看到访记录。';
          return;
        }
        if (!regionCache.has(code)) {
          const url = new URL(`footprint-regions/${code}.json`,new URL(root.dataset.mapUrl,location.href));
          const promise = jsonFetch(url).catch(e => {regionCache.delete(code);throw e;});
          regionCache.set(code,promise);
        }
        try { installRegions(code,await regionCache.get(code)); }
        catch (_) { if (!disposed && selected === code) status.textContent = '城市区划加载失败，可切换省份后重试；已有到访记录仍可在下方查看。'; }
      };
      const scheduleDetails = () => {
        clearTimeout(detailTimer);
        detailTimer = setTimeout(() => { if (!disposed) visibleCodes().forEach(loadRegions); },120);
      };
      const move = (target,smooth=false) => {
        cancelAnimationFrame(animation); target = limit(target);
        if (!smooth || matchMedia('(prefers-reduced-motion: reduce)').matches) {view=target;paint();scheduleDetails();return;}
        const from={...view},started=performance.now();
        const step=now => {
          if (disposed || !root.isConnected) return;
          const t=Math.min(1,(now-started)/780),k=1-(1-t)**3;
          view={x:from.x+(target.x-from.x)*k,y:from.y+(target.y-from.y)*k,z:from.z+(target.z-from.z)*k};paint();
          if(t<1) animation=requestAnimationFrame(step); else scheduleDetails();
        }; animation=requestAnimationFrame(step);
      };
      const cityLink = city => {const b=html('button','travel-city-link',city.name);b.type='button';b.onclick=()=>openCity(city);return b;};
      const choose = (code,zoomTo=true) => {
        selected=code;select.value=code;
        svg.classList.toggle('has-selection',!!code);
        svg.querySelectorAll('.travel-province-outline').forEach(p=>p.classList.toggle('is-selected',p.dataset.provinceCode===code));
        paths.forEach((nodes,key) => nodes.forEach(p => {p.classList.toggle('is-selected',key===code);}));
        markers.replaceChildren(); panel.replaceChildren();status.textContent='';
        if(!code) {
          context.textContent='点亮走过的城市';
          panel.append(html('span','travel-memory-eyebrow','PLACES & MEMORIES'),html('h2','','城市记忆'));
          const all=records.flatMap(r=>r.cities.map(city=>({...city,province:r.name,provinceCode:r.code})));
          if(!all.length)panel.append(html('p','travel-empty-copy','山海很远，日子很长。走过的城市与故事，会慢慢留在这里。'));
          else{const grid=html('div','travel-memory-grid');all.forEach(city=>{const card=cityLink(city);card.className='travel-memory-card';card.replaceChildren(html('span','travel-card-province',city.province),html('strong','',city.name),html('span','travel-card-visits',city.visits.length?`${city.visits.length} 次到访`:'已点亮 · 日期待补充'));grid.append(card);});panel.append(grid);}
          if(zoomTo) move({x:0,y:0,z:1},true); else paint();return;
        }
        const r=records.find(r=>r.code===code);context.textContent=r.name;
        panel.append(html('span','travel-memory-eyebrow','PLACES & MEMORIES'),html('h2','',r.name),html('p','travel-province-meta',`已点亮 ${r.cities.length} 个城市 · 省会／驻地 ${r.capital}`));
        if(!r.cities.length) panel.append(html('p','travel-empty-copy','这里的故事，等下一次出发来填写。'));
        const links=html('div','travel-memory-grid');r.cities.forEach(city=>{
          const card=cityLink(city);card.className='travel-memory-card';card.replaceChildren(html('strong','',city.name),html('span','travel-card-visits',city.visits.length?`${city.visits.length} 次到访`:'已点亮 · 日期待补充'));links.append(card);
          if(Array.isArray(city.coordinates)&&city.coordinates.length===2&&city.coordinates.every(Number.isFinite)) {
            const [x,y]=point(city.coordinates),g=el('g',{role:'button',tabindex:0,class:'travel-city-marker','data-name':city.name,'aria-label':`查看${city.name}的到访记录`});
            g.append(el('circle',{cx:x,cy:y}),el('text',{x,y,'data-x':x,'data-y':y},city.name));
            g.onclick=e=>{e.stopPropagation();openCity(city);};g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();g.onclick(e);}};markers.append(g);
          }
        });panel.append(links);
        status.textContent='正在展开城市区划……';loadRegions(code);
        const [a,b,c,d]=bounds.get(code),z=Math.min(560,820/Math.max(c-a,.1),580/Math.max(d-b,.1));
        if(zoomTo) move({z,x:500-(a+c)/2*z,y:370-(b+d)/2*z},true);else {paint();scheduleDetails();}
      };
      for(const f of geo.features) {
        const code=String(f.properties.adcode),r=records.find(r=>r.code===code),pp=polys(f),main=pp.filter(p=>!south(p)),sea=pp.filter(south),nodes=[];
        for(const [set,parent,fn] of [[main,shapes,point],[sea,inset,p=>toSea(project(p))]]) {
          if(!set.length)continue;
          const path=el('path',{d:pathData(set,fn),'fill-rule':'evenodd','vector-effect':'non-scaling-stroke',class:r?'travel-province'+(r.cities.length?' has-cities':'')+(urbanCodes.has(code)&&recordedCity(r,r.capital)?' has-urban-visit':''):'travel-boundary'});
          if(r){path.dataset.code=code;path.setAttribute('aria-label',r.name);nodes.push(path);}parent.append(path);
          if(r){
            const outline=el('path',{d:path.getAttribute('d'),class:'travel-province-outline','data-province-code':code,'fill-rule':'evenodd','vector-effect':'non-scaling-stroke','pointer-events':'none'});
            (parent===shapes?provinceBorders:inset).append(outline);
          }
        }
        if(r){paths.set(code,nodes);bounds.set(code,extent(main.flatMap(p=>p[0].map(point))));
          const clip=el('clipPath',{id:`travel-clip-${code}`});clip.append(el('path',{d:pathData(main,point)}));defs.append(clip);
          const [x,y]=point(f.properties.centroid||f.properties.center),short=r.name.replace(/特别行政区|维吾尔自治区|壮族自治区|回族自治区|自治区|省|市/g,'');
          labels.append(el('text',{x,y,'data-x':x,'data-y':y,'text-anchor':'middle','data-code':code,class:'travel-province-label'},short));
          const city=urbanCodes.has(code)&&recordedCity(r,r.capital);
          if(city||code==='810000'||code==='820000'){
            const [px,py]=point(f.properties.center),[dx,dy]=urbanOffsets[code]||[0,-8];
            const text=el('text',{x:px,y:py,'data-x':px,'data-y':py,'data-dx':dx,'data-dy':dy,'data-code':code,'data-visited':!!city,'text-anchor':'middle',class:'travel-region-name travel-urban-name'},r.capital);
            if(city){text.setAttribute('role','button');text.setAttribute('tabindex','0');text.setAttribute('aria-label',`查看${r.capital}的到访记录`);text.onclick=e=>{e.stopPropagation();openCity(city);};text.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();text.onclick(e);}};}
            urbanLabels.append(text);urbanDots.append(el('circle',{cx:px,cy:py,'data-code':code,class:'travel-urban-dot'}));
          }

        }
      }
      select.onchange=()=>choose(select.value);
      const button=(text,label,fn)=>{const b=html('button','',text);b.type='button';b.setAttribute('aria-label',label);b.onclick=fn;controls.append(b);};
      const zoom=(factor,p={x:500,y:380})=>{
        const z=Math.max(1,Math.min(600,view.z*factor)),ratio=z/view.z;
        if(z<1.05&&selected)choose('',false);
        move({z,x:z===1?0:p.x-(p.x-view.x)*ratio,y:z===1?0:p.y-(p.y-view.y)*ratio});
      };
      button('−','缩小地图',()=>zoom(1/1.4));button('+','放大地图',()=>zoom(1.4));button('全国','恢复全国地图',()=>choose(''));
      const local=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return {x:p.x,y:p.y};};
      svg.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?760:1)*.0015),local(e));},{passive:false});
      let gesture,start,dragged=false;
      const begin=()=>{const list=[...pointers.values()];if(list.length===2){const [a,b]=list;gesture={distance:Math.max(.1,Math.hypot(a.x-b.x,a.y-b.y)),mid:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},view:{...view}};dragged=true;}else gesture=null;};
      svg.onpointerdown=e=>{
        if(e.button!==0||(e.pointerType!=='touch'&&e.target.closest('.travel-city-marker,.travel-region-name')))return;
        cancelAnimationFrame(animation);const p=local(e);pointers.set(e.pointerId,p);
        if(pointers.size===1){start={p,view:{...view},action:e.target.closest('.travel-city-marker,.travel-region-name')};dragged=false;}
        begin();svg.setPointerCapture(e.pointerId);
      };
      svg.onpointermove=e=>{
        if(!pointers.has(e.pointerId))return;
        const p=local(e);pointers.set(e.pointerId,p);
        if(gesture&&pointers.size===2){const [a,b]=[...pointers.values()],mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2},z=Math.max(1,Math.min(600,gesture.view.z*Math.hypot(a.x-b.x,a.y-b.y)/gesture.distance)),ratio=z/gesture.view.z;move({z,x:mid.x-(gesture.mid.x-gesture.view.x)*ratio,y:mid.y-(gesture.mid.y-gesture.view.y)*ratio});}
        else if(start){const dx=p.x-start.p.x,dy=p.y-start.p.y;if(Math.hypot(dx,dy)>5)dragged=true;if(dragged)move({z:view.z,x:start.view.x+dx,y:start.view.y+dy});}
      };
      const end=e=>{
        if(!pointers.has(e.pointerId))return;
        const action=start?.action,tap=!dragged&&pointers.size===1&&e.type==='pointerup';pointers.delete(e.pointerId);
        if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId);
        if(tap&&action)action.dispatchEvent(new MouseEvent('click',{bubbles:true}));
        gesture=null;if(pointers.size){start={p:[...pointers.values()][0],view:{...view}};dragged=true;}else start=null;
      };svg.onpointerup=end;svg.onpointercancel=end;svg.onlostpointercapture=e=>{if(pointers.has(e.pointerId))end(e);};
      const observer=new ResizeObserver(()=>{if(!disposed)paint();});observer.observe(container);
      const dispose=activeMap.dispose;activeMap.dispose=()=>{observer.disconnect();dispose();};
      container.replaceChildren(svg);container.setAttribute('aria-busy','false');choose('',false);
      root.querySelector('[data-city-count]').textContent=new Set(records.flatMap(r=>r.cities.map(c=>`${r.code}/${c.name}`))).size;
      root.querySelector('[data-province-count]').textContent=records.filter(r=>r.cities.length).length;
      root.querySelector('.personal-muted').textContent=records.some(r=>r.cities.length)?'每一站，都是故事':'等下一次出发';
      records.filter(r=>r.cities.length).forEach(r=>loadRegions(r.code));
    }catch(error){
      if(disposed)return;
      container.setAttribute('aria-busy','false');container.replaceChildren();
      const message=document.createElement('p');message.className='map-loading';message.textContent='地图暂时未能加载，请稍后重新打开。';container.append(message);console.error('Footprints map:',error);
    }
  }
  function init() {
    const trigger = document.querySelector('[data-personal-menu]');
    if (trigger && !trigger.dataset.initialized) {
      trigger.dataset.initialized = 'true';
      const dialog = document.getElementById('personal-menu-dialog');
      trigger.addEventListener('click', event => { event.preventDefault(); if (!dialog.open) dialog.showModal(); });
      trigger.addEventListener('keydown', event => { if (event.key === ' ') { event.preventDefault(); trigger.click(); } });
    }
    initMap();
  }
  init(); document.addEventListener('site:content-loaded',init);
})();
