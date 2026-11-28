// ---------- engine: chrome, per-slide timelines, navigation ----------
const viewport = document.querySelector('.deck-viewport'), stage = document.querySelector('.deck-stage');
if (PDF) document.documentElement.classList.add('pdf');
const fit = () => {
  if (PDF) return;
  const w = viewport.clientWidth, h = viewport.clientHeight, s = Math.min(w / 1920, h / 1080);
  stage.style.transform = `translate(${(w - 1920 * s) / 2}px, ${(h - 1080 * s) / 2}px) scale(${s})`;
};
new ResizeObserver(fit).observe(viewport); fit();
gsap.registerPlugin(MotionPathPlugin);
if (Q.has('fast')) gsap.globalTimeline.timeScale(10);

const SECS = { '01': 'Fundamentos · Javi', '02': 'Variantes · Alejandro', '03': 'Demo · Jaime', '04': 'Resultados y límites · Ángel' };
const SHORT = { '01': 'Fundamentos', '02': 'Variantes', '03': 'Demo', '04': 'Resultados' };
const slides = [...stage.querySelectorAll('.slide')], N = slides.length;

const decks = slides.map((S, i) => {
  const sec = S.dataset.sec;
  const top = document.createElement('div');
  top.className = 'topbar';
  top.innerHTML = (sec ? `<span class="chip" style="--c:${SECC[sec]}"><b>${sec}</b> ${SECS[sec]}</span>` : `<span class="chip">${S.dataset.kicker || ''}</span>`)
    + '<span class="steps" aria-hidden="true"></span>';
  S.prepend(top);
  const foot = document.createElement('div');
  foot.className = 'footer';
  foot.innerHTML = '<span>Grupo H · PUF Modeling Attacks</span><span class="track">'
    + Object.keys(SHORT).map((k) => `<i style="--c:${SECC[k]}" class="${k === sec ? 'on' : sec && k < sec ? 'done' : ''}">${k} ${SHORT[k]}</i>`).join('')
    + `</span><span>${i + 1} / ${N}</span>`;
  S.append(foot);
  S.setAttribute('aria-label', S.querySelector('.t')?.textContent || `Diapositiva ${i + 1}`);

  const spec = (B[S.dataset.build] || (() => ({})))(S, S.querySelector('svg.full'), i) || {};
  const stepEls = [...S.querySelectorAll('[data-step]')];
  const n = Math.max(1, ...stepEls.map((e) => +e.dataset.step + 1), (spec.steps || []).length);
  if (stepEls.length) gsap.set(stepEls, { opacity: 0, y: 24 });
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out', duration: .6 } });
  for (let k = 0; k < n; k++) {
    const L = 's' + k;
    tl.addLabel(L);
    const els = stepEls.filter((e) => +e.dataset.step === k);
    if (els.length) tl.to(els, { opacity: 1, y: 0, stagger: .12 }, L);
    els.flatMap((e) => [...e.querySelectorAll('[data-to]')]).forEach((c) =>
      count(tl, c, +c.dataset.to, { d: +(c.dataset.d || 0), from: +(c.dataset.from || 0), pos: L + '+=.25' }));
    spec.steps?.[k]?.(tl, L);
    if (tl.duration() <= tl.labels[L]) tl.to({}, { duration: .01 });
  }
  tl.addLabel('s' + n);
  const dw = top.querySelector('.steps');
  if (n > 1) for (let k = 0; k < n; k++) dw.appendChild(document.createElement('i'));
  return { S, tl, n, dots: [...dw.children] };
});

let si = -1, step = -1, anim = null;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const paint = () => {
  decks[si].dots.forEach((d, k) => d.classList.toggle('on', k <= step));
  try { history.replaceState(null, '', '#' + (si + 1)); } catch {}
};
const show = (i) => {
  if (i === si) return;
  if (si >= 0) decks[si].S.classList.remove('active');
  const S = decks[i].S;
  S.classList.add('active');
  gsap.fromTo(S, { opacity: 0 }, { opacity: 1, duration: reduced ? 0 : .4, ease: 'power1.out' });
  si = i;
};
const play = (k) => {
  anim?.kill();
  anim = decks[si].tl.tweenFromTo('s' + k, 's' + (k + 1));
  if (reduced) anim.progress(1);
  step = k; paint();
};
const goto = (i, end = false) => {
  if (i < 0 || i >= N) return;
  anim?.kill(); anim = null;
  show(i);
  const d = decks[i];
  if (end) { d.tl.seek('s' + d.n, false); step = d.n - 1; paint(); } else { d.tl.seek(0, false); play(0); }
};
const next = () => {
  if (anim && anim.isActive()) { anim.progress(1); return; }
  if (step < decks[si].n - 1) play(step + 1); else goto(si + 1);
};
const prev = () => {
  anim?.kill(); anim = null;
  if (step > 0) { decks[si].tl.seek('s' + step, false); step--; paint(); } else goto(si - 1, true);
};
addEventListener('keydown', (e) => {
  if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); next(); }
  else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); prev(); }
  else if (e.key === 'Home') goto(0);
  else if (e.key === 'End') goto(N - 1, true);
  else if (e.key === 'f') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
});
viewport.addEventListener('click', (e) => { if (!e.target.closest('button, a, .ctrl')) next(); });
window.deck = { next, prev, goto, N, steps: decks.map((d) => d.n), get slide() { return si; }, get step() { return step; } };

if (PDF) {
  decks.forEach((d) => { d.S.classList.add('active'); d.tl.progress(1, false); d.dots.forEach((x) => x.classList.add('on')); });
  document.fonts.ready.then(() => { window.deck.ready = true; });
} else {
  document.fonts.ready.then(() => {
    const h = parseInt(location.hash.slice(1), 10);
    goto(h >= 1 && h <= N ? h - 1 : 0);
    window.deck.ready = true;
  });
}
