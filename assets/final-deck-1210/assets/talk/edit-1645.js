/* 2026-12-09 16:4x 판: 팀장 원고 반영. 키 · 판 표시를 바꿔 이전 판 기기에 남은 고침이 새 원고를 덮지 않게 함. */
/* 발표 멘트 고치기 (2026-12-09 팀장 13:39 「공개 사이트에서 수정할 수 있게」).
   고친 글은 이 브라우저 localStorage 에 쪽마다 {html, t} 로 남고, 같은 방에 연결된 폰 · PC 에 Supabase Realtime 으로 바로 퍼진다.
   새로 들어온 기기는 연결될 때 서로 가진 고침을 주고받아 가장 늦게 고친 것을 쓴다. html:null 은 「초안으로 되돌림」.
   초안 (talk.js · script.html 원문) 은 지우지 않는다. */
(function(){
  var V='1645', KEY='foothold-final-talk-edits-1645', E={}, fns=[];
  function load(){try{E=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){E={}}}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(E))}catch(e){}}
  function fire(n){fns.forEach(function(f){try{f(n)}catch(e){}})}
  var OK={P:1,SPAN:1,I:1,B:1,MARK:1,BR:1,DIV:1,EM:1,STRONG:1};
  function clean(html){ // 남이 보낸 글을 그대로 넣지 않는다: 허용 태그 · class/data-step/data-k 만 남김
    if(html==null)return null;
    var d=new DOMParser().parseFromString('<div>'+String(html)+'</div>','text/html').body.firstChild;
    (function walk(el){[].slice.call(el.childNodes).forEach(function(c){
      if(c.nodeType===3)return; if(c.nodeType!==1||!OK[c.tagName]){if(c.nodeType===1&&c.textContent){el.replaceChild(document.createTextNode(c.textContent),c)}else el.removeChild(c);return}
      [].slice.call(c.attributes).forEach(function(a){if(!/^(class|data-step|data-k)$/.test(a.name))c.removeAttribute(a.name)});walk(c)})})(d);
    return d.innerHTML.slice(0,20000);
  }
  function send(m){if(window.footholdRemote&&footholdRemote.talk)footholdRemote.talk({edits:m,v:V})}
  function merge(m){if(!m||typeof m!=='object')return;Object.keys(m).forEach(function(n){var v=m[n];if(!v||!(+v.t))return;
    if(!E[n]||+v.t>+E[n].t){E[n]={html:clean(v.html),t:+v.t};save();fire(n)}})}
  load();
  window.footholdTalk={
    get:function(n){var v=E[n];return v&&v.html!=null?v.html:null},
    edited:function(n){var v=E[n];return !!(v&&v.html!=null)},
    set:function(n,html){var o={};E[n]=o[n]={html:clean(html),t:Date.now()};save();send(o)},
    reset:function(n){var o={};E[n]=o[n]={html:null,t:Date.now()};save();send(o);fire(n)},
    all:function(){return E}, on:function(f){fns.push(f)}};
  window.__talkApply=function(p){if(p&&p.v===V&&p.edits)merge(p.edits)};
  window.__talkHello=function(){if(Object.keys(E).length)send(E)};
  window.addEventListener('storage',function(e){if(e.key===KEY){var old=E;load();Object.keys(E).forEach(function(n){if(!old[n]||old[n].t!==E[n].t)fire(n)})}});
})();
