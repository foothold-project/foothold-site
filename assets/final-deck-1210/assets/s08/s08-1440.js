/* 08 쪽 턴테이블 재생기 4 판 (팀장 2026-12-09 14:29 · 14:37): 단계 넷 (클릭 1 = 구간 1 · 2 이어서, 2 = 3, 3 = 4, 4 = 5). 9.6 을 없애고, 9.5 에서 한 번 누르면 09 쪽으로 바로 넘어가 (cut) 그 쪽에서 구간 6 (돌며 가운데로) 을 튼다. 아래는 3 판 설명
   3 판 (팀장 05:53 「클릭하고 도는데 한참」: 구간 재생을 RATE 1.5 배로, 영상 파일은 그대로) · 2 판 (Docs 하위 작업 · 2026-12-08 05:0x · 근거 s08-turntable-0422/STEPS.md · 팀장 04:28)
   게시 한도 (판마다 파일 512 개) 때문에 677 장 WebP 대신 구간마다 VP9 알파 webm 하나 (seg1-6.webm, 24 fps, 960x720).
   덱 엔진은 고치지 않는다. 엔진이 쪽에 붙이는 data-k (단계) 와 .active 를 지켜보다가
   - 한 단계 앞으로 (k-1 → k, 이 쪽이 보이는 중): 구간 k 영상을 처음부터 한 번 재생, 끝 장에서 멈춤
   - 그 밖 (뒤로 · 건너뛰기 · 다른 쪽에서 들어옴): 그 단계의 끝 장 (0 단계는 구간 1 의 첫 장) 을 정지로 보임
   구간 k 의 첫 장 = 구간 k-1 의 끝 장 (같은 원본 장) 이라 클릭 사이에 튀는 곳이 없다. 바꿔 끼울 때는 새 영상의 첫 장이
   그려진 뒤 (seeked) 한 번에 바꾼다. 6 단계는 재생하는 2 초 동안 영상이 왼쪽 칸에서 09 쪽 그림 자리로 옮겨 가고,
   끝나면 09 쪽과 같은 파일 go2-front6-v6g.webp (img.s08end) 로 바꿔 끼운다.
   영상에는 data-freeze 를 붙여 엔진이 스스로 틀지 않게 한다 (엔진은 단계가 바뀔 때 멈추기만 함). */
(() => {
  const fr = document.querySelector('.frame[data-stop="s08"]');
  if (!fr) return;
  const cv = fr.querySelector('canvas.s08cv'), endImg = fr.querySelector('img.s08end');
  const BASE = cv.dataset.base || 'assets/s08/';
  const N = JSON.parse(cv.dataset.counts);          // 구간마다 장 수 (첫 장 포함)
  const FPS = 24;
  const RATE = 1.5;                                 // 05:53 재생 배속 (멈춘 장 · 끝 장 · 09 쪽 그림은 그대로)
  const A = { x: 64, y: 190, w: 780, h: 585 };      // 왼쪽 칸 (덱 08 쪽 그림 자리)
  const B = { x: 548, y: 311, w: 504, h: 378 };     // 09 쪽 s09-go2x (548,200 · 504x600, contain) 안의 4:3 그림 자리
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; /* 덱 --ease 와 같은 결 */
  cv.style.display = 'none';                         // 캔버스는 자리 표시로만 남김 (index.html 은 그대로)
  const allSteps = Array.from({ length: N.length + 1 }, (_, i) => i).join(' ');
  const V = N.map((n, s) => {
    const v = document.createElement('video');
    v.className = 's08v'; v.muted = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.dataset.freeze = allSteps;
    v.src = BASE + 'seg' + (s + 1) + '.webm';
    Object.assign(v.style, { position: 'absolute', pointerEvents: 'none', visibility: 'hidden', objectFit: 'fill', background: 'transparent' });
    cv.after(v); return v;
  });
  const lastT = s => (N[s] - 1) / FPS + 0.5 / FPS;   // 끝 장 한가운데
  const MAP = [[], [0, 1], [2], [3], [4]];          // 4 판: 단계 → 구간 (0 기준)
  function place(v, r) { Object.assign(v.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); }
  function only(v) { V.forEach(x => { if (x !== v) { x.style.visibility = 'hidden'; if (!x.paused) x.pause(); } }); if (v) v.style.visibility = ''; }
  function showEnd(on) { endImg.classList.toggle('show', on); }
  const seekTo = (v, t) => new Promise(res => {
    const ok = () => v.readyState >= 2 && Math.abs(v.currentTime - t) < 0.5 / FPS;
    if (ok()) return res();
    const done = () => { if (v.readyState >= 2) { v.removeEventListener('seeked', done); v.removeEventListener('loadeddata', done); res(); } };
    v.addEventListener('seeked', done); v.addEventListener('loadeddata', done);
    try { v.currentTime = t; } catch (e) {}
  });
  let token = 0, raf = 0, playing = false;
  async function still(k) {
    const my = ++token; cancelAnimationFrame(raf); playing = false;
    const s = k === 0 ? 0 : MAP[Math.min(k, MAP.length - 1)].at(-1), v = V[s];
    v.pause(); await seekTo(v, k === 0 ? 0 : lastT(s));
    if (my !== token) return;
    place(v, A); only(v); showEnd(false);
  }
  async function run(k) {                                // 단계 k (1..4) 의 구간들을 이어서 재생
    const my = ++token; cancelAnimationFrame(raf);
    const segs = MAP[k]; let i = 0;
    async function one() {
      const s = segs[i], v = V[s];
      v.pause(); await seekTo(v, 0);                     // 첫 장 (= 지금 멈춰 있는 장) 이 준비된 뒤에 바꿈
      if (my !== token) return;
      place(v, A); only(v); showEnd(false); playing = true;
      v.defaultPlaybackRate = RATE; v.playbackRate = RATE;
      v.play().catch(() => {});
      const tick = () => {
        if (my !== token) return;
        if (v.ended || v.currentTime >= lastT(s) - 0.25 / FPS && v.paused) {
          if (++i < segs.length) { one(); return; }
          playing = false; fr.dispatchEvent(new CustomEvent('s08:end', { detail: { k } })); return;
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }
    one();
  }
  let cur = -1, act = false, left = { k: -1, t: 0 };
  function sync() {
    const k = Number(fr.dataset.k || 0), a = fr.classList.contains('active');
    if (k === cur && a === act) return;
    if (act && !a) left = { k: cur, t: Date.now() };     // 08 쪽을 떠난 단계 (09 쪽 들어옴 판단)
    const forward = a && act && k === cur + 1 && k >= 1;
    cur = k; act = a;
    if (forward) run(k); else still(k);
  }
  new MutationObserver(sync).observe(fr, { attributes: true, attributeFilter: ['data-k', 'class'] });
  sync();
  // 09 쪽: 08 쪽 끝 단계에서 앞으로 넘어오면 구간 6 (돌며 가운데로) 을 이 쪽 왼쪽 칸에서 틀고, 끝나면 09 쪽 그림을 보인다
  const f9 = document.querySelector('.frame[data-stop="s09"]');
  if (f9) {
    const g9 = f9.querySelector('[data-eid="s09-go2x"]');
    const v9 = document.createElement('video');
    v9.className = 's08v'; v9.muted = true; v9.playsInline = true; v9.preload = 'auto';
    v9.setAttribute('muted', ''); v9.setAttribute('playsinline', ''); v9.dataset.freeze = '0 1 2';
    v9.src = BASE + 'seg' + N.length + '.webm';
    Object.assign(v9.style, { position: 'absolute', pointerEvents: 'none', visibility: 'hidden', objectFit: 'fill', background: 'transparent' });
    f9.appendChild(v9);
    let a9 = false, tok9 = 0, raf9 = 0;
    const s6 = N.length - 1;
    function plain() { ++tok9; cancelAnimationFrame(raf9); v9.pause(); v9.style.visibility = 'hidden'; if (g9) g9.style.opacity = ''; }
    async function move() {
      const my = ++tok9; if (g9) g9.style.opacity = '0';
      v9.pause(); await seekTo(v9, 0); if (my !== tok9) return;
      place(v9, A); v9.style.visibility = '';
      v9.defaultPlaybackRate = RATE; v9.playbackRate = RATE; v9.play().catch(() => {});
      const tick = () => {
        if (my !== tok9) return;
        const e = ease(Math.min(1, v9.currentTime / ((N[s6] - 1) / FPS)));
        place(v9, { x: A.x + (B.x - A.x) * e, y: A.y + (B.y - A.y) * e, w: A.w + (B.w - A.w) * e, h: A.h + (B.h - A.h) * e });
        if (v9.ended || v9.currentTime >= lastT(s6) - 0.25 / FPS && v9.paused) { plain(); return; }
        raf9 = requestAnimationFrame(tick);
      };
      raf9 = requestAnimationFrame(tick);
    }
    new MutationObserver(() => {
      const a = f9.classList.contains('active');
      if (a === a9) return; a9 = a;
      if (a && Number(f9.dataset.k || 0) === 0 && left.k === MAP.length - 1 && Date.now() - left.t < 1500) move(); else plain();
    }).observe(f9, { attributes: true, attributeFilter: ['class'] });
  }
  window.s08 = { get state() { return { k: cur, active: act, playing }; }, videos: V, still, run };
})();
