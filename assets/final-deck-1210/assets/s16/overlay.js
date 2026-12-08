/* 16 쪽 그림 단계 덮개 (팀장 03:00). 바탕 (.s16base, 그림 그대로) 위에 단계마다 <g data-only="k"> 를 만든다.
   덮개 = 어둡게 (구멍 뚫린 검은 막) · 초록 테두리 · 화살표 위로 흐르는 점선과 점. 좌표는 그림 좌표계 (assets/s16/steps-figN.js).
   덱 엔진 applySteps 가 data-only 를 단계에 맞춰 켠다. 바탕을 다른 그림으로 바꿔도 덮개는 그대로 쓴다. */
(function(){
const NS='http://www.w3.org/2000/svg',ACC='#00C389',DIM=.82,SPEED=260;
const mk=(tag,at,parent)=>{const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);if(parent)parent.append(e);return e;};
document.querySelectorAll('.s16fig[data-fig]').forEach(fig=>{
  const D=(window.S16_STEPS||{})[fig.dataset.fig];if(!D)return;const id=fig.dataset.fig;
  const svg=mk('svg',{class:'s16over',viewBox:'0 0 '+D.w+' '+D.h,'aria-hidden':'true'});fig.append(svg);
  const defs=mk('defs',{},svg);
  const flow=(g,f,pid)=>{
    const at={class:'s16flow',d:f.d,fill:'none',stroke:ACC,'stroke-width':3.2,'marker-end':'url(#'+id+'-ov-acc)'};
    if(f.both){at['marker-start']='url(#'+id+'-ov-accs)';at.class+=' both';}
    const p=mk('path',at,g);p.id=pid;
    const len=p.getTotalLength(),dur=Math.max(.7,len/SPEED).toFixed(2)+'s';
    (f.both?['0;1','1;0']:['0;1']).forEach(kp=>{
      const c=mk('circle',{class:'s16dot',r:7,fill:ACC},g);
      const a=mk('animateMotion',{dur,repeatCount:'indefinite',keyPoints:kp,keyTimes:'0;1',calcMode:'linear'},c);
      mk('mpath',{href:'#'+p.id},a);});
  };
  const mar=mk('marker',{id:id+'-ov-acc',markerWidth:10,markerHeight:8,refX:9,refY:4,orient:'auto',markerUnits:'userSpaceOnUse'},defs);
  mk('polygon',{points:'0 0, 10 4, 0 8',fill:ACC},mar);
  const mas=mk('marker',{id:id+'-ov-accs',markerWidth:10,markerHeight:8,refX:1,refY:4,orient:'auto',markerUnits:'userSpaceOnUse'},defs);
  mk('polygon',{points:'10 0, 0 4, 10 8',fill:ACC},mas);
  /* 팀장 11:02: 단계 클릭 없앰. 들어오면 전체 흐름 (data-only 0) 만, 클릭 1 은 키워드 한 장 그림 (index.html .kfig) */
  if(0)D.steps.forEach(st=>{
    const g=mk('g',{'data-only':String(st.k),class:'s16step'},svg);
    const m=mk('mask',{id:id+'-m'+st.k,maskUnits:'userSpaceOnUse',x:0,y:0,width:D.w,height:D.h},defs);
    mk('rect',{x:0,y:0,width:D.w,height:D.h,fill:'#fff'},m);
    const hole=(r,p,rx)=>mk('rect',{x:r[0]-p,y:r[1]-p,width:r[2]+2*p,height:r[3]+2*p,rx,fill:'#000'},m);
    (D.always||[]).forEach(r=>hole(r,0,4));
    st.boxes.forEach(r=>hole(r,6,12));
    (st.holes||[]).forEach(r=>hole(r,3,4));
    st.flows.forEach(f=>mk('path',{d:f.d,fill:'none',stroke:'#000','stroke-width':f.mw||26,'stroke-linecap':'round','stroke-linejoin':'round'},m));
    mk('rect',{x:0,y:0,width:D.w,height:D.h,fill:'#000','fill-opacity':DIM,mask:'url(#'+id+'-m'+st.k+')'},g);
    st.boxes.forEach(r=>mk('rect',{class:'s16box',x:r[0]-3,y:r[1]-3,width:r[2]+6,height:r[3]+6,rx:10,fill:'none',stroke:ACC,'stroke-width':3}, g));
    st.flows.forEach((f,i)=>flow(g,f,id+'-f'+st.k+'-'+i));
  });
  /* 팀장 10:38: 마지막 단계 뒤 한 단계 더 = 전체 흐름 (어둡게 하지 않고 모든 단계의 흐름이 반복으로 돔). 다음 클릭에 다음 쪽 */
  const lastK=0,seen=new Set();
  const gAll=mk('g',{'data-only':String(lastK),class:'s16step'},svg);
  D.steps.forEach(st=>st.flows.forEach((f,i)=>{if(seen.has(f.d))return;seen.add(f.d);flow(gAll,f,id+'-fall-'+st.k+'-'+i);}));
  D.steps.push({k:lastK,cap:'전체 흐름'});
  const cap=fig.closest('.frame');if(cap)D.steps.filter(st=>st.k===lastK).forEach(st=>{if(!st.cap)return;const p=document.createElement('p');p.className='s16cap';p.dataset.only=String(st.k);p.textContent=st.cap;cap.append(p);});
});
})();
