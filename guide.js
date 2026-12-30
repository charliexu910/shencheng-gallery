(() => {
'use strict';
const $=id=>document.getElementById(id);
const atlas=window.SHANGHAI_PREVIEW;
if(!atlas||!atlas.items?.length){
 $('steps').innerHTML='<p>图集清单未载入。<a href="all.html">打开纯图片索引</a></p>';return;
}
const items=atlas.items, byId=new Map(items.map(i=>[i.id,i]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem('sc.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('sc.'+k,JSON.stringify(v))}catch{}}};
const pinned=new Set(store.get('bookmarks',[]).filter(k=>byId.has(k)));
const screens=items.filter(i=>!i.asset);
const topics={
 gallery:['PC 实机','实机图集','按主题看实际游戏界面。点击放大，使用键盘方向键或左右滑动翻页。'],
 city:['上海建筑','城市沙盘','按街区浏览地标、交通和商业建筑。沙盘集中展示全部建筑，位置为适配游戏路网做过调整。'],
 catalog:['物产与建筑','游戏图鉴','查询用途、商品代际和开业条件。编号和用图与本版游戏一致。'],
 search:['跨主题检索','搜索全部内容','可以按地名、行业、商品编号查找，也可以浏览你在这台设备收藏的画面。']
};
const guides=[
 ['看街坊的需求','先查人口和缺什么，再决定在哪里开店。','先选片区','居民人数多的地方，租金和竞争也可能更高。优先找基本需求没有满足、日常客流又能覆盖成本的街口。','Look-Demand','Desk-06-Goods','Desk-05-Opportunity'],
 ['选铺和店型','比较月租、覆盖半径和通勤。','算一笔账','开局现金有限，保证金、进货和工资都会占用现金。对比两间铺的客流，预留几个月固定开支。','Full-CompareBreakEven','Look-Parcel','Look-Types'],
 ['配货与进货','留意进价、运费、库存和保质期。','少一点积压','选好店型再上架。缺货会错过订单，堆满卖不动的商品会占用现金。进口货还要把运费和关税算进毛利。','Look-Goods','Guide-Market','Full-StoreFormats'],
 ['招聘与开业','面积、员工和设备共同限制接待量。','先找瓶颈','单程通勤太远、工资低于本地行情，都可能招不满。如果人手已经不够，单纯扩租很难增加成交。','Full-StoreCapacityDaily','Desk-53-DailyFlow','Full-StaffCosts'],
 ['看销售和周转','每天看缺货、物流和回款，月末核账。','利润和现金分开看','销售额高不等于手上有钱。先付得出下月的房租、货款和工资，再决定扩店。连续出现现金缺口会增加破产风险。','Full-StoreLedger','Desk-34-Store','Full-CashFlow'],
 ['扩张与转型','用供应链、技术或新商圈做第二门生意。','跟着城市变化','关注新开放区域、公共工程和居民消费力。可以向其他企业供货、组建研发团队，或用上市和并购扩张。','Full-GrowthLog','Desk-39-DistrictGuide','Desk-51-Research']
];
const first=slugs=>slugs.map(x=>byId.get(x)).find(Boolean);
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n}
function pictureFor(p){return p.src||'full/'+p.id+'.webp'}
function thumbFor(p){return p.thumb||'thumb/'+p.id+'.webp'}
function setIcon(img,url,alt){img.alt=alt;img.src=url}
const iconCount=items.length-screens.length;
$('totals').textContent=screens.length+' 张实机图'+(iconCount?' · '+iconCount+' 项图鉴':'');
if(!iconCount)document.querySelector('nav a[href="#catalog"]').hidden=true;
const steps=guides.map(g=>first(g.slice(4))).filter(Boolean);
const guideRows=[];
for(let i=0;i<guides.length;i++){
 const g=guides[i],p=first(g.slice(4));if(!p)continue;
 const node=el('button','step');node.type='button';
 const im=el('img');setIcon(im,'art/icon'+i+'.webp','');node.append(im);
 const inline=el('span');inline.append(el('h3','',g[0]),el('p','',g[1]));node.append(inline);
 node.onclick=()=>lesson(guideRows.findIndex(o=>o.p===p));$('steps').append(node);
 guideRows.push({p,g,node});
}
let currentLesson=0,lessonVisible=false,lessonGeneration=0,lessonFull=null,lessonResolved=false;
const starter=$('starter');
starter.loading='lazy';starter.decoding='async';
function upgradeLesson(){
 if(!lessonVisible||lessonFull||lessonResolved)return;
 const selected=guideRows[currentLesson];if(!selected)return;
 const key=lessonGeneration,hi=new Image();
 lessonFull=hi;hi.decoding='async';hi.fetchPriority='low';
 hi.onload=()=>{if(key===lessonGeneration){starter.src=pictureFor(selected.p);lessonFull=null;lessonResolved=true}};
 hi.onerror=()=>{if(key===lessonGeneration)lessonFull=null};
 hi.src=pictureFor(selected.p);
}
if('IntersectionObserver' in window){
 const obs=new IntersectionObserver(entries=>{
  lessonVisible=entries.some(e=>e.isIntersecting);if(lessonVisible)upgradeLesson();
 },{rootMargin:'160px'});
 obs.observe(starter);
}else lessonVisible=true;
function lesson(i){
 currentLesson=i;
 const selected=guideRows[i];if(!selected)return;
 const {p,g}=selected;
 guideRows.forEach((o,j)=>{o.node.classList.toggle('on',i===j);o.node.setAttribute('aria-pressed',i===j?'true':'false')});
 ++lessonGeneration;lessonResolved=false;
 if(lessonFull){lessonFull.onload=lessonFull.onerror=null;lessonFull.removeAttribute('src');lessonFull=null}
 setIcon(starter,thumbFor(p),p.title);
 upgradeLesson();
 $('step-note').replaceChildren(el('b','',g[2]),document.createTextNode(g[3]));
}
lesson(0);
$('lesson-shot').onclick=()=>{if(guideRows[currentLesson])view(guideRows[currentLesson].p,steps)};
let mode='home',scope='',query='',bookmarked=false,page=0,visible=[],queue=[],shown=null,backRoute='',lastFocus=null;
function card(p,list,feature=false){
 const b=el('button',feature?'feature':'screen'+(p.asset?' tile':'')),im=el('img','preview');
 b.type='button';b.dataset.key=p.id;im.loading='lazy';im.decoding='async';
 setIcon(im,thumbFor(p),'');b.append(im);
 const box=el('span','body');box.append(el('small','',p.group+(pinned.has(p.id)?' · 已收藏':'')),el('strong','',p.title));
 if(!p.asset&&p.description)box.append(el('em','',p.description));
 b.append(box);b.onclick=()=>view(p,list);return b;
}
const picks=[['Desk-03-First','Look-Map'],['Desk-34-Store','Full-StoreRacks'],['Desk-50-Peers','Full-MarketExits'],['Desk-16-Urban','Hero-02'],['Desk-08-Stocks','Full-EquityMarket'],['Hero-01','Desk-07-Mature']].map(first).filter(Boolean);
for(const p of picks)$('features').append(card(p,picks,true));
function go(path){if(location.hash==='#'+path)route();else location.hash=path}
function groupSet(){
 const list=mode==='gallery'?screens.filter(p=>p.kind!=='city'):mode==='search'?items:items.filter(p=>p.kind===mode);
 return list;
}
function filterHeader(){
 const list=groupSet();
 const groups=[...new Set(list.map(p=>p.group))];
 const show=mode==='catalog'?['商品','建筑','地标图标','门店与导航']:mode==='gallery'?['开局与设置','商铺与经营','产业与研发','资本与证券','地产与竞拍','市政与民生']:mode==='city'?['浦东','黄浦','静安','虹桥','徐汇']:[];
 const controls=$('sections');controls.replaceChildren();
 function tab(label,key){
  const b=el('button',scope===key?'on':'',label);b.setAttribute('aria-pressed',(scope===key)+'');
  b.onclick=()=>{scope=key;page=0;filterHeader();render()};controls.append(b)
 }
 if(show.length){tab('全部','');for(const gp of show)if(list.some(p=>p.group===gp||p.tag===gp))tab(gp,gp)}
 const sel=$('category');sel.replaceChildren(new Option('选择全部分类',''));
 for(const group of groups){const size=list.filter(i=>i.group===group).length;sel.add(new Option(group+'  ·  '+size,group))}
 if(scope&&!groups.includes(scope))sel.add(new Option(scope,scope));
 sel.value=scope;
}
function render(){
 const list=groupSet(),words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 visible=list.filter(p=>(!scope||scope===p.group||scope===p.tag)&&(!bookmarked||pinned.has(p.id))&&words.every(k=>p.words.includes(k)));
 const catalog=mode==='catalog',count=catalog?60:18,pages=Math.ceil(visible.length/count);
 page=Math.max(0,Math.min(page,pages-1));
 $('results').textContent=visible.length+' 项'+(pages>1?'  ·  第 '+(page+1)+' / '+pages+' 页':'');
 $('pinfilter').setAttribute('aria-pressed',String(bookmarked));$('pinfilter').textContent=bookmarked?'查看全部':'收藏';
 const latest=byId.get(store.get('last',''));
 $('continue').hidden=!latest||!visible.includes(latest);$('continue').onclick=()=>view(latest,visible);
 $('cards').classList.toggle('atlas',catalog);
 const shownEntries=visible.slice(page*count,(page+1)*count);
 $('cards').replaceChildren(...shownEntries.map(p=>card(p,visible)));
 if(!visible.length)$('cards').append(el('div','empty',bookmarked?'没有匹配的收藏。浏览图片时可以点“收藏”。':'没有匹配的内容，试试其他关键词或重置筛选。'));
 const pager=$('pager');pager.replaceChildren();
 if(pages>1){
  const change=n=>{page=n;render();$('library').scrollIntoView({block:'start'})};
  const prev=el('button','minor','上一页'),next=el('button','minor','下一页');
  prev.disabled=!page;next.disabled=page+1>=pages;prev.onclick=()=>change(page-1);next.onclick=()=>change(page+1);
  const select=el('select');select.setAttribute('aria-label','页码');const wrap=el('div','select');wrap.append(select);
  for(let i=0;i<pages;i++)select.add(new Option((i+1)+' / '+pages,i,false,page===i));
  select.onchange=()=>change(+select.value);pager.append(prev,wrap,next);
 }
}
for(const p of items)p.words=[p.id,p.title,p.group,p.tag,p.description,...(p.keywords||[])].filter(Boolean).join(' ').toLowerCase();
$('category').onchange=e=>{scope=e.target.value;page=0;filterHeader();render()};
$('q').oninput=e=>{query=e.target.value;page=0;render()};
$('reset').onclick=()=>{query=scope=$('q').value='';bookmarked=false;page=0;filterHeader();render()};
$('pinfilter').onclick=()=>{bookmarked=!bookmarked;page=0;render()};
$('finder').onclick=()=>{go('search');requestAnimationFrame(()=>$('q').focus())};
let zoom=1,dx=0,dy=0,w0=0,h0=0,down=new Map(),baseDistance=0,startZoom=1,swipe=null,tapTime=0,pending=0;
const box=$('viewer'),frame=$('viewport'),pic=$('picture');
function repaint(){
 const maxX=Math.max(0,(w0*zoom-frame.clientWidth)*.5),maxY=Math.max(0,(h0*zoom-frame.clientHeight)*.5);
 dx=Math.min(maxX,Math.max(-maxX,dx));dy=Math.min(maxY,Math.max(-maxY,dy));
 pic.style.transform='translate(-50%,-50%) translate('+dx+'px,'+dy+'px) scale('+zoom+')';
 $('zoomread').textContent=Math.round(zoom*100)+'%';pic.style.cursor=zoom>1?'grab':'zoom-in';
 $('minus').disabled=zoom<=1;$('plus').disabled=zoom>=6;
}
function fit(preserve=false){
 if(!shown||!pic.naturalWidth)return;
 const factor=Math.min(frame.clientWidth/pic.naturalWidth,frame.clientHeight/pic.naturalHeight,shown.asset?2.3:3);
 const oldW=w0,oldH=h0;
 w0=Math.floor(pic.naturalWidth*factor);h0=Math.floor(pic.naturalHeight*factor);
 pic.style.width=w0+'px';pic.style.height=h0+'px';
 if(preserve===true&&oldW&&oldH){dx*=w0/oldW;dy*=h0/oldH}
 else{zoom=1;dx=dy=0}
 repaint()
}
function magnify(f,x,y){
 const b=frame.getBoundingClientRect(),n=Math.max(1,Math.min(6,f));
 x=x==null?0:x-b.left-b.width*.5;y=y==null?0:y-b.top-b.height*.5;
 dx=x+(dx-x)*n/zoom;dy=y+(dy-y)*n/zoom;zoom=n;repaint()
}
function bookmarkLabel(){
 $('save').setAttribute('aria-pressed',String(pinned.has(shown.id)));$('save').textContent=pinned.has(shown.id)?'已收藏':'收藏';
}
function view(p,list){
 if(!p)return;queue=list.includes(p)?list.slice():[p];
 if(!shown){
  lastFocus=document.activeElement;backRoute=location.hash;history.pushState({scPhoto:true},'', '#photo/'+encodeURIComponent(p.id));
 }else history.replaceState(history.state,'','#photo/'+encodeURIComponent(p.id));
 show(p);
}
let activeFull=null;
function cancelViewerLoad(){
 ++pending;
 if(activeFull){activeFull.onload=activeFull.onerror=null;activeFull.removeAttribute('src');activeFull=null}
}
function prefetchNext(key,j){
 const nextPhoto=queue[j+1],connection=navigator.connection;
 if(!nextPhoto||connection?.saveData||/2g|3g/.test(connection?.effectiveType||''))return;
 const job=()=>{if(key!==pending||!shown)return;const pre=new Image();pre.fetchPriority='low';pre.src=pictureFor(nextPhoto)};
 if('requestIdleCallback' in window)window.requestIdleCallback(job);
 else setTimeout(job,250);
}
function show(p){
 cancelViewerLoad();
 shown=p;const j=queue.indexOf(p);
 down.clear();swipe=null;zoom=1;dx=dy=0;tapTime=0;
 if(!box.hasAttribute('open')){
   if(box.showModal)box.showModal();else box.setAttribute('open','');
   document.body.classList.add('browsing');
 }
 bookmarkLabel();store.set('last',p.id);$('caption').textContent=p.title;$('position').textContent=(j+1)+' / '+queue.length;
 $('previous').disabled=j<=0;$('next').disabled=j+1>=queue.length;
 $('context').textContent=p.group+' · '+(p.description||p.title);
 $('related').replaceChildren();
 for(const key of (p.related||[]).slice(0,4)){
   const t=byId.get(key);if(!t||t===p)continue;
   const n=el('button','',t.title);n.onclick=()=>view(t,queue.includes(t)?queue:items.filter(o=>o.kind===t.kind));$('related').append(n);
 }
 $('related').hidden=!$('related').childNodes.length;
 const full=pictureFor(p),thumb=thumbFor(p),key=pending,status=$('loadstate');
 status.style.cssText='';
 $('raw').href=full;status.textContent='载入高清图…';pic.style.visibility='hidden';pic.classList.toggle('square',!!p.asset);pic.alt=p.title;
 pic.decoding='async';pic.fetchPriority='high';
 let previewReady=false,fullFailed=false;
 function display(url,isFull){
  if(key!==pending)return;
  let displayed=false;
  const loaded=()=>{
   if(key!==pending||displayed)return;displayed=true;
   fit(isFull&&previewReady);pic.style.visibility='visible';
   if(isFull){status.textContent='';prefetchNext(key,j)}
   else{previewReady=true;status.style.cssText='top:auto;bottom:12px;transform:translateX(-50%);font-size:.85rem;background:#102b32dc;color:white;padding:5px 10px;border-radius:6px;white-space:nowrap';status.textContent=fullFailed?'高清图未能载入，当前为预览。':'高清图加载中…'}
  };
  pic.onload=loaded;
  pic.onerror=()=>{
   if(key!==pending)return;
   if(isFull){fullFailed=true;if(thumb!==full)display(thumb,false);else $('loadstate').textContent='图片未能载入，请点原图重试。'}
   else if(fullFailed)$('loadstate').textContent='图片未能载入，请点原图重试。';
  };
  pic.src=url;
  if(pic.complete&&pic.naturalWidth)loaded();
 }
 if(thumb===full){display(full,true)}
 else{
  // A cached thumbnail is visible immediately; the full image loads separately.
  display(thumb,false);
  const hi=new Image();activeFull=hi;hi.decoding='async';hi.fetchPriority='high';
  hi.onload=()=>{if(key!==pending)return;activeFull=null;display(full,true)};
  hi.onerror=()=>{if(key!==pending)return;activeFull=null;fullFailed=true;$('loadstate').textContent=previewReady?'高清图未能载入，当前为预览。':'图片未能载入，请点原图重试。'};
  hi.src=full;
 }
 document.title=p.title+' · 申城商路';
}
function closePhoto(){
 if(!shown)return;
 if(history.state?.scPhoto)history.back();else go(shown.kind);
}
function dismiss(){
 cancelViewerLoad();
 shown=null;down.clear();document.body.classList.remove('browsing');
 if(box.close)box.close();else box.removeAttribute('open');
 if(topics[mode])render();
 const handle=lastFocus?.dataset?.key;
 if(handle)Array.from(document.querySelectorAll('button[data-key]')).find(b=>b.dataset.key===handle)?.focus({preventScroll:true});
 else lastFocus?.focus?.({preventScroll:true});
}
function next(dir){if(!shown)return;const k=queue.indexOf(shown)+dir;if(k>=0&&k<queue.length)view(queue[k],queue)}
$('close').onclick=closePhoto;box.addEventListener('cancel',e=>{e.preventDefault();closePhoto()});
$('next').onclick=()=>next(1);$('previous').onclick=()=>next(-1);
$('plus').onclick=()=>magnify(zoom*1.33);$('minus').onclick=()=>magnify(zoom/1.33);$('fit').onclick=fit;
$('save').onclick=()=>{if(pinned.has(shown.id))pinned.delete(shown.id);else pinned.add(shown.id);store.set('bookmarks',Array.from(pinned));bookmarkLabel()};
$('link').onclick=async()=>{
 const target=location.protocol==='file:'?'https://shanghai.charliexu.cn/'+location.hash:location.href;
 try{await navigator.clipboard.writeText(target);$('link').textContent='已复制';setTimeout(()=>$('link').textContent='复制链接',1400)}
 catch{window.prompt('复制当前图片链接',target)}
};
frame.addEventListener('wheel',e=>{e.preventDefault();magnify(zoom*(e.deltaY<0?1.16:1/1.16),e.clientX,e.clientY)},{passive:false});
frame.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;frame.setPointerCapture(e.pointerId);down.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(down.size===1)swipe={x:e.clientX,y:e.clientY,t:Date.now(),kind:e.pointerType};
 if(down.size===2){swipe=null;const [a,b]=down.values();baseDistance=Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));startZoom=zoom}
});
frame.addEventListener('pointermove',e=>{
 const p=down.get(e.pointerId);if(!p)return;
 const prevX=p.x,prevY=p.y;p.x=e.clientX;p.y=e.clientY;
 if(down.size===2){const [a,b]=down.values();magnify(startZoom*Math.hypot(a.x-b.x,a.y-b.y)/baseDistance,(a.x+b.x)/2,(a.y+b.y)/2)}
 else if(zoom>1){dx+=p.x-prevX;dy+=p.y-prevY;repaint()}
});
frame.addEventListener('pointerup',e=>{
 down.delete(e.pointerId);if(!swipe||down.size)return;
 const x=e.clientX-swipe.x,y=e.clientY-swipe.y,age=Date.now()-swipe.t;
 if(zoom===1&&age<650&&Math.abs(x)>47&&Math.abs(x)>Math.abs(y)*1.6)next(x<0?1:-1);
 else if(Math.abs(x)+Math.abs(y)<9&&age<280){
    if(swipe.kind==='mouse'||Date.now()-tapTime<335){if(zoom>1)fit();else magnify(2.1,e.clientX,e.clientY)}
    tapTime=Date.now();
 }
 swipe=null;
});
frame.addEventListener('pointercancel',e=>{down.delete(e.pointerId);swipe=null});
window.addEventListener('resize',()=>{if(shown)fit()});
window.addEventListener('keydown',e=>{
 if(!shown){if(e.key==='/'&&e.target.tagName!=='INPUT'){e.preventDefault();$('finder').click()}return}
 switch(e.key){case 'ArrowLeft':next(-1);break;case 'ArrowRight':next(1);break;case 'Escape':closePhoto();break;
 case '+':case '=':magnify(zoom*1.36);break;case '-':magnify(zoom/1.36);break;case '0':fit();break;default:return}
 e.preventDefault();
});
function route(){
 const path=location.hash.slice(1)||'home';
 if(path.startsWith('photo/')){
    let p;try{p=byId.get(decodeURIComponent(path.slice(6)))}catch{}
    if(p){
       if(!queue.includes(p))queue=items.filter(x=>x.kind===p.kind);
       show(p);return;
    }
 }
 const restored=!!shown&&location.hash===backRoute;
 if(shown)dismiss();
 const prev=mode;
 mode=topics[path]?path:path==='play'?'play':'home';
 const library=!!topics[mode];
 document.title=(library?topics[mode][1]+' · ':'')+'申城商路';
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+mode));
 $('opening').hidden=library;$('play').hidden=library;$('featured').hidden=library;$('library').hidden=!library;
 if(library){
  if(prev!==mode){scope='';query=$('q').value='';bookmarked=false;page=0}
  [$('edition').textContent,$('view-title').textContent,$('view-text').textContent]=topics[mode];
  filterHeader();render();
 }
 if(!restored)requestAnimationFrame(()=>{if(mode==='play')$('play').scrollIntoView();else window.scrollTo(0,0)});
}
window.addEventListener('hashchange',route);route();
})();
