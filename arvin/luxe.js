// 精品動態：每家自己的開場、游標、捲動進度，加上標題逐行浮出、按鈕磁吸。
// 用法：<html data-luxe="anxin|arvin|warm" class="pre">，body 最後載入。開了「減少動態」就全部跳過。
(() => {
const R = document.documentElement, KIND = R.dataset.luxe;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
const css = (s) => { const e = document.createElement('style'); e.textContent = s; document.head.append(e); };
const EASE = 'cubic-bezier(.16,1,.3,1)', SWEEP = 'cubic-bezier(.76,0,.24,1)';

// 開場畫面：[底色, 內容 HTML, 收場方式, 總長 ms]
const INTRO = {
  anxin: ['#E6ECE3', `<svg viewBox="0 0 200 200" width="190" aria-hidden="true"><g fill="none" stroke="#8FAA98" stroke-width="2.4" stroke-linecap="round"><path class="lx-d" pathLength="1" d="M40 112a60 60 0 0 0 120 0Z"/><path class="lx-d" pathLength="1" d="M70 172h60"/><path class="lx-s s1" pathLength="1" d="M80 98c-10-14 10-22 0-38s8-22 2-34"/><path class="lx-s s2" pathLength="1" d="M100 96c-10-16 12-24 0-42s8-22 2-36"/><path class="lx-s s3" pathLength="1" d="M120 98c-10-14 10-22 0-38s8-22 2-34"/></g></svg><b>安馨</b><i>三十天，好好吃飯</i>`, 'o-lid', 2300],
  arvin: ['#1C3FC4', `<svg viewBox="0 0 300 200" width="300" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2"><path class="lx-d" pathLength="1" d="M20 20H280V180H20Z"/><path class="lx-d" pathLength="1" d="M120 20V110M20 90H80M190 20V70M190 110V180M190 110H280"/><path class="lx-d" pathLength="1" stroke-width="1" d="M20 6H280M20 2V10M280 2V10M120 2V10M294 20V180M290 20H298M290 180H298"/></g></svg><b>A × INTERIOR DESIGN</b><i>艾文空間設計</i>`, 'o-split', 2200],
  warm: ['#183F36', `<div class="ww">${'<span></span>'.repeat(18)}</div><b>溫寓</b>`, 'o-door', 2200],
}[KIND];

const intro = (() => {
  const go = INTRO && !RM && !sessionStorage.getItem('luxe-' + KIND);
  R.classList.remove('pre');
  if (!go) return Promise.resolve();
  sessionStorage.setItem('luxe-' + KIND, '1');
  const [bg, html, out, T] = INTRO;
  css(`.lx-o{position:fixed;inset:0;z-index:90;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:${bg};color:#fff;text-align:center}
.lx-o b{font:400 clamp(30px,6vw,54px)/1.1 var(--kai,var(--round,var(--sans)));letter-spacing:.18em;text-indent:.18em;opacity:0;animation:lxUp .9s ${EASE} .7s forwards}
.lx-o i{font:500 15px/1 var(--sans);font-style:normal;letter-spacing:.3em;opacity:0;animation:lxUp .9s ${EASE} .95s forwards}
.lx-o .lx-d{stroke-dasharray:1;stroke-dashoffset:1;animation:lxDraw 1s ${SWEEP} forwards}.lx-o .lx-d+.lx-d{animation-delay:.25s}.lx-o .lx-d+.lx-d+.lx-d{animation-delay:.45s}
.lx-o .lx-s{stroke-dasharray:1;stroke-dashoffset:1;opacity:.9;animation:lxSteam 1.6s ${EASE} .7s forwards}.lx-o .s2{animation-delay:.85s}.lx-o .s3{animation-delay:1s}
.lx-o .ww{display:grid;grid-template-columns:repeat(6,26px);gap:10px}.lx-o .ww span{height:32px;border-radius:13px 13px 3px 3px;background:#21503F;animation:lxLit .25s linear forwards}
.lx-o.anxin{color:#202B25}.lx-o.anxin b{letter-spacing:.3em;text-indent:.3em}.lx-o.arvin b{font:800 clamp(20px,3vw,30px)/1 Archivo,var(--sans);letter-spacing:.24em}
.lx-o.warm b{color:#FFCF6B}
.lx-o.o-lid{transition:transform .9s ${SWEEP},border-radius .9s ${SWEEP}}.lx-o.o-lid.out{transform:translateY(-104%);border-radius:0 0 50% 50%/0 0 18vh 18vh}
.lx-o.o-split{background:none}.lx-o.o-split::before,.lx-o.o-split::after{content:"";position:absolute;z-index:-1;top:0;bottom:0;width:50.5%;background:${bg};transition:transform .9s ${SWEEP}}.lx-o.o-split::before{left:0}.lx-o.o-split::after{right:0}
.lx-o.o-split.out::before{transform:translateX(-100%)}.lx-o.o-split.out::after{transform:translateX(100%)}.lx-o.o-split.out>*{opacity:0;transition:opacity .25s}
.lx-o.o-door{transition:clip-path 1s ${SWEEP}}.lx-o.o-door{clip-path:circle(150% at 50% 100%)}.lx-o.o-door.out{clip-path:circle(0% at 50% 100%)}
@keyframes lxUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}@keyframes lxDraw{to{stroke-dashoffset:0}}
@keyframes lxSteam{0%{stroke-dashoffset:1}100%{stroke-dashoffset:0;opacity:0;transform:translateY(-14px)}}
@keyframes lxLit{to{background:#FFCF6B;box-shadow:0 0 18px rgba(255,207,107,.6)}}`);
  const o = document.createElement('div');
  o.className = `lx-o ${KIND} ${out}`; o.setAttribute('aria-hidden', 'true'); o.innerHTML = html;
  o.querySelectorAll('.ww span').forEach((s, i) => s.style.animationDelay = (120 + [3, 1, 4, 0, 5, 2][i % 6] * 45 + Math.floor(i / 6) * 120) + 'ms');
  document.body.append(o); R.style.overflow = 'hidden';
  return new Promise(res => setTimeout(() => {
    o.classList.add('out'); R.style.overflow = ''; setTimeout(res, 380); setTimeout(() => o.remove(), 1100);
  }, T - 900));
})();

if (RM) return;

// 標題逐行浮出：有 <span> 就一個 span 一行，否則用 <br> 分行。跟著捲動的場景裡的標題不動。
css(`.lx-l{display:block;overflow:hidden;padding:0 .06em .1em;margin:0 -.06em -.1em}.lx-l>span{display:block;transform:translateY(110%);transition:transform 1.1s ${EASE}}.lx-on .lx-l>span{transform:none}
.btn{transition:background-color 150ms,color 150ms,translate .5s ${EASE}}`);
const heads = [...document.querySelectorAll('h1, main section h2, footer h2')].filter(h => !h.closest('.top,.eye,.cab') || h.tagName == 'H1');
heads.forEach(h => {
  const parts = h.querySelector(':scope>span') ? [...h.children].map(s => s.innerHTML) : h.innerHTML.split(/<br\s*\/?>/i);
  h.innerHTML = parts.map((t, i) => `<span class="lx-l"><span style="transition-delay:${i * 120}ms">${t}</span></span>`).join('');
});
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); intro.then(() => e.target.classList.add('lx-on')); }), { rootMargin: '0px 0px -10% 0px' });
heads.forEach(h => io.observe(h));

// 按鈕磁吸
if (FINE) document.querySelectorAll('.btn').forEach(b => {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .2}px ${(e.clientY - r.top - r.height / 2) * .32}px`; });
  b.addEventListener('pointerleave', () => b.style.translate = '');
});

// 游標：桌機才有。小碗／十字準線＋座標／一扇小窗
if (FINE) {
  css(`.lx-c{position:fixed;left:0;top:0;z-index:80;pointer-events:none}
.lx-c.anxin{width:34px;height:34px;margin:-17px;border-radius:50%;background:radial-gradient(circle at 38% 32%,#FAFCF8,#C6D6C9 60%,#8FAA98);box-shadow:0 6px 14px rgba(32,48,38,.28);transition:width .35s ${EASE},height .35s ${EASE},margin .35s ${EASE}}
.lx-c.anxin.hot{width:64px;height:64px;margin:-32px}
.lx-c.warm{width:22px;height:28px;margin:-14px -11px;border-radius:11px 11px 3px 3px;background:#21503F;box-shadow:0 0 0 2px #FBF8F0;transition:background-color .25s,box-shadow .25s}
.lx-c.warm.hot{background:#FFCF6B;box-shadow:0 0 0 2px #FBF8F0,0 0 26px 6px rgba(255,207,107,.7)}
.lx-x{position:fixed;inset:0;z-index:80;pointer-events:none;mix-blend-mode:multiply}
.lx-x i{position:absolute;background:#1C3FC4;opacity:.35}.lx-x .h{left:0;right:0;height:1px}.lx-x .v{top:0;bottom:0;width:1px}
.lx-x b{position:absolute;left:12px;top:10px;font:600 12px/1 Archivo,sans-serif;color:#1C3FC4;letter-spacing:.06em;white-space:nowrap}
@media(hover:hover) and (pointer:fine){html[data-luxe=anxin],html[data-luxe=anxin] *,html[data-luxe=warm],html[data-luxe=warm] *{cursor:none!important}}`);
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, raf = 0;
  let c, h, v, b;
  if (KIND == 'arvin') {
    c = document.createElement('div'); c.className = 'lx-x'; c.innerHTML = '<i class="h"></i><i class="v"></i><b></b>';
    [h, v, b] = c.children;
  } else { c = document.createElement('div'); c.className = 'lx-c ' + KIND; }
  c.setAttribute('aria-hidden', 'true'); document.body.append(c);
  const draw = () => {
    raf = 0; cx += (x - cx) * .22; cy += (y - cy) * .22;
    if (KIND == 'arvin') { h.style.transform = `translateY(${y}px)`; v.style.transform = `translateX(${x}px)`; b.style.transform = `translate(${x}px,${y}px)`; b.textContent = `X ${String(Math.round(x * 10)).padStart(5, '0')}　Y ${String(Math.round((y + scrollY) * 10)).padStart(6, '0')}`; return; }
    c.style.transform = `translate(${cx}px,${cy}px)`;
    if (Math.abs(x - cx) + Math.abs(y - cy) > .3) raf = requestAnimationFrame(draw);
  };
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; c.classList.toggle('hot', !!e.target.closest('a,button,label,input,.win,img')); if (!raf) raf = requestAnimationFrame(draw); }, { passive: true });
  if (KIND == 'arvin') addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(draw); }, { passive: true });
  document.addEventListener('pointerleave', () => c.style.opacity = 0); document.addEventListener('pointerenter', () => c.style.opacity = '');
}

// 捲動進度：安馨是 30 天的點，艾文是一把尺
if (KIND == 'anxin' || KIND == 'arvin') {
  const p = document.createElement('div'); p.className = 'lx-p'; p.setAttribute('aria-hidden', 'true');
  if (KIND == 'anxin') {
    css(`.lx-p{position:fixed;z-index:15;left:14px;top:50%;translate:0 -50%;display:grid;gap:5px}.lx-p i{width:7px;height:7px;border-radius:50%;background:#B9CCBE;transition:background-color .3s,transform .3s}.lx-p i.on{background:#A8341B}.lx-p i.now{transform:scale(1.7)}
.lx-p b{position:absolute;left:16px;font:700 13px/1 "LXGW WenKai TC",serif;color:#A8341B;white-space:nowrap;transition:top .3s}@media(max-width:820px){.lx-p{left:6px;gap:4px}.lx-p i{width:5px;height:5px}.lx-p b{display:none}}`);
    p.innerHTML = '<i></i>'.repeat(30) + '<b></b>';
  } else {
    css(`.lx-p{position:fixed;z-index:15;left:0;top:56px;bottom:0;width:22px;background:repeating-linear-gradient(#1C3FC4 0 1px,transparent 1px 10px) 0 0/8px 100% no-repeat,repeating-linear-gradient(#1C3FC4 0 1px,transparent 1px 50px) 0 0/14px 100% no-repeat;opacity:.55}
.lx-p b{position:absolute;left:0;top:0;width:22px;height:2px;background:#1C3FC4;transform-origin:0 0}@media(max-width:700px){.lx-p{width:12px;background-size:5px 100%,9px 100%}.lx-p b{width:12px}}`);
    p.innerHTML = '<b></b>';
  }
  document.body.append(p);
  const dots = [...p.querySelectorAll('i')], mark = p.querySelector('b');
  let pend = 0;
  const upd = () => {
    pend = 0; const k = scrollY / Math.max(1, R.scrollHeight - innerHeight);
    if (KIND == 'anxin') { const n = Math.min(29, Math.floor(k * 30)); dots.forEach((d, i) => { d.classList.toggle('on', i <= n); d.classList.toggle('now', i == n); }); mark.style.top = dots[n].offsetTop - 3 + 'px'; mark.textContent = `第 ${n + 1} 天`; }
    else mark.style.transform = `translateY(${k * (p.clientHeight - 2)}px)`;
  };
  addEventListener('scroll', () => { if (!pend) pend = requestAnimationFrame(upd); }, { passive: true }); upd();
}
})();
