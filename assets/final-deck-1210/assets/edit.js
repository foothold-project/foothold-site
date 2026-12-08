/* 덱 편집 모드 v3 (큰 바탕 위 카메라 덱). deck2 edit.js 를 바탕 좌표로 옮김.
   E: 켜고 끄기 · 클릭: 고르기 · Shift+클릭: 여러 개 · Alt+클릭 또는 [: 바깥 칸 고르기
   끌기: 옮기기 (8 px 격자, Alt 로 풀기) · 오른쪽 아래 손잡이: 크기 (그림 · 영상은 비율 고정, Shift 로 풀기)
   방향키 1 px · Shift+방향키 10 px · Alt+방향키 크기 · 두 번 누르기: 글 고치기
   Ctrl+S 저장 (layout.json) · Ctrl+Z 되돌리기 · Delete: 고른 칸 원래대로
   고를 수 있는 것: 지금 카메라가 머문 쪽 (.frame.active) 안의 칸. 전체 지도에서는 고르지 않음.
   좌표: 바탕 (9600x5400) 의 px. 쪽은 바탕 위 배율 1 이라 쪽 안 px 와 같다. 화면 px 는 (무대 배율 x 카메라 배율) 로 나눔.
   저장 키: data-eid (없으면 「쪽이름:자식 번호 경로」). 편집 중에는 쪽 넘김 키가 막힘. PageDown / PageUp 으로 넘김. */
(function(){
const WORLD=document.getElementById('world');
const WW=WORLD.offsetWidth||9600;
const frames=()=>[...document.querySelectorAll('.frame')];
const active=()=>document.querySelector('.frame.active');
let L={};            // eid -> {stop,dx,dy,w,h,html}
let on=false,sel=[],hist=[],drag=null,editing=null;
const isMedia=el=>/^(IMG|VIDEO|CANVAS|IFRAME|svg)$/i.test(el.tagName);
function eid(el){
  if(el.dataset.eid)return el.dataset.eid;
  const s=el.closest('.frame');const path=[];let n=el;
  while(n&&n!==s){path.unshift([...n.parentNode.children].indexOf(n));n=n.parentNode;}
  return (s?s.dataset.stop:'?')+':'+path.join('.');
}
function find(id){
  const byData=document.querySelector('[data-eid="'+CSS.escape(id)+'"]');if(byData)return byData;
  const m=/^([\w-]+):([\d.]+)$/.exec(id);if(!m)return null;let n=document.querySelector('.frame[data-stop="'+CSS.escape(m[1])+'"]');if(!n)return null;
  for(const k of m[2].split('.').map(Number)){n=n&&n.children[k];}return n||null;
}
function apply(el,o){
  if(!el||!o)return;
  el.style.translate=(o.dx||o.dy)?(o.dx||0)+'px '+(o.dy||0)+'px':'';
  if(o.w!=null){el.style.width=o.w+'px';el.style.maxWidth='none';}
  if(o.h!=null){el.style.height=o.h+'px';el.style.maxHeight='none';}
  if(o.html!=null&&el.innerHTML!==o.html)el.innerHTML=o.html;
}
function applyAll(){for(const id in L)apply(find(id),L[id]);}
/* 화면 px 하나가 바탕 몇 px 인가: 바탕의 화면 폭 / 바탕 폭 (무대 배율 x 카메라 배율) */
function scale(){return WORLD.getBoundingClientRect().width/WW;}
function snap(){hist.push(JSON.stringify(L));if(hist.length>200)hist.shift();}
function o(el){const id=eid(el);const f=el.closest('.frame');return L[id]||(L[id]={stop:f?f.dataset.stop:'',dx:0,dy:0});}
function setDirty(v){bar&&(bar.querySelector('.st').textContent=v?'저장 안 됨':'저장됨');}

/* 화면 위 도구 */
const css=document.createElement('style');css.textContent=`
.ed-on .frame.active *{cursor:default;pointer-events:auto!important}
.ed-on .frame.active :is(.cam,.traveler,aside,[data-step]:not(.on),[data-only]:not(.on)){pointer-events:none!important}
.ed-sel{outline:2px solid #00C389!important;outline-offset:1px}
.ed-hover{outline:1px dashed rgba(0,195,137,.7)!important}
#ed-bar{position:fixed;left:12px;bottom:12px;z-index:99999;display:none;gap:6px;align-items:center;flex-wrap:wrap;max-width:calc(100vw - 24px);background:#111;color:#eee;font:13px/1.2 system-ui,sans-serif;padding:8px 10px;border-radius:8px;box-shadow:0 4px 18px rgba(0,0,0,.5)}
#ed-bar button{background:#2a2a2a;color:#eee;border:1px solid #444;border-radius:5px;padding:4px 8px;font:inherit;cursor:pointer}
#ed-bar button:hover{background:#00C389;color:#000}
#ed-bar .v{font-variant-numeric:tabular-nums;min-width:260px;color:#9fe}
#ed-handle{position:fixed;width:14px;height:14px;background:#00C389;border:2px solid #000;border-radius:3px;z-index:99998;display:none;cursor:nwse-resize}
.ed-on #ed-bar{display:flex}`;
document.head.append(css);
const bar=document.createElement('div');bar.id='ed-bar';
bar.innerHTML='<b>편집</b><span class="v">고른 칸 없음</span>'+
 '<button data-a="left">왼쪽 맞춤</button><button data-a="hc">가운데</button><button data-a="top">위 맞춤</button><button data-a="vc">세로 가운데</button>'+
 '<button data-a="dh">가로 같은 간격</button><button data-a="dv">세로 같은 간격</button><button data-a="same">같은 크기</button>'+
 '<button data-a="reset">원래대로</button><button data-a="save">저장</button><span class="st">저장됨</span>';
document.body.append(bar);
const handle=document.createElement('div');handle.id='ed-handle';document.body.append(handle);

/* 쪽 기준 좌표 (쪽 왼쪽 위 = 0,0). 쪽은 바탕 위 배율 1 이므로 바탕 좌표 = 쪽 left/top + 이 값 */
function rect(el){const k=scale(),f=el.closest('.frame')||active(),fr=f.getBoundingClientRect(),r=el.getBoundingClientRect();return{x:(r.left-fr.left)/k,y:(r.top-fr.top)/k,w:r.width/k,h:r.height/k,fx:f.offsetLeft,fy:f.offsetTop};}
function info(){
  const v=bar.querySelector('.v');
  if(!sel.length){v.textContent='고른 칸 없음';handle.style.display='none';return;}
  const r=rect(sel[0]);
  v.textContent=(sel.length>1?sel.length+' 개 · ':'')+'x '+Math.round(r.x)+' y '+Math.round(r.y)+' w '+Math.round(r.w)+' h '+Math.round(r.h)+' · 바탕 '+Math.round(r.fx+r.x)+', '+Math.round(r.fy+r.y);
  const last=sel[sel.length-1].getBoundingClientRect();
  Object.assign(handle.style,{display:'block',left:(last.right-7)+'px',top:(last.bottom-7)+'px'});
}
function select(el,add){
  if(!add){sel.forEach(x=>x.classList.remove('ed-sel'));sel=[];}
  if(el&&!sel.includes(el)){sel.push(el);el.classList.add('ed-sel');}
  info();
}
function pickAt(x,y){
  const s=active();if(!s)return null;const sr=s.getBoundingClientRect();
  for(const t of document.elementsFromPoint(x,y)){
    if(!s.contains(t)||t===s||t.closest('.cam,.traveler,aside'))continue;
    if(t.closest('[data-step]:not(.on),[data-only]:not(.on)'))continue;
    const r=t.getBoundingClientRect();const cover=r.width*r.height>=0.85*sr.width*sr.height;
    if(cover&&!isMedia(t)&&!t.textContent.trim())continue; // 화면 덮개는 건너뜀
    return t;}
  return null;
}
function moveBy(el,dx,dy){const p=o(el);p.dx=Math.round((p.dx||0)+dx);p.dy=Math.round((p.dy||0)+dy);apply(el,p);}
function sizeTo(el,w,h){const p=o(el);p.w=Math.max(8,Math.round(w));p.h=Math.max(8,Math.round(h));apply(el,p);}
function align(a){
  if(!sel.length)return;snap();const R=sel.map(rect);
  if(a==='left'){const x=Math.min(...R.map(r=>r.x));sel.forEach((e,i)=>moveBy(e,x-R[i].x,0));}
  if(a==='top'){const y=Math.min(...R.map(r=>r.y));sel.forEach((e,i)=>moveBy(e,0,y-R[i].y));}
  if(a==='hc'){const c=sel.length>1?R[0].x+R[0].w/2:800;sel.forEach((e,i)=>moveBy(e,c-(R[i].x+R[i].w/2),0));}
  if(a==='vc'){const c=sel.length>1?R[0].y+R[0].h/2:450;sel.forEach((e,i)=>moveBy(e,0,c-(R[i].y+R[i].h/2)));}
  if(a==='same'&&sel.length>1){sel.slice(1).forEach(e=>sizeTo(e,R[0].w,R[0].h));}
  if((a==='dh'||a==='dv')&&sel.length>2){
    const X=a==='dh'?'x':'y',W=a==='dh'?'w':'h';const ord=sel.map((e,i)=>({e,r:R[i]})).sort((p,q)=>p.r[X]-q.r[X]);
    const span=ord[ord.length-1].r[X]+ord[ord.length-1].r[W]-ord[0].r[X];const tot=ord.reduce((s,p)=>s+p.r[W],0);const gap=(span-tot)/(ord.length-1);
    let pos=ord[0].r[X];ord.forEach(p=>{const d=pos-p.r[X];a==='dh'?moveBy(p.e,d,0):moveBy(p.e,0,d);pos+=p.r[W]+gap;});}
  if(a==='reset'){sel.forEach(e=>{delete L[eid(e)];e.style.translate='';e.style.width='';e.style.height='';e.style.maxWidth='';e.style.maxHeight='';});}
  setDirty(true);info();
}
async function save(){
  const body=JSON.stringify(L,null,1);
  try{const r=await fetch('layout.json',{method:'PUT',headers:{'Content-Type':'application/json'},body});if(!r.ok)throw Error(r.status);setDirty(false);bar.querySelector('.st').textContent='저장됨 (layout.json)';}
  catch(e){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'application/json'}));a.download='layout.json';a.click();
    bar.querySelector('.st').textContent='서버 저장 안 됨 · layout.json 을 받았습니다. 덱 폴더에 넣으세요';}
  try{localStorage.setItem('deck-v4-layout',body);}catch(e){}
}
bar.addEventListener('click',e=>{const a=e.target.dataset&&e.target.dataset.a;if(!a)return;e.stopPropagation();a==='save'?save():align(a);});

function toggle(){
  on=!on;document.documentElement.classList.toggle('ed-on',on);
  if(!on){select(null);if(editing){editing.contentEditable='false';editing=null;}}
}
/* 쪽 넘김보다 먼저 키를 받음 */
addEventListener('keydown',e=>{
  if(editing){if(e.key==='Escape'){editing.blur();}e.stopImmediatePropagation();return;}
  if((e.key==='e'||e.key==='E')&&!e.ctrlKey&&!e.metaKey){toggle();e.preventDefault();e.stopImmediatePropagation();return;}
  if(!on)return;
  const ctrl=e.ctrlKey||e.metaKey;
  if(ctrl&&e.key.toLowerCase()==='s'){e.preventDefault();save();}
  else if(ctrl&&e.key.toLowerCase()==='z'){e.preventDefault();if(hist.length){
      for(const id in L){const el=find(id);if(el){el.style.translate='';el.style.width='';el.style.height='';}}
      L=JSON.parse(hist.pop());applyAll();setDirty(true);info();}}
  else if(e.key.startsWith('Arrow')&&sel.length){
    e.preventDefault();snap();const st=e.shiftKey?10:1;const dx=e.key==='ArrowLeft'?-st:e.key==='ArrowRight'?st:0,dy=e.key==='ArrowUp'?-st:e.key==='ArrowDown'?st:0;
    sel.forEach(el=>{if(e.altKey){const r=rect(el);sizeTo(el,r.w+dx,r.h+dy);}else moveBy(el,dx,dy);});setDirty(true);info();}
  else if(e.key==='['&&sel.length){const p=sel[0].parentElement;if(p&&!p.classList.contains('frame'))select(p);}
  else if(e.key==='Delete'||e.key==='Backspace'){align('reset');}
  else if(e.key==='PageDown'||e.key==='PageUp'){select(null);return;} // 쪽 넘김은 덱에 맡김
  else if(e.key==='Escape'){select(null);}
  e.stopImmediatePropagation();
},true);
addEventListener('click',e=>{if(!on||bar.contains(e.target))return;e.preventDefault();e.stopImmediatePropagation();},true);
addEventListener('pointerdown',e=>{
  if(!on||bar.contains(e.target)||editing&&editing.contains(e.target))return;
  if(e.target===handle){const el=sel[sel.length-1];const r=rect(el);snap();drag={mode:'size',el,x:e.clientX,y:e.clientY,w:r.w,h:r.h,ratio:r.w/r.h,keep:isMedia(el)};e.preventDefault();e.stopImmediatePropagation();return;}
  let t=pickAt(e.clientX,e.clientY);if(!t){select(null);return;}
  if(e.altKey&&t.parentElement&&!t.parentElement.classList.contains('frame'))t=t.parentElement;
  if(e.shiftKey){select(t,true);}else if(!sel.includes(t))select(t);
  snap();drag={mode:'move',x:e.clientX,y:e.clientY,last:[0,0]};e.preventDefault();e.stopImmediatePropagation();
},true);
addEventListener('pointermove',e=>{
  if(on&&!drag){document.querySelectorAll('.ed-hover').forEach(x=>x.classList.remove('ed-hover'));const t=pickAt(e.clientX,e.clientY);if(t&&!sel.includes(t))t.classList.add('ed-hover');}
  if(!drag)return;const k=scale();let dx=(e.clientX-drag.x)/k,dy=(e.clientY-drag.y)/k;
  if(drag.mode==='move'){if(!e.altKey){dx=Math.round(dx/8)*8;dy=Math.round(dy/8)*8;}const ddx=dx-drag.last[0],ddy=dy-drag.last[1];if(ddx||ddy){sel.forEach(el=>moveBy(el,ddx,ddy));drag.last=[dx,dy];}}
  else{let w=drag.w+dx,h=drag.h+dy;if(drag.keep&&!e.shiftKey)h=w/drag.ratio;sizeTo(drag.el,w,h);}
  setDirty(true);info();
},true);
addEventListener('pointerup',()=>{drag=null;},true);
addEventListener('dblclick',e=>{
  if(!on)return;const t=pickAt(e.clientX,e.clientY);if(!t||isMedia(t))return;e.preventDefault();e.stopImmediatePropagation();
  editing=t;snap();t.contentEditable='true';t.focus();
  t.addEventListener('blur',()=>{t.contentEditable='false';o(t).html=t.innerHTML;editing=null;setDirty(true);},{once:true});
},true);
addEventListener('resize',()=>on&&info());
/* 카메라가 움직이는 동안 손잡이 · 값이 따라가게 */
(function follow(){if(on&&sel.length)info();requestAnimationFrame(follow);})();
/* 쪽이 바뀌면 고른 칸을 놓음 (다른 쪽 칸을 끌지 않게) */
new MutationObserver(()=>{if(sel.length&&!sel.every(x=>x.closest('.frame.active')))select(null);}).observe(WORLD,{subtree:true,attributes:true,attributeFilter:['class']});

/* 열 때 저장된 배치를 먼저 입힘 */
fetch('layout.json',{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(j=>{L=j||{};applyAll();window.deckLayout={get L(){return L},loaded:true};});
})();
