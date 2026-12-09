/* FOOTHOLD 폰 리모트 (MVP 덱 2026-10-02 코드 그대로 · 2026-12-09 최종 덱에 옮김).
   설정: 공개용 publishable key (MVP 덱 공개본과 같은 값). 역할은 이 파일 앞에서 window.FOOTHOLD_REMOTE_ROLE 로 정한다. */
window.FOOTHOLD_REMOTE=window.FOOTHOLD_REMOTE||{"url": "https://lygwdpaifjahdfifzqpr.supabase.co", "key": "sb_publishable_FLFI3BMdee6sjOvU0DhZiA_Z51FEIYS"};
/* FOOTHOLD 폰 리모트 · Supabase Realtime Broadcast.
   2026-10-02 팀장 지시: 「모바일에서 스크립트 띄우고 좌우 넘기면 PC 화면에서 슬라이드 넘어가게」.
   발표는 학원 노트북의 브라우저(이 덱 페이지)에서, 폰은 같은 사이트의 대본 페이지에서.
   둘 다 같은 «방 코드» 로 한 채널에 붙는다. 서버 코드 없음. 상태는 {index, step} 하나.

   설정은 window.FOOTHOLD_REMOTE = {url, key} (묶음 생성기가 넣는다. key 는 공개용 publishable key).
   역할은 window.FOOTHOLD_REMOTE_ROLE: 'deck' (노트북) | 'phone' (대본 페이지).
   방 코드: ?room=xxxx 또는 입력창. 마지막 방은 localStorage 에 남는다. */
(function(){
  const cfg=window.FOOTHOLD_REMOTE||null;
  const role=window.FOOTHOLD_REMOTE_ROLE||'deck';
  const me=Math.random().toString(36).slice(2,8);
  let room='',client=null,channel=null,status='꺼짐',applying=false;
  const listeners=[];
  function setStatus(s){status=s;listeners.forEach(f=>{try{f(s,room)}catch(e){}})}
  function lib(cb){
    if(window.supabase&&window.supabase.createClient)return cb();
    const s=document.createElement('script');
    s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
    s.onload=cb;s.onerror=()=>setStatus('라이브러리 못 받음');document.head.appendChild(s);
  }
  function clean(r){return String(r||'').trim().toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,24)}
  function connect(r){
    r=clean(r);if(!cfg||!cfg.url||!cfg.key){setStatus('설정 없음');return}
    if(!r){setStatus('방 코드 없음');return}
    room=r;try{localStorage.setItem('foothold-room',room)}catch(e){}
    setStatus('연결 중');
    lib(()=>{
      if(!client)client=window.supabase.createClient(cfg.url,cfg.key,{realtime:{params:{eventsPerSecond:20}}});
      if(channel){try{client.removeChannel(channel)}catch(e){}channel=null}
      channel=client.channel('deck-'+room,{config:{broadcast:{self:false}}});
      channel.on('broadcast',{event:'goto'},({payload})=>{
        if(!payload||payload.from===me)return;
        applying=true;
        try{if(typeof window.__remoteApply==='function')window.__remoteApply(payload)}finally{applying=false}
      });
      // 2026-12-09 13:4x 멘트 고침 주고받기 (assets/talk/edit.js)
      channel.on('broadcast',{event:'talk'},({payload})=>{if(payload&&payload.from!==me&&typeof window.__talkApply==='function')window.__talkApply(payload)});
      channel.on('broadcast',{event:'hello'},({payload})=>{
        if(payload&&payload.from!==me&&typeof window.__talkHello==='function')window.__talkHello();
        // 상대가 들어오면 지금 상태를 한 번 보내 준다 (덱이 기준)
        if(role==='deck'&&payload&&payload.from!==me&&window.footholdDeck){const st=window.footholdDeck.state;send(st.current,st.step)}
      });
      channel.subscribe(st=>{
        if(st==='SUBSCRIBED'){setStatus('연결됨');channel.send({type:'broadcast',event:'hello',payload:{from:me,role}});if(typeof window.__talkHello==='function')window.__talkHello()}
        else if(st==='CHANNEL_ERROR')setStatus('채널 오류');
        else if(st==='TIMED_OUT')setStatus('시간 초과');
        else if(st==='CLOSED')setStatus('닫힘');
      });
    });
  }
  function send(index,step){
    if(!channel||applying)return;
    const k=(role==='deck'&&window.footholdDeck)?window.footholdDeck.state.k:undefined;
    channel.send({type:'broadcast',event:'goto',payload:{index,step,k,from:me,role,t:Date.now()}});
  }
  // 2026-12-09 최종 덱 덧댐: 폰이 쪽 번호 대신 「다음 · 이전」 명령을 보낸다. 덱이 next()/prev() 로 받아 영상 대기 · 소리 켜기를 스스로 판단하고, 바뀐 상태를 다시 보낸다.
  function cmd(c){if(!channel)return false;channel.send({type:'broadcast',event:'goto',payload:{cmd:c,from:me,role,t:Date.now()}});return true}
  function talk(p){if(!channel)return false;p.from=me;channel.send({type:'broadcast',event:'talk',payload:p});return true}
  function disconnect(){if(channel&&client){try{client.removeChannel(channel)}catch(e){}}channel=null;setStatus('꺼짐')}
  window.footholdRemote={connect,disconnect,send,cmd,talk,onStatus:f=>listeners.push(f),
    get room(){return room},get status(){return status},get applying(){return applying},get enabled(){return !!(cfg&&cfg.url&&cfg.key)}};
  // 자동 연결: ?room= 이 있으면 바로, 없으면 마지막 방이 있어도 «자동으로는» 안 붙는다 (발표 중 엉뚱한 방에 붙지 않게)
  const q=new URLSearchParams(location.search);
  // 2026-12-09 팀장 13:51 「따로 코드 안 넣어도 미리 넣어놓으면」: 덱 · 폰 대본을 열기만 하면 기본 방 foothold-final 로 붙는다. ?room= 을 붙이면 그 방으로 붙고, 방 코드 칸에서 바꾼 방은 그 창을 연 동안만 쓴다 (두 기기가 서로 다른 방에 남지 않게).
  connect(q.get('room')||'foothold-final');
})();
