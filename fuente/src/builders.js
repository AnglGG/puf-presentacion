// ---------- helpers ----------
const Q = new URLSearchParams(location.search), PDF = Q.has('pdf');
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
};
const tx = (parent, x, y, s, a = {}) => { const t = el('text', { x, y, fill: 'var(--muted)', 'font-size': 22, ...a }, parent); t.textContent = s; return t; };
const fmt = (v, d = 0) => {
  const [i, f] = Math.abs(v).toFixed(d).split('.');
  const s = i.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (v < 0 ? '−' : '') + (f ? s + ',' + f : s);
};
const rng = (seed) => () => {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const hide = (t, y = 20) => gsap.set(t, { opacity: 0, y });
const drawable = (p) => { const l = p.getTotalLength(); gsap.set(p, { strokeDasharray: l, strokeDashoffset: l, opacity: 0 }); return p; };
const draw = (tl, ps, pos, o = {}) => tl.to(ps, { strokeDashoffset: 0, opacity: 1, duration: .8, ease: 'power2.inOut', stagger: .08, ...o }, pos);
const count = (tl, node, to, { d = 0, from = 0, dur = 1.4, pos, suffix = '' } = {}) => {
  const o = { v: from };
  return tl.to(o, { v: to, duration: dur, ease: 'power2.out', onUpdate: () => { node.textContent = fmt(o.v, d) + suffix; } }, pos);
};
const SECC = { '01': 'var(--hot)', '02': 'var(--cold)', '03': 'var(--vio)', '04': 'var(--ok)' };
const SANS = 'font-family:var(--sans)';
const B = {};

// ---------- 1 · cover: a chip whose cells light up ----------
B.cover = (S, svg) => {
  const r = rng(7), g = el('g', {}, svg), cx = 1500, cy = 540, h = 180;
  const traces = [], pads = [];
  for (let i = 0; i < 7; i++) {
    const o = -150 + i * 50, a = 40 + r() * 50, b = 50 + r() * 70, j = (r() - .5) * 70;
    const ds = [
      [`M${cx + h},${cy + o} h${a} l40,${j} h${b}`, cx + h + a + 40 + b, cy + o + j],
      [`M${cx - h},${cy + o} h-${a * .6} l-30,${j}`, cx - h - a * .6 - 30, cy + o + j],
      [`M${cx + o},${cy - h} v-${a} l${j},-40 v-${b}`, cx + o + j, cy - h - a - 40 - b],
      [`M${cx + o},${cy + h} v${a} l${j},40 v${b * .6}`, cx + o + j, cy + h + a + 40 + b * .6],
    ];
    for (const [d, x, y] of ds) {
      traces.push(drawable(el('path', { d, fill: 'none', stroke: '#cdc6b6', 'stroke-width': 4, 'stroke-linecap': 'round' }, g)));
      pads.push(el('circle', { cx: x, cy: y, r: 7, fill: '#a9a191' }, g));
    }
  }
  const body = el('rect', { x: cx - h, y: cy - h, width: 2 * h, height: 2 * h, rx: 6, fill: 'var(--box)', stroke: 'var(--box-stroke)', 'stroke-width': 3 }, g);
  const cells = [], ops = [];
  for (let i = 0; i < 36; i++) {
    const x = cx - 142 + (i % 6) * 49, y = cy - 142 + Math.floor(i / 6) * 49;
    cells.push(el('rect', { x, y, width: 40, height: 40, rx: 6, fill: r() < .55 ? 'var(--hot)' : 'var(--cold)' }, g));
    ops.push(.12 + r() * .8);
  }
  gsap.set(body, { opacity: 0, scale: .9, transformOrigin: '50% 50%' });
  gsap.set([...cells, ...pads], { opacity: 0 });
  return {
    steps: [(tl, L) => {
      tl.to(body, { opacity: 1, scale: 1, duration: .8 }, L)
        .to(traces, { strokeDashoffset: 0, opacity: 1, duration: .9, stagger: .025, ease: 'power2.inOut' }, '<.2')
        .to(pads, { opacity: 1, duration: .3, stagger: .02 }, '<.5')
        .to(cells, { opacity: (i) => ops[i], duration: .5, stagger: { each: .03, from: 'random' } }, '<');
    }],
  };
};

// ---------- 2 · guess: 64 random challenge bits ----------
B.guess = (S) => {
  const box = S.querySelector('.bits'), r = rng(42), spans = [];
  for (let i = 0; i < 64; i++) { const s = document.createElement('span'); s.textContent = r() < .5 ? '0' : '1'; box.appendChild(s); spans.push(s); }
  gsap.set(spans, { opacity: 0, y: -12 });
  return { steps: [(tl, L) => tl.to(spans, { opacity: 1, y: 0, duration: .3, stagger: .012 }, L)] };
};

// ---------- 3 / 24 · concept map ----------
const MAP = [
  ['puf', 250, 400, 'PUF', 'huella del chip', '01'], ['crp', 600, 400, 'CRP', 'reto → respuesta', '01'],
  ['arb', 950, 400, 'Arbiter PUF', 'carrera de señales', '01'], ['lin', 1300, 400, 'Modelo lineal', 'Δ = wᵀΦ(C)', '01'],
  ['lr', 1650, 400, 'Regresión logística', 'el ataque', '01'], ['var', 950, 610, 'Variantes', 'XOR · LW · FF · RO', '02'],
  ['post', 600, 610, 'Ataques nuevos', '2015 – 2025', '04'], ['demo', 1650, 610, 'Nuestra demo', 'Python + en directo', '03'],
  ['real', 1650, 820, 'Silicio y ruido', 'FPGA · ASIC', '04'], ['def', 950, 820, 'Defensas', 'ocultar · limitar', '04'],
  ['conc', 1300, 820, 'Conclusiones', 'qué sigue vigente', '04'],
].map(([id, x, y, b, s, sec]) => ({ id, x, y, b, s, sec }));
const EDGES = [['puf', 'crp'], ['crp', 'arb'], ['arb', 'lin'], ['lin', 'lr'], ['arb', 'var'], ['var', 'post'], ['lr', 'demo'], ['demo', 'real'], ['var', 'def'], ['def', 'conc'], ['real', 'conc']];
const PATH = ['lr', 'demo', 'real', 'conc']; // closing map: light only the final stretch
const LEGEND = [['01', 'Fundamentos', 'Javi', 8], ['02', 'Variantes', 'Alejandro', 6], ['03', 'Demo', 'Jaime', 8], ['04', 'Resultados y límites', 'Ángel', 8]];
B.map = (S, svg, idx) => {
  const closing = S.dataset.mode === 'closing', wrap = S.querySelector('.mapnodes');
  const mk = `ah${idx}`;
  const defs = el('defs', {}, svg), m = el('marker', { id: mk, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' }, defs);
  el('path', { d: 'M0,0 L10,5 L0,10z', fill: '#55524c' }, m);
  const N = Object.fromEntries(MAP.map((n) => {
    const d = document.createElement('div');
    d.className = 'node'; d.style.cssText = `left:${n.x}px;top:${n.y}px;--c:${SECC[n.sec]}`;
    d.innerHTML = `<b>${n.b}</b><span>${n.s}</span>`;
    wrap.appendChild(d);
    return [n.id, { ...n, d }];
  }));
  const E = EDGES.map(([a, b]) => {
    const A = N[a], Bn = N[b];
    const d = A.y === Bn.y
      ? `M${A.x + Math.sign(Bn.x - A.x) * 150},${A.y} L${Bn.x - Math.sign(Bn.x - A.x) * 156},${Bn.y}`
      : `M${A.x},${A.y + Math.sign(Bn.y - A.y) * 55} L${Bn.x},${Bn.y - Math.sign(Bn.y - A.y) * 61}`;
    const p = drawable(el('path', { d, fill: 'none', stroke: '#8a857b', 'stroke-width': 3, 'marker-end': `url(#${mk})` }, svg));
    return { a, b, p, sec: Bn.sec, onPath: PATH.includes(a) && PATH.includes(b) && PATH.indexOf(b) === PATH.indexOf(a) + 1 };
  });
  const nodes = Object.values(N);
  gsap.set(nodes.map((n) => n.d), { opacity: 0, scale: .85 });
  if (!closing) {
    const lg = S.querySelector('.legend');
    const rows = LEGEND.map(([k, name, who, min]) => {
      const d = document.createElement('div');
      d.style.setProperty('--c', SECC[k]);
      d.innerHTML = `<i></i><b>${k} ${name}</b> ${who}`;
      lg.appendChild(d); return d;
    });
    gsap.set(rows, { opacity: 0, x: -20 });
    return {
      steps: LEGEND.map(([k], i) => (tl, L) => {
        tl.to(nodes.filter((n) => n.sec === k).map((n) => n.d), { opacity: 1, scale: 1, stagger: .12, ease: 'back.out(1.6)' }, L)
          .to(E.filter((e) => e.sec === k).map((e) => e.p), { strokeDashoffset: 0, opacity: 1, duration: .5, stagger: .1 }, '<.2')
          .to(rows[i], { opacity: 1, x: 0 }, L);
      }),
    };
  }
  const onNodes = PATH.map((id) => N[id].d), onEdges = E.filter((e) => e.onPath).map((e) => e.p);
  const defE = E.filter((e) => e.a === 'def' && e.b === 'conc').map((e) => e.p);
  return {
    steps: [
      (tl, L) => tl.to(nodes.map((n) => n.d), { opacity: .4, scale: 1, stagger: .04 }, L)
        .to(E.map((e) => e.p), { strokeDashoffset: 0, opacity: .5, duration: .4, stagger: .03 }, '<.2'),
      (tl, L) => tl.to(onNodes, { opacity: 1, boxShadow: '0 0 0 4px rgba(42,125,74,.22)', stagger: .15 }, L)
        .to(onEdges, { stroke: '#2a7d4a', strokeWidth: 5, opacity: 1, stagger: .15 }, L),
      (tl, L) => tl.to(N.def.d, { opacity: 1, boxShadow: '0 0 0 4px rgba(196,65,15,.22)', borderColor: '#c4410f' }, L)
        .to(defE, { stroke: '#c4410f', strokeWidth: 5, opacity: 1 }, '<'),
    ],
  };
};

// ---------- 4 · PUF fingerprint: same design, different pattern ----------
B.puf = (S, svg) => {
  const chip = (x0, color, seed, label) => {
    const r = rng(seed), g = el('g', {}, svg), cells = [], ops = [];
    el('rect', { x: x0, y: 300, width: 400, height: 400, rx: 6, fill: 'var(--box)', stroke: 'var(--box-stroke)', 'stroke-width': 2 }, g);
    for (let i = 0; i < 100; i++) {
      cells.push(el('rect', { x: x0 + 22 + (i % 10) * 36, y: 322 + Math.floor(i / 10) * 36, width: 32, height: 32, rx: 6, fill: color }, g));
      ops.push(.08 + r() ** 1.6 * .9);
    }
    tx(g, x0 + 200, 750, label, { 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 28 });
    gsap.set(g, { opacity: 0, y: 20 }); gsap.set(cells, { opacity: 0 });
    return (tl, L) => tl.to(g, { opacity: 1, y: 0 }, L).to(cells, { opacity: (i) => ops[i], duration: .3, stagger: { each: .006, from: 'random' } }, '<.2');
  };
  const a = chip(150, 'var(--hot)', 3, 'chip A'), b = chip(690, 'var(--hot)', 11, 'chip B');
  const cap = tx(svg, 640, 830, 'mismo diseño, mismo proceso… distinta huella', { 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 30, style: SANS });
  hide(cap);
  return { steps: [a, (tl, L) => { b(tl, L); tl.to(cap, { opacity: 1, y: 0 }); }] };
};

// ---------- 5 · challenge-response protocol ----------
B.crp = (S, svg) => {
  const box = (x, title) => {
    const g = el('g', {}, svg);
    el('rect', { x, y: 300, width: 360, height: 270, rx: 6, fill: 'var(--box)', stroke: 'var(--box-stroke)', 'stroke-width': 2 }, g);
    tx(g, x + 30, 352, title, { fill: 'var(--ink)', 'font-size': 32, 'font-weight': 600, style: SANS });
    return g;
  };
  const srv = box(160, 'servidor'), chp = box(1400, 'chip con PUF');
  const rows = [['1011…0110', '1'], ['0110…1101', '0'], ['1100…0011', '1']].map(([c, r], i) =>
    tx(srv, 190, 412 + i * 44, `${c}  →  ${r}`, { 'font-size': 24, fill: i ? 'var(--muted)' : 'var(--ink)' }));
  tx(chp, 1430, 412, 'responde según', { 'font-size': 24 });
  tx(chp, 1430, 446, 'sus retardos', { 'font-size': 24 });
  const ok = tx(svg, 340, 620, '✓ coincide → auténtico', { 'text-anchor': 'middle', fill: 'var(--ok)', 'font-size': 28 });
  const go = drawable(el('path', { d: 'M540,410 L1380,410', stroke: 'var(--hot)', 'stroke-width': 5, fill: 'none' }, svg));
  const back = drawable(el('path', { d: 'M1380,490 L540,490', stroke: 'var(--cold)', 'stroke-width': 5, fill: 'none' }, svg));
  const lgo = tx(svg, 960, 390, 'reto C = 1011…0110', { 'text-anchor': 'middle', fill: 'var(--hot)', 'font-size': 28 });
  const lback = tx(svg, 960, 535, 'respuesta R = 1', { 'text-anchor': 'middle', fill: 'var(--cold)', 'font-size': 28 });
  const d1 = el('circle', { r: 12, fill: 'var(--hot)' }, svg), d2 = el('circle', { r: 12, fill: 'var(--cold)' }, svg);
  const caps = ['1 · Registro: el servidor guarda miles de pares (C, R)', '2 · Para autenticar, envía un reto que no ha usado', '3 · Si la respuesta coincide, el chip es auténtico']
    .map((s) => tx(svg, 960, 700, s, { 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 32, style: SANS }));
  gsap.set([srv, chp], { opacity: 0, y: 20 });
  gsap.set([ok, lgo, lback, d1, d2, ...caps], { opacity: 0 });
  gsap.set(rows, { opacity: 0, x: -10 });
  return {
    steps: [
      (tl, L) => tl.to([srv, chp], { opacity: 1, y: 0, stagger: .15 }, L).to(rows, { opacity: 1, x: 0, stagger: .15 }).to(caps[0], { opacity: 1 }, '<'),
      (tl, L) => tl.to(caps[0], { opacity: 0, duration: .3 }, L).to(caps[1], { opacity: 1 })
        .to(lgo, { opacity: 1 }, L).to(d1, { opacity: 1, duration: .1 }, L)
        .to(d1, { motionPath: { path: go, align: go, alignOrigin: [.5, .5] }, duration: 1.2, ease: 'power1.inOut' }, L)
        .to(go, { strokeDashoffset: 0, opacity: 1, duration: 1.2, ease: 'power1.inOut' }, L),
      (tl, L) => tl.to(caps[1], { opacity: 0, duration: .3 }, L).to(caps[2], { opacity: 1 })
        .to(lback, { opacity: 1 }, L).to(d2, { opacity: 1, duration: .1 }, L)
        .to(d2, { motionPath: { path: back, align: back, alignOrigin: [.5, .5] }, duration: 1.2, ease: 'power1.inOut' }, L)
        .to(back, { strokeDashoffset: 0, opacity: 1, duration: 1.2, ease: 'power1.inOut' }, L)
        .to(rows[0], { fill: '#2a7d4a' }).to(ok, { opacity: 1 }, '<'),
    ],
  };
};

// ---------- 6 · Arbiter race (approved prototype) ----------
B.arbiter = (S, svg) => {
  const Y = { top: 520, bot: 680 }, X0 = 210, XARB = 1530, BOX = 110;
  const stages = [{ x: 300, bit: 1, name: '1' }, { x: 470, bit: 0, name: '2' }, { x: 640, bit: 1, name: '3' },
    { x: 810, bit: 1, name: '4' }, { x: 980, bit: 0, name: '5' }, { x: 1320, bit: 1, name: '64' }];
  const GAP = { from: 1090, to: 1320 };
  const src = el('g', {}, svg);
  el('rect', { x: 96, y: 540, width: 114, height: 120, rx: 6, fill: 'var(--box)', stroke: 'var(--box-stroke)', 'stroke-width': 2 }, src);
  tx(src, 153, 610, 'pulso', { 'text-anchor': 'middle', 'font-size': 24 });
  const lanes = el('g', {}, svg), segs = [[X0, stages[0].x]];
  for (let i = 0; i < stages.length - 1; i++) {
    const a = stages[i].x + BOX, b = stages[i + 1].x;
    if (i === 4) { segs.push([a, GAP.from + 50]); segs.push([GAP.to - 50, b]); } else segs.push([a, b]);
  }
  segs.push([stages.at(-1).x + BOX, XARB]);
  for (const [a, b] of segs) for (const y of [Y.top, Y.bot]) el('line', { x1: a, y1: y, x2: b, y2: y, stroke: 'var(--line)', 'stroke-width': 6, 'stroke-linecap': 'round' }, lanes);
  for (const y of [Y.top, Y.bot]) tx(lanes, (GAP.from + GAP.to) / 2, y + 12, '···', { 'text-anchor': 'middle', 'font-size': 40 });
  const boxes = [], bits = [], wires = [];
  stages.forEach((s) => {
    const g = el('g', {}, svg);
    el('rect', { x: s.x, y: 450, width: BOX, height: 300, rx: 6, fill: 'var(--box)', stroke: 'var(--box-stroke)', 'stroke-width': 2 }, g);
    tx(g, s.x + BOX / 2, 790, `etapa ${s.name}`, { 'text-anchor': 'middle' });
    boxes.push(g);
    bits.push(tx(svg, s.x + BOX / 2, 425, s.bit, { 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 44, 'font-weight': 600 }));
    const a = s.x, b = s.x + BOX;
    (s.bit ? [`M${a},${Y.top} L${b},${Y.bot}`, `M${a},${Y.bot} L${b},${Y.top}`] : [`M${a},${Y.top} L${b},${Y.top}`, `M${a},${Y.bot} L${b},${Y.bot}`])
      .forEach((d) => wires.push(drawable(el('path', { d, fill: 'none', stroke: '#8a857b', 'stroke-width': 5, 'stroke-linecap': 'round' }, svg))));
  });
  const cLabel = tx(svg, 210, 425, 'reto C =', { 'text-anchor': 'end', 'font-size': 32 });
  const arb = el('g', {}, svg);
  const arbRect = el('rect', { x: XARB, y: 460, width: 190, height: 280, rx: 6, fill: 'var(--box)', stroke: 'var(--box-stroke)', 'stroke-width': 2 }, arb);
  tx(arb, XARB + 95, 595, 'árbitro', { 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 28, 'font-weight': 600 });
  tx(arb, XARB + 95, 632, '¿quién llega', { 'text-anchor': 'middle', 'font-size': 20 });
  tx(arb, XARB + 95, 658, 'antes?', { 'text-anchor': 'middle', 'font-size': 20 });
  const out = tx(svg, 1760, 618, 'R=1', { fill: 'var(--hot)', 'font-size': 64, 'font-weight': 700 });
  const route = (startTop) => {
    let y = startTop ? Y.top : Y.bot, d = `M${X0},${y}`;
    stages.forEach((s) => { d += ` L${s.x},${y}`; if (s.bit) y = y === Y.top ? Y.bot : Y.top; d += ` L${s.x + BOX},${y}`; });
    return d + ` L${XARB},${y}`;
  };
  const sig = (startTop, color) => {
    const trail = drawable(el('path', { d: route(startTop), fill: 'none', stroke: color, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg));
    const dot = el('circle', { r: 14, fill: color, cx: 0, cy: 0 }, svg);
    gsap.set(dot, { x: X0, y: startTop ? Y.top : Y.bot, opacity: 0 });
    return { trail, dot };
  };
  const hot = sig(true, 'var(--hot)'), cold = sig(false, 'var(--cold)');
  const eq = S.querySelector('.eq'), cap = S.querySelector('.cap'), eqn = S.querySelector('.eqn');
  eq.innerHTML = '<span>Δt =</span> ' + [1, 2, 3].map((i) => `<span><span class="w">w<sub>${i}</sub></span>·<span class="p">φ<sub>${i}</sub>(C)</span> +</span>`).join(' ')
    + ' <span>…</span> <span><span class="w">w<sub>64</sub></span>·<span class="p">φ<sub>64</sub>(C)</span> +</span> <span><span class="w">w<sub>65</sub></span></span>';
  const terms = eq.querySelectorAll(':scope > span');
  gsap.set([src, lanes, ...boxes, arb], { opacity: 0, y: 20 });
  gsap.set([...bits, cLabel], { opacity: 0, y: -16 });
  gsap.set(out, { opacity: 0, scale: .4, transformOrigin: '0% 50%' });
  gsap.set([cap, eqn], { opacity: 0, y: 24 });
  gsap.set(terms, { opacity: 0, y: 18 });
  return {
    steps: [
      (tl, L) => tl.to([src, lanes, ...boxes, arb], { opacity: 1, y: 0, stagger: .06 }, L),
      (tl, L) => tl.to(cLabel, { opacity: 1, y: 0 }, L).to(bits, { opacity: 1, y: 0, stagger: .12 }, '<')
        .to(wires, { strokeDashoffset: 0, opacity: 1, duration: .5, stagger: .06, ease: 'power2.inOut' }, '<.2'),
      (tl, L) => tl.to([hot.dot, cold.dot, hot.trail, cold.trail], { opacity: 1, duration: .2 }, L)
        .to(hot.dot, { motionPath: { path: hot.trail, align: hot.trail }, duration: 3.0, ease: 'none' }, '<')
        .to(hot.trail, { strokeDashoffset: 0, duration: 3.0, ease: 'none' }, '<')
        .to(cold.dot, { motionPath: { path: cold.trail, align: cold.trail }, duration: 3.35, ease: 'none' }, '<')
        .to(cold.trail, { strokeDashoffset: 0, duration: 3.35, ease: 'none' }, '<'),
      (tl, L) => tl.to(arbRect, { stroke: '#c4410f', strokeWidth: 4, duration: .25 }, L)
        .to(out, { opacity: 1, scale: 1, ease: 'back.out(2)' }, '<').to(cap, { opacity: 1, y: 0 }, '<.2'),
      (tl, L) => tl.to(cap, { opacity: 0, y: -16, duration: .35 }, L)
        .to([lanes, ...boxes, ...bits, ...wires, hot.trail, cold.trail, hot.dot, cold.dot, src, cLabel], { opacity: .35, duration: .5 }, '<')
        .to(terms, { opacity: 1, y: 0, stagger: .22 }, '<.1').to(eqn, { opacity: 1, y: 0 }),
    ],
  };
};

// ---------- 8 · logistic regression finds the boundary ----------
B.lr = (S, svg) => {
  const cx = 575, cy = 565, th = 22 * Math.PI / 180, sn = Math.sin(th), cs = Math.cos(th);
  const clip = el('clipPath', { id: 'lrclip' }, el('defs', {}, svg));
  el('rect', { x: 110, y: 250, width: 930, height: 630, rx: 6 }, clip);
  el('rect', { x: 110, y: 250, width: 930, height: 630, rx: 6, fill: 'rgba(255,255,255,.55)', stroke: 'var(--line)', 'stroke-width': 2 }, svg);
  const leg = el('g', {}, svg);
  el('circle', { cx: 130, cy: 228, r: 9, fill: 'var(--hot)' }, leg); tx(leg, 148, 236, 'respuesta 0');
  el('circle', { cx: 330, cy: 228, r: 9, fill: 'var(--cold)' }, leg); tx(leg, 348, 236, 'respuesta 1');
  const half = el('g', { 'clip-path': 'url(#lrclip)' }, svg), rot = el('g', {}, half);
  el('rect', { x: cx - 1200, y: cy, width: 2400, height: 1200, fill: 'rgba(29,91,181,.07)' }, rot);
  el('line', { x1: cx - 1200, y1: cy, x2: cx + 1200, y2: cy, stroke: 'var(--ink)', 'stroke-width': 4, 'stroke-dasharray': '14 10' }, rot);
  const r = rng(5), pts = [];
  while (pts.length < 70) {
    const x = 140 + r() * 870, y = 280 + r() * 570, d = (x - cx) * -sn + (y - cy) * cs;
    if (Math.abs(d) < 30) continue;
    pts.push(el('circle', { cx: x, cy: y, r: 11, fill: d > 0 ? 'var(--cold)' : 'var(--hot)' }, svg));
  }
  const news = [];
  for (const [x, y] of [[260, 330], [420, 760], [700, 330], [880, 760], [560, 470], [620, 680], [950, 520], [200, 600]]) {
    const d = (x - cx) * -sn + (y - cy) * cs;
    news.push({ c: el('circle', { cx: x, cy: y, r: 16, fill: 'var(--slide-bg)', stroke: 'var(--ink)', 'stroke-width': 3 }, svg), col: d > 0 ? '#1d5bb5' : '#c4410f' });
  }
  gsap.set(pts, { opacity: 0, scale: 0, transformOrigin: '50% 50%' });
  gsap.set(rot, { rotation: -45, svgOrigin: `${cx} ${cy}` });
  gsap.set(half, { opacity: 0 });
  gsap.set(news.map((n) => n.c), { opacity: 0, scale: 0, transformOrigin: '50% 50%' });
  return {
    steps: [
      (tl, L) => tl.to(pts, { opacity: 1, scale: 1, duration: .35, stagger: { each: .015, from: 'random' }, ease: 'back.out(2)' }, L),
      (tl, L) => tl.to(half, { opacity: 1, duration: .3 }, L).to(rot, { rotation: 22, duration: 2.2, ease: 'power2.inOut' }),
      (tl, L) => tl.to(news.map((n) => n.c), { opacity: 1, scale: 1, stagger: .08, ease: 'back.out(2)' }, L)
        .to(news.map((n) => n.c), { fill: (i) => news[i].col, stroke: (i) => news[i].col, stagger: .12, duration: .3 }, '+=.2'),
    ],
  };
};

// ---------- 10 · XOR of three races ----------
B.xor = (S, svg) => {
  const ys = [400, 540, 680], bitv = [1, 0, 1];
  const C = el('g', {}, svg);
  el('rect', { x: 100, y: 490, width: 120, height: 100, rx: 6, fill: 'var(--box)', stroke: 'var(--box-stroke)', 'stroke-width': 2 }, C);
  tx(C, 160, 553, 'C', { 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 40, 'font-weight': 600 });
  const fans = ys.map((y) => drawable(el('path', { d: `M220,540 C255,540 255,${y} 290,${y}`, fill: 'none', stroke: '#8a857b', 'stroke-width': 4 }, svg)));
  const lanes = [], races = [], outs = [], links = [];
  ys.forEach((y, i) => {
    const g = el('g', {}, svg);
    el('rect', { x: 290, y: y - 50, width: 880, height: 100, rx: 6, fill: 'var(--box)', stroke: 'var(--box-stroke)', 'stroke-width': 2 }, g);
    tx(g, 312, y + 8, `Arbiter ${i + 1}`, { 'font-size': 22 });
    for (const dy of [-20, 20]) el('line', { x1: 470, y1: y + dy, x2: 1140, y2: y + dy, stroke: 'var(--line)', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
    lanes.push(g);
    const a = el('circle', { cx: 470, cy: y - 20, r: 11, fill: 'var(--hot)' }, svg), b = el('circle', { cx: 470, cy: y + 20, r: 11, fill: 'var(--cold)' }, svg);
    races.push({ a, b, aFirst: bitv[i] === 1 });
    outs.push(tx(svg, 1205, y + 18, bitv[i], { fill: 'var(--ink)', 'font-size': 52, 'font-weight': 700 }));
    links.push(drawable(el('path', { d: `M1250,${y} C1330,${y} 1330,540 1400,540`, fill: 'none', stroke: '#8a857b', 'stroke-width': 4 }, svg)));
  });
  const gate = el('g', {}, svg);
  const gc = el('circle', { cx: 1460, cy: 540, r: 60, fill: 'var(--box)', stroke: 'var(--box-stroke)', 'stroke-width': 3 }, gate);
  tx(gate, 1460, 562, '⊕', { 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 64 });
  const outLine = drawable(el('path', { d: 'M1520,540 L1610,540', stroke: 'var(--cold)', 'stroke-width': 5, fill: 'none' }, svg));
  const res = tx(svg, 1630, 572, '0', { fill: 'var(--cold)', 'font-size': 96, 'font-weight': 700 });
  const eqx = tx(svg, 1460, 680, '1 ⊕ 0 ⊕ 1 = 0', { 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 34 });
  gsap.set([C, ...lanes], { opacity: 0, y: 20 });
  gsap.set(races.flatMap((r) => [r.a, r.b]), { opacity: 0 });
  gsap.set(outs, { opacity: 0, scale: .4, transformOrigin: '50% 50%' });
  gsap.set([gate, res, eqx], { opacity: 0 });
  return {
    steps: [
      (tl, L) => tl.to(C, { opacity: 1, y: 0 }, L).to(fans, { strokeDashoffset: 0, opacity: 1, duration: .5, stagger: .1 }).to(lanes, { opacity: 1, y: 0, stagger: .12 }, '<.1'),
      (tl, L) => {
        tl.to(races.flatMap((r) => [r.a, r.b]), { opacity: 1, duration: .15 }, L);
        races.forEach((r, i) => {
          const [f, s] = r.aFirst ? [r.a, r.b] : [r.b, r.a];
          tl.to(f, { attr: { cx: 1140 }, duration: 1.5 + i * .1, ease: 'none' }, L + '+=.15')
            .to(s, { attr: { cx: 1140 }, duration: 1.8 + i * .1, ease: 'none' }, L + '+=.15')
            .to(outs[i], { opacity: 1, scale: 1, ease: 'back.out(2)', duration: .4 }, '>-.05');
        });
      },
      (tl, L) => tl.to(links, { strokeDashoffset: 0, opacity: 1, duration: .6, stagger: .1 }, L).to(gate, { opacity: 1 }, '<.3')
        .to(gc, { stroke: '#1d5bb5', strokeWidth: 5, duration: .3 }).to(outLine, { strokeDashoffset: 0, opacity: 1, duration: .3 })
        .fromTo(res, { opacity: 0, scale: .4, transformOrigin: '0% 50%' }, { opacity: 1, scale: 1, ease: 'back.out(2)' }).to(eqx, { opacity: 1 }, '<.2'),
    ],
  };
};

// ---------- 11 · XOR training time, log scale ----------
B.xortable = (S, svg) => {
  const X = (s) => 360 + (Math.log10(s) - 1) / 5 * 1150;
  const ticks = [[10, '10 s'], [60, '1 min'], [3600, '1 h'], [86400, '1 día'], [864000, '10 días']];
  const grid = el('g', {}, svg);
  ticks.forEach(([s, l]) => {
    el('line', { x1: X(s), y1: 320, x2: X(s), y2: 750, stroke: 'var(--line)', 'stroke-width': 2, 'stroke-dasharray': '4 8' }, grid);
    tx(grid, X(s), 790, l, { 'text-anchor': 'middle' });
  });
  const groups = [
    ['64 etapas', 320, [['4 XOR', 222, '3 min 42 s · 12.000 CRP'], ['5 XOR', 7680, '2 h 08 min · 80.000 CRP'], ['6 XOR', 111660, '31 h 01 min · 200.000 CRP']]],
    ['128 etapas', 560, [['4 XOR', 10320, '2 h 52 min · 24.000 CRP'], ['5 XOR', 59760, '16 h 36 min · 500.000 CRP'], ['6 XOR', null, 'no se consiguió']]],
  ];
  const parts = groups.map(([name, y0, rows]) => {
    const g = el('g', {}, svg), bars = [], labels = [];
    tx(g, 96, y0, name, { fill: 'var(--ink)', 'font-size': 26, 'font-weight': 600 });
    rows.forEach(([k, s, lab], i) => {
      const y = y0 + 40 + i * 60;
      tx(g, 96, y + 8, k, { 'font-size': 24 });
      const w = (s ? X(s) : X(1e6)) - 360;
      const bar = el('rect', { x: 360, y: y - 18, width: w, height: 36, rx: 6, fill: s ? 'var(--cold)' : 'none', stroke: s ? 'none' : 'var(--cold)', 'stroke-width': 2, 'stroke-dasharray': s ? '' : '8 6', opacity: s ? 1 : .7 }, svg);
      bars.push(bar);
      labels.push(tx(svg, 360 + w + 16, y + 8, lab, { fill: s ? 'var(--ink)' : 'var(--cold)', 'font-size': 24 }));
    });
    gsap.set(g, { opacity: 0 }); gsap.set(bars, { scaleX: 0, transformOrigin: '0% 50%' }); gsap.set(labels, { opacity: 0, x: -10 });
    return (tl, L) => tl.to(g, { opacity: 1 }, L).to(bars, { scaleX: 1, duration: 1, stagger: .2, ease: 'power3.out' }, '<').to(labels, { opacity: 1, x: 0, stagger: .2 }, '<.5');
  });
  gsap.set(grid, { opacity: 0 });
  const say = S.querySelector('.say');
  gsap.set(say, { opacity: 0, y: 24 });
  return { steps: [(tl, L) => { tl.to(grid, { opacity: 1 }, L); parts[0](tl, L); parts[1](tl, L + '+=.8'); tl.to(say, { opacity: 1, y: 0 }, L + '+=2'); }] };
};

// ---------- 12 · Lightweight + Feed-Forward ----------
B.lwff = (S, svg) => {
  const lw = el('g', {}, svg), ff = el('g', {}, svg);
  el('rect', { x: 110, y: 380, width: 80, height: 160, rx: 6, fill: 'var(--box)', stroke: 'var(--box-stroke)', 'stroke-width': 2 }, lw);
  tx(lw, 150, 472, 'C', { 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 36, 'font-weight': 600 });
  el('rect', { x: 300, y: 370, width: 170, height: 180, rx: 6, fill: 'none', stroke: 'var(--box-stroke)', 'stroke-width': 2, 'stroke-dasharray': '6 6' }, lw);
  tx(lw, 385, 352, 'mezcla del reto', { 'text-anchor': 'middle', fill: 'var(--cold)', 'font-size': 22 });
  const perm = [3, 0, 5, 1, 4, 2], mix = [];
  for (let i = 0; i < 6; i++) {
    const y = 400 + i * 24;
    el('line', { x1: 190, y1: y, x2: 300, y2: y, stroke: '#8a857b', 'stroke-width': 3 }, lw);
    mix.push(drawable(el('path', { d: `M300,${y} C385,${y} 385,${400 + perm[i] * 24} 470,${400 + perm[i] * 24}`, fill: 'none', stroke: 'var(--cold)', 'stroke-width': 3 }, svg)));
  }
  const by = [310, 425, 540];
  by.forEach((y, i) => {
    el('path', { d: `M470,460 C515,460 515,${y + 35} 560,${y + 35}`, fill: 'none', stroke: '#8a857b', 'stroke-width': 4 }, lw);
    el('rect', { x: 560, y, width: 200, height: 70, rx: 6, fill: 'var(--box)', stroke: 'var(--box-stroke)', 'stroke-width': 2 }, lw);
    tx(lw, 660, y + 43, `Arbiter ${i + 1}`, { 'text-anchor': 'middle', 'font-size': 22 });
    el('path', { d: `M760,${y + 35} C790,${y + 35} 790,460 814,460`, fill: 'none', stroke: '#8a857b', 'stroke-width': 4 }, lw);
  });
  el('circle', { cx: 850, cy: 460, r: 36, fill: 'var(--box)', stroke: 'var(--box-stroke)', 'stroke-width': 2 }, lw);
  tx(lw, 850, 476, '⊕', { 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 44 });
  tx(lw, 900, 472, 'R', { fill: 'var(--ink)', 'font-size': 32, 'font-weight': 600 });
  // feed-forward
  for (const y of [430, 500]) el('line', { x1: 1010, y1: y, x2: 1700, y2: y, stroke: 'var(--line)', 'stroke-width': 6, 'stroke-linecap': 'round' }, ff);
  const st = [1040, 1155, 1270, 1385, 1500, 1615].map((x) => el('rect', { x, y: 410, width: 60, height: 110, rx: 6, fill: 'var(--box)', stroke: 'var(--box-stroke)', 'stroke-width': 2 }, ff));
  el('line', { x1: 1140, y1: 430, x2: 1140, y2: 360, stroke: '#8a857b', 'stroke-width': 3 }, ff);
  const mid = el('rect', { x: 1080, y: 300, width: 120, height: 60, rx: 6, fill: 'var(--box)', stroke: 'var(--box-stroke)', 'stroke-width': 2 }, ff);
  tx(ff, 1140, 338, 'árbitro', { 'text-anchor': 'middle', 'font-size': 20 });
  el('rect', { x: 1720, y: 400, width: 80, height: 130, rx: 6, fill: 'var(--box)', stroke: 'var(--box-stroke)', 'stroke-width': 2 }, ff);
  tx(ff, 1760, 476, 'R', { 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 32, 'font-weight': 600 });
  const feed = drawable(el('path', { d: 'M1200,330 C1380,290 1510,300 1530,405', fill: 'none', stroke: 'var(--cold)', 'stroke-width': 4, 'stroke-dasharray': '1' }, svg));
  const feedLab = tx(svg, 1390, 285, 'su bit decide esta etapa', { 'text-anchor': 'middle', fill: 'var(--cold)', 'font-size': 22 });
  const a = el('circle', { cx: 1010, cy: 430, r: 11, fill: 'var(--hot)' }, svg), b = el('circle', { cx: 1010, cy: 500, r: 11, fill: 'var(--cold)' }, svg);
  const pulse = el('circle', { r: 9, fill: 'var(--cold)' }, svg);
  gsap.set([lw, ff], { opacity: 0, y: 20 });
  gsap.set([a, b, pulse, feedLab], { opacity: 0 });
  return {
    steps: [
      (tl, L) => tl.to(lw, { opacity: 1, y: 0 }, L).to(mix, { strokeDashoffset: 0, opacity: 1, duration: .8, stagger: .08 }, '<.3'),
      (tl, L) => tl.to(ff, { opacity: 1, y: 0 }, L).to([a, b], { opacity: 1, duration: .15 })
        .to([a, b], { attr: { cx: 1140 }, duration: .9, ease: 'none' })
        .to(mid, { stroke: '#1d5bb5', strokeWidth: 4, duration: .2 })
        .to(feed, { strokeDashoffset: 0, opacity: 1, duration: .7 }).to(pulse, { opacity: 1, duration: .1 }, '<')
        .to(pulse, { motionPath: { path: feed, align: feed, alignOrigin: [.5, .5] }, duration: .7, ease: 'power1.inOut' }, '<')
        .to(feedLab, { opacity: 1 }, '<.3').to(st[4], { stroke: '#1d5bb5', strokeWidth: 4, duration: .2 })
        .to([a, b], { attr: { cx: 1700 }, duration: 1.1, ease: 'none' }),
    ],
  };
};

// ---------- 13 · ring oscillators: sort by speed ----------
B.ro = (S, svg) => {
  const r = rng(9), rings = [], X0 = 260, DX = 200;
  for (let i = 0; i < 8; i++) {
    const f = 180 + Math.round(r() * 40), x = X0 + i * DX, g = el('g', {}, svg);
    el('circle', { cx: x, cy: 470, r: 44, fill: 'none', stroke: 'var(--box-stroke)', 'stroke-width': 4 }, g);
    const dot = el('circle', { cx: x, cy: 426, r: 11, fill: 'var(--cold)' }, g);
    tx(g, x, 560, f, { 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 26 });
    rings.push({ g, dot, f, x });
  }
  const unit = tx(svg, X0 - 44, 610, 'frecuencia (MHz)', { 'font-size': 20 });
  const order = [...rings].sort((p, q) => q.f - p.f);
  const sortLab = tx(svg, X0 - 44, 370, 'más rápido  →  más lento', { fill: 'var(--cold)', 'font-size': 24 });
  rings.forEach((g) => gsap.set(g.dot, { svgOrigin: `${g.x} 470` }));
  gsap.set([...rings.map((g) => g.g), unit], { opacity: 0, y: 20 }); gsap.set(sortLab, { opacity: 0 });
  return {
    steps: [
      (tl, L) => {
        tl.to([...rings.map((g) => g.g), unit], { opacity: 1, y: 0, stagger: .05 }, L);
        rings.forEach((g) => tl.to(g.dot, { rotation: 360 * 3 * g.f / 200, duration: 2.6, ease: 'power1.inOut' }, L + '+=.3'));
      },
      (tl, L) => {
        tl.to(sortLab, { opacity: 1 }, L);
        order.forEach((g, i) => tl.to(g.g, { x: X0 + i * DX - g.x, duration: .9, ease: 'power2.inOut' }, L));
      },
      null,
    ],
  };
};

// ---------- 13b · summary: cost to break each variant ----------
B.rosum = (S, svg) => {
  const X0 = 560, X = (v) => X0 + (Math.log10(v) - 3) / 3.2 * 1000;
  const rows = [['Arbiter 64', 2555], ['XOR 5 × 64', 80000], ['Feed-Forward 64 *', 50000], ['Lightweight 5 × 128', 1000000], ['Ring Osc. 1.024', 83941]].map(([name, v], i) => {
    const y = 350 + i * 95, g = el('g', {}, svg);
    tx(g, 96, y + 10, name, { fill: 'var(--ink)', 'font-size': 30 });
    const bar = el('rect', { x: X0, y: y - 22, width: X(v) - X0, height: 44, rx: 6, fill: 'var(--cold)' }, svg);
    const v2 = tx(svg, X(v) + 16, y + 10, `${fmt(v)} ✓`, { fill: 'var(--ok)', 'font-size': 30 });
    gsap.set(g, { opacity: 0 }); gsap.set(bar, { scaleX: 0, transformOrigin: '0% 50%' }); gsap.set(v2, { opacity: 0 });
    return [g, bar, v2];
  });
  const sub = tx(svg, 96, 820, '* Feed-Forward: 50.000 CRP → 97,7–99,5 % (mejor de 40 intentos)', { 'font-size': 22 });
  gsap.set(sub, { opacity: 0 });
  return {
    steps: [
      (tl, L) => { rows.forEach(([g, bar, v], i) => tl.to(g, { opacity: 1 }, L + '+=' + i * .15).to(bar, { scaleX: 1, duration: .8 }, '<').to(v, { opacity: 1 }, '<.5')); tl.to(sub, { opacity: 1 }); },
    ],
  };
};

// ---------- 14 · timeline after 2013 ----------
B.after = (S, svg) => {
  const X = (y) => 160 + (y - 2010) / 15 * 1600, AX = 520;
  const axis = drawable(el('path', { d: `M120,${AX} L1800,${AX}`, stroke: 'var(--box-stroke)', 'stroke-width': 4, fill: 'none' }, svg));
  const ev = [
    [2010, 'b1', 'Modelado de PUF', 'Rührmair et al. [2]', 'hot', 0], [2013, 'a1', 'Este artículo', 'silicio + 5 familias [1]', 'hot', 0],
    [2015, 'b2', 'Fiabilidad + CMA-ES', 'Becker [3]', 'hot', 1], [2016, 'a2', 'Lockdown', 'limitar CRP [10]', 'ok', 1],
    [2016, 'b1', 'Bistable Ring cae', 'Ganji et al. [9]', 'hot', 1], [2019, 'a1', 'Interpose PUF', 'Nguyen et al. [5]', 'ok', 2],
    [2019, 'b2', 'Lightweight, otra vez', 'Wisiol et al. [7]', 'hot', 2], [2020, 'b1', 'Splitting Interpose', 'Wisiol et al. [6]', 'hot', 2],
    [2022, 'a2', 'Redes neuronales', 'Wisiol et al. [4]', 'hot', 2], [2025, 'b1', 'MPUF modelada', 'Wang et al. [8]', 'hot', 2],
  ];
  const tiers = { a1: 420, a2: 320, b1: 600, b2: 700 };
  const groups = [[], [], []];
  ev.forEach(([yr, tier, t1, t2, c, step]) => {
    const x = X(yr) + ({ '2016a2': -16, '2016b1': 16, '2019a1': -16, '2019b2': 16 }[yr + tier] || 0), y = tiers[tier], g = el('g', {}, svg), up = y < AX, anchor = yr === 2025 ? 'end' : yr === 2010 ? 'start' : 'middle';
    const tx0 = yr === 2025 ? x + 20 : yr === 2010 ? x - 20 : yr + tier === '2020b1' ? x + 70 : x;
    el('line', { x1: x, y1: AX, x2: x, y2: up ? y + 18 : y - 46, stroke: `var(--${c})`, 'stroke-width': 2, opacity: .6 }, g);
    el('circle', { cx: x, cy: AX, r: yr === 2013 ? 14 : 9, fill: `var(--${c})` }, g);
    tx(g, tx0, up ? y - 34 : y - 10, yr, { 'text-anchor': anchor, fill: `var(--${c})`, 'font-size': 20 });
    tx(g, tx0, up ? y - 6 : y + 20, t1, { 'text-anchor': anchor, fill: 'var(--ink)', 'font-size': 24, 'font-weight': 600, style: SANS });
    tx(g, tx0, up ? y + 14 : y + 44, t2, { 'text-anchor': anchor, 'font-size': 18 });
    gsap.set(g, { opacity: 0, y: up ? -14 : 14 });
    groups[step].push(g);
  });
  return {
    steps: [
      (tl, L) => tl.to(axis, { strokeDashoffset: 0, opacity: 1, duration: 1 }, L).to(groups[0], { opacity: 1, y: 0, stagger: .2 }, '<.4'),
      (tl, L) => tl.to(groups[1], { opacity: 1, y: 0, stagger: .2 }, L),
      (tl, L) => tl.to(groups[2], { opacity: 1, y: 0, stagger: .2 }, L),
    ],
  };
};

// ---------- 15 · demo code + flow ----------
B.demointro = (S, svg) => {
  const lines = [
    ['c', '# 1 · Simular un chip'], ['', 'puf = <span class="f">ArbiterPUF</span>(bits=<span class="n">64</span>)'],
    ['', 'C = <span class="f">retos_aleatorios</span>(<span class="n">26_000</span>)'], ['', 'R = puf.<span class="f">responde</span>(C)'],
    ['c', '# 2 · Entrenar con 21.000 CRP'], ['', 'X = <span class="f">transformar</span>(C)   <span class="c"># Φ(C)</span>'],
    ['', 'modelo = <span class="f">LogisticRegression</span>()'], ['', 'modelo.<span class="f">fit</span>(X[:<span class="n">21_000</span>], R[:<span class="n">21_000</span>])'],
    ['c', '# 3 · Probar con 5.000 retos nuevos'], ['', 'modelo.<span class="f">score</span>(X[<span class="n">21_000</span>:], R[<span class="n">21_000</span>:])'],
  ];
  const code = S.querySelector('.code');
  code.innerHTML = lines.map(([c, s]) => `<div${c ? ' class="c"' : ''}>${s}</div>`).join('');
  const ls = [...code.children];
  const flow = [['chip simulado', '64 etapas · pesos aleatorios'], ['21.000 CRP', 'entrenan el modelo'], ['retos nuevos', 'miden el acierto']].map(([a, b], i) => {
    const y = 260 + i * 125, g = el('g', {}, svg);
    el('rect', { x: 1180, y, width: 644, height: 95, rx: 6, fill: 'var(--box)', stroke: 'var(--vio)', 'stroke-width': 2 }, g);
    tx(g, 1210, y + 42, a, { fill: 'var(--ink)', 'font-size': 28, 'font-weight': 600 });
    tx(g, 1210, y + 75, b, { 'font-size': 20 });
    if (i) el('path', { d: `M1500,${y - 28} L1500,${y - 4}`, stroke: 'var(--vio)', 'stroke-width': 3 }, g);
    gsap.set(g, { opacity: 0, x: 30 });
    return g;
  });
  gsap.set(ls, { opacity: 0, x: -14 });
  const grp = [[0, 4], [4, 8], [8, 10]];
  return { steps: grp.map(([a, b], k) => (tl, L) => tl.to(ls.slice(a, b), { opacity: 1, x: 0, stagger: .12, duration: .4 }, L).to(flow[k], { opacity: 1, x: 0 }, L)) };
};

// ---------- 16 · live attack in the browser ----------
B.live = (S) => {
  const st = { n: 21000, noise: 0, seed: 1, busy: false };
  const acc = S.querySelector('.acc'), it = S.querySelector('.it'), spark = S.querySelector('.spark'), grid = S.querySelector('.grid200'), cid = S.querySelector('.chipid');
  const btns = [...S.querySelectorAll('.btn')];
  const cells = Array.from({ length: 200 }, () => grid.appendChild(document.createElement('i')));
  for (const [y, l] of [[0, '100 %'], [150, '75 %'], [300, '50 %']]) {
    el('line', { x1: 0, y1: y, x2: 460, y2: y, stroke: 'var(--line)', 'stroke-width': 2, 'stroke-dasharray': '4 6' }, spark);
    tx(spark, 0, y - 8, l, { 'font-size': 18 });
  }
  const line = el('polyline', { fill: 'none', stroke: 'var(--vio)', 'stroke-width': 4, 'stroke-linejoin': 'round', points: '' }, spark);
  const K = 65, TEST = 2000, EPOCHS = 240, PER = 3;
  const gauss = (r) => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());
  const feats = (r, m) => {
    const X = new Float32Array(m * K), c = new Uint8Array(64);
    for (let s = 0; s < m; s++) {
      for (let j = 0; j < 64; j++) c[j] = r() < .5 ? 1 : 0;
      const o = s * K; let p = 1; X[o + 64] = 1;
      for (let j = 63; j >= 0; j--) { p *= 1 - 2 * c[j]; X[o + j] = p; }
    }
    return X;
  };
  const label = (w, X, m, noise, r) => {
    const y = new Float32Array(m);
    for (let s = 0; s < m; s++) {
      let d = 0; const o = s * K;
      for (let j = 0; j < K; j++) d += w[j] * X[o + j];
      let t = d > 0 ? 1 : 0;
      if (noise && r() < noise) t = 1 - t;
      y[s] = t;
    }
    return y;
  };
  let chip;
  const reset = () => { acc.textContent = '—'; line.setAttribute('points', ''); cells.forEach((c) => { c.className = ''; }); it.textContent = 'en 2.000 retos que nunca vio'; };
  const newChip = () => { const r = rng(st.seed * 7919); chip = Float32Array.from({ length: K }, () => gauss(r)); cid.textContent = `chip simulado #${st.seed}`; reset(); };
  newChip();
  const run = (sync = false) => {
    if (st.busy) return;
    st.busy = true; btns.forEach((b) => { b.disabled = true; }); reset();
    const r = rng(st.seed * 31 + st.n + Math.round(st.noise * 100));
    const n = st.n, Xtr = feats(r, n), ytr = label(chip, Xtr, n, st.noise, r), Xte = feats(r, TEST), yte = label(chip, Xte, TEST, 0, r);
    const w = new Float64Array(K), m = new Float64Array(K), v = new Float64Array(K), g = new Float64Array(K), pts = [];
    let e = 0;
    const epoch = () => {
      g.fill(0);
      for (let s = 0; s < n; s++) {
        const o = s * K; let d = 0;
        for (let j = 0; j < K; j++) d += w[j] * Xtr[o + j];
        const err = 1 / (1 + Math.exp(-d)) - ytr[s];
        for (let j = 0; j < K; j++) g[j] += err * Xtr[o + j];
      }
      e++;
      for (let j = 0; j < K; j++) {
        const gj = g[j] / n;
        m[j] = .9 * m[j] + .1 * gj; v[j] = .999 * v[j] + .001 * gj * gj;
        w[j] -= .08 * (m[j] / (1 - .9 ** e)) / (Math.sqrt(v[j] / (1 - .999 ** e)) + 1e-8);
      }
    };
    const score = () => {
      let ok = 0;
      for (let s = 0; s < TEST; s++) {
        const o = s * K; let d = 0;
        for (let j = 0; j < K; j++) d += w[j] * Xte[o + j];
        const good = (d > 0 ? 1 : 0) === yte[s];
        if (s < 200) cells[s].className = good ? 'g' : 'r';
        ok += good;
      }
      return ok / TEST;
    };
    const paint = (a) => {
      pts.push(`${(pts.length / (EPOCHS / PER)) * 460},${300 - (a - .5) / .5 * 300}`);
      line.setAttribute('points', pts.join(' '));
      acc.textContent = fmt(a * 100, 1) + ' %';
      it.textContent = `época ${e} · ${fmt(n)} CRP · ruido ${Math.round(st.noise * 100)} %`;
    };
    const done = () => { st.busy = false; btns.forEach((b) => { b.disabled = false; }); window.deck && (window.deck.liveAcc = acc.textContent); };
    if (sync) { while (e < EPOCHS) { for (let i = 0; i < PER; i++) epoch(); paint(score()); } done(); return; }
    const frame = () => {
      for (let i = 0; i < PER && e < EPOCHS; i++) epoch();
      paint(score());
      if (e < EPOCHS) requestAnimationFrame(frame); else done();
    };
    requestAnimationFrame(frame);
  };
  S.querySelector('.ctrl').addEventListener('click', (ev) => {
    ev.stopPropagation();
    const b = ev.target.closest('.btn'); if (!b || b.disabled) return;
    b.blur();
    const row = b.closest('[data-k]');
    if (row) { row.querySelectorAll('.btn').forEach((x) => x.classList.toggle('on', x === b)); st[row.dataset.k] = +b.dataset.v; reset(); return; }
    if (b.dataset.act === 'run') run();
    if (b.dataset.act === 'chip') { st.seed++; newChip(); }
  });
  if (PDF) run(true);
  return {};
};

// ---------- 17 · learning curve from the group's runs ----------
B.curve = (S, svg) => {
  const data = [[250, 89.98], [1000, 96.62], [2555, 98.29], [5000, 98.84], [10000, 99.23], [21000, 99.56]];
  const X = (v) => 200 + (Math.log10(v) - 2) / (Math.log10(21000) - 2) * 1060, Y = (a) => 820 - (a - 80) / 20 * 480;
  const ax = el('g', {}, svg);
  [80, 85, 90, 95, 100].forEach((a) => {
    el('line', { x1: 200, y1: Y(a), x2: 1260, y2: Y(a), stroke: 'var(--line)', 'stroke-width': 2, 'stroke-dasharray': a === 80 ? '' : '4 8' }, ax);
    tx(ax, 180, Y(a) + 8, `${a} %`, { 'text-anchor': 'end' });
  });
  data.forEach(([v]) => tx(ax, X(v), 856, fmt(v), { 'text-anchor': 'middle', 'font-size': 19 }));
  tx(ax, 730, 900, 'CRP de entrenamiento (escala logarítmica)', { 'text-anchor': 'middle', 'font-size': 20 });
  const path = drawable(el('path', { d: 'M' + data.map(([v, a]) => `${X(v)},${Y(a)}`).join(' L'), fill: 'none', stroke: 'var(--vio)', 'stroke-width': 5, 'stroke-linejoin': 'round' }, svg));
  const dots = data.map(([v, a]) => el('circle', { cx: X(v), cy: Y(a), r: 9, fill: 'var(--vio)' }, svg));
  const l0 = tx(svg, X(250) + 18, Y(89.98) + 8, '90,0 %', { fill: 'var(--vio)', 'font-size': 22 });
  const l1 = tx(svg, X(21000), Y(99.56) - 22, '99,6 %', { 'text-anchor': 'middle', fill: 'var(--vio)', 'font-size': 24, 'font-weight': 600 });
  const pX = X(2555), pY = Y(99);
  const mark = el('g', {}, svg);
  el('line', { x1: pX, y1: 820, x2: pX, y2: pY, stroke: 'var(--hot)', 'stroke-width': 2, 'stroke-dasharray': '6 6' }, mark);
  el('rect', { x: pX - 11, y: pY - 11, width: 22, height: 22, fill: 'var(--hot)', transform: `rotate(45 ${pX} ${pY})` }, mark);
  tx(mark, pX - 20, pY - 22, 'artículo: 99 %', { 'text-anchor': 'end', fill: 'var(--hot)', 'font-size': 22 });
  tx(mark, pX + 20, Y(98.29) + 36, 'demo: 98,3 %', { fill: 'var(--vio)', 'font-size': 22 });
  gsap.set(ax, { opacity: 0 }); gsap.set(dots, { opacity: 0, scale: 0, transformOrigin: '50% 50%' }); gsap.set([l0, l1, mark], { opacity: 0 });
  return {
    steps: [
      (tl, L) => tl.to(ax, { opacity: 1 }, L).to(path, { strokeDashoffset: 0, opacity: 1, duration: 1.6, ease: 'power1.inOut' }, '<.2')
        .to(dots, { opacity: 1, scale: 1, stagger: .18, duration: .3 }, '<.1').to([l0, l1], { opacity: 1 }),
      (tl, L) => tl.to(mark, { opacity: 1 }, L),
    ],
  };
};

// ---------- 18 · silicon results ----------
B.silicon = (S, svg) => {
  // common log scale: 1.000 … 1.000.000 CRP de entrenamiento
  const BASE = 700, TOP = 330, Y = (v) => BASE - (Math.log10(v) - 3) / 3 * (BASE - TOP);
  const ax = el('g', {}, svg);
  [[1e3, '1.000'], [1e4, '10.000'], [1e5, '100.000'], [1e6, '1.000.000']].forEach(([v, t]) => {
    el('line', { x1: 300, y1: Y(v), x2: 1800, y2: Y(v), stroke: 'var(--line)', 'stroke-width': 2, 'stroke-dasharray': v === 1e3 ? '' : '4 8' }, ax);
    tx(ax, 280, Y(v) + 8, t, { 'text-anchor': 'end' });
  });
  tx(ax, 96, 300, 'CRP para llegar al 99 % de acierto (escala log)', { 'font-size': 22 });
  const cols = ['var(--muted)', 'var(--cold)', 'var(--ok)'], names = ['simulación', 'FPGA', 'ASIC'];
  const group = (x0, title, vals, note, noteColor) => {
    const g = el('g', {}, svg), bars = [], labs = [];
    tx(g, x0 + 200, 790, title, { 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 28, 'font-weight': 600, style: SANS });
    vals.forEach((v, i) => {
      const x = x0 + i * 140, h = BASE - Y(v);
      bars.push(el('rect', { x, y: BASE - h, width: 120, height: h, rx: 6, fill: cols[i], opacity: i ? 1 : .55 }, svg));
      labs.push(tx(svg, x + 60, BASE - h - 14, fmt(v), { 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 24 }));
      tx(g, x + 60, 736, names[i], { 'text-anchor': 'middle', 'font-size': 20 });
    });
    const nt = tx(svg, x0 + 200, Y(Math.max(...vals)) - 64, note, { 'text-anchor': 'middle', fill: noteColor, 'font-size': 22 });
    gsap.set(g, { opacity: 0 }); gsap.set(bars, { scaleY: 0, transformOrigin: '50% 100%' }); gsap.set([...labs, nt], { opacity: 0 });
    return (tl, L) => tl.to(g, { opacity: 1 }, L).to(bars, { scaleY: 1, duration: .9, stagger: .15 }, '<').to(labs, { opacity: 1, stagger: .15 }, '<.5').to(nt, { opacity: 1 });
  };
  const arb = group(340, 'Arbiter · 64 etapas', [2555, 6500, 6500], 'Arbiter: ×2,5 CRP en silicio', 'var(--hot)');
  const xor4 = group(900, '4-XOR · 64 etapas', [12000, 39000, 39000], '4-XOR: ×3 CRP en silicio', 'var(--hot)');
  // 6-XOR: cae en simulación con 200.000 CRP [1, Tabla II]; en silicio no se llegó a modelar
  const g6 = el('g', {}, svg), x6 = 1400, h6 = BASE - Y(200000);
  el('rect', { x: x6, y: BASE - h6, width: 120, height: h6, rx: 6, fill: cols[0], opacity: .55 }, g6);
  tx(g6, x6 + 60, BASE - h6 - 14, '200.000', { 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 24 }, g6);
  [1, 2].forEach((i) => {
    tx(g6, x6 + i * 140 + 60, BASE - 40, '?', { 'text-anchor': 'middle', fill: 'var(--bad)', 'font-size': 72, 'font-weight': 600, style: SANS });
    tx(g6, x6 + i * 140 + 60, 736, names[i], { 'text-anchor': 'middle', 'font-size': 20 });
  });
  tx(g6, x6 + 60, 736, names[0], { 'text-anchor': 'middle', 'font-size': 20 });
  tx(g6, x6 + 200, 790, '6-XOR · 64 etapas', { 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 28, 'font-weight': 600, style: SANS });
  gsap.set([ax, g6], { opacity: 0 });
  return { steps: [(tl, L) => { tl.to(ax, { opacity: 1 }, L); arb(tl, L); }, xor4, (tl, L) => tl.to(g6, { opacity: 1 }, L)] };
};

// ---------- 19 · noise ----------
B.noise = (S, svg) => {
  const X = (p) => 200 + p / 20 * 900, Y = (a) => 800 - (a - 92) / 8 * 440;
  const ax = el('g', {}, svg);
  [92, 94, 96, 98, 100].forEach((a) => {
    el('line', { x1: 200, y1: Y(a), x2: 1100, y2: Y(a), stroke: 'var(--line)', 'stroke-width': 2, 'stroke-dasharray': a === 92 ? '' : '4 8' }, ax);
    tx(ax, 180, Y(a) + 8, `${a} %`, { 'text-anchor': 'end' });
  });
  [0, 2, 5, 10, 20].forEach((p) => tx(ax, X(p), 836, `${p} %`, { 'text-anchor': 'middle' }));
  tx(ax, 650, 880, 'respuestas falsas con las que se entrena (ruido) →', { 'text-anchor': 'middle', 'font-size': 22 });
  tx(ax, 96, 250, 'acierto del ataque ↑', { 'font-size': 22 });
  const series = (pts, color, lab, ly, w, dec, op) => {
    const p = drawable(el('path', { d: 'M' + pts.map(([x, a]) => `${X(x)},${Y(a)}`).join(' L'), fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linejoin': 'round' }, svg));
    const ds = pts.map(([x, a]) => el('circle', { cx: X(x), cy: Y(a), r: w + 3, fill: color }, svg));
    const lg = el('g', {}, svg);
    el('line', { x1: 200, y1: ly, x2: 240, y2: ly, stroke: color, 'stroke-width': w }, lg);
    tx(lg, 254, ly + 7, lab, { fill: 'var(--ink)', 'font-size': 21 });
    const [lx, la] = pts.at(-1);
    const end = tx(svg, X(lx) + 26, Y(la) + 8, fmt(la, dec) + ' %', { fill: color, 'font-size': w > 4 ? 30 : 22, 'font-weight': 600 });
    gsap.set(ds, { opacity: 0, scale: 0, transformOrigin: '50% 50%' }); gsap.set([lg, end], { opacity: 0 });
    return (tl, L) => tl.to(lg, { opacity: 1 }, L).to(p, { strokeDashoffset: 0, opacity: op, duration: 1.2 }, '<').to(ds, { opacity: op, scale: 1, stagger: .15, duration: .3 }, '<.1').to(end, { opacity: 1 });
  };
  const paper = series([[0, 99.78], [2, 97.34], [5, 95.69], [10, 93.75]], 'var(--hot)', 'el artículo · 4-XOR', 300, 7, 2, 1);
  const demo = series([[0, 99.56], [2, 99.18], [5, 98.92], [10, 98.27], [20, 96.96]], 'var(--vio)', 'nuestra demo, la de la votación · Arbiter', 336, 3, 1, .6);
  const start = tx(svg, X(0) + 22, Y(99.78) + 6, '99,78 %', { fill: 'var(--hot)', 'font-size': 30, 'font-weight': 600 });
  const note = tx(svg, X(20) - 20, Y(96.96) + 44, '', { 'text-anchor': 'end', fill: 'var(--vio)', 'font-size': 20 });
  gsap.set([ax, start, note], { opacity: 0 });
  return { steps: [(tl, L) => { tl.to([ax, start], { opacity: 1 }, L); paper(tl, L); }, (tl, L) => { demo(tl, L); tl.to(note, { opacity: 1 }); }] };
};

// ---------- 20 · reliability vs model accuracy ----------
B.reliab = (S, svg) => {
  // one axis 90–100 %: how often each thing matches the reference response
  const X = (a) => 560 + (a - 90) * 110, REF = X(100);
  const ax = el('g', {}, svg);
  [90, 92, 94, 96, 98, 100].forEach((a) => {
    el('line', { x1: X(a), y1: 420, x2: X(a), y2: 800, stroke: 'var(--line)', 'stroke-width': 2, 'stroke-dasharray': '4 8' }, ax);
    tx(ax, X(a), 836, `${a} %`, { 'text-anchor': 'middle' });
  });
  const ref = el('g', {}, svg);
  el('rect', { x: REF - 300, y: 290, width: 420, height: 60, rx: 6, fill: 'var(--box)', stroke: 'var(--ink)', 'stroke-width': 3 }, ref);
  tx(ref, REF - 90, 328, 'Su respuesta de siempre', { 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 26, 'font-weight': 600, style: SANS });
  el('line', { x1: REF, y1: 350, x2: REF, y2: 800, stroke: 'var(--ink)', 'stroke-width': 3, 'stroke-dasharray': '10 6' }, ref);
  const bar = (y, val, lab, sub, color, txt, open) => {
    const g = el('g', {}, svg);
    tx(g, 530, y + 41, lab, { 'text-anchor': 'end', fill: 'var(--ink)', 'font-size': 26, 'font-weight': 600, style: SANS });
    tx(g, 530, y + 60, sub, { 'text-anchor': 'end', 'font-size': 20 });
    const r = el('rect', { x: X(90), y, width: X(val) - X(90), height: 64, rx: 6, fill: color }, g);
    if (open) el('rect', { x: X(val), y, width: REF - X(val), height: 64, rx: 6, fill: 'none', stroke: color, 'stroke-width': 3, 'stroke-dasharray': '6 6' }, g);
    const t = tx(g, (open ? REF : X(val)) + 18, y + 44, txt, { fill: color, 'font-size': 36, 'font-weight': 800, style: SANS });
    gsap.set(g, { opacity: 0 }); gsap.set(r, { scaleX: 0, transformOrigin: '0 50%' });
    return (tl, L) => tl.to(g, { opacity: 1 }, L).to(r, { scaleX: 1, duration: .9 }, '<');
  };
  const fpga = bar(440, 95.13, 'Chip FPGA a ±5 % V', '', 'var(--muted)', '95,13 %');
  const asic = bar(540, 96.82, 'Chip ASIC a ±5 % V', '', 'var(--muted)', '96,82 %');
  const model = bar(690, 99, 'Ataque · retos nuevos', '', 'var(--ok)', '> 99 %', true);
  gsap.set([ax, ref], { opacity: 0 });
  return { steps: [(tl, L) => { tl.to([ax, ref], { opacity: 1 }, L); fpga(tl, L); asic(tl, L + '+=.2'); }, model] };
};

// ---------- 4b · uses: stored key vs PUF ----------
B.uses = (S, svg) => {
  const side = (x0, puf) => {
    const g = el('g', {}, svg);
    el('rect', { x: x0, y: 360, width: 520, height: 260, rx: 6, fill: 'var(--box)', stroke: 'var(--box-stroke)', 'stroke-width': 3 }, g);
    tx(g, x0 + 24, 400, puf ? 'chip con PUF' : 'chip normal', { fill: 'var(--ink)', 'font-size': 24 });
    const mem = el('rect', { x: x0 + 40, y: 450, width: 300, height: 120, rx: 6, fill: '#eeeadf', stroke: puf ? 'var(--ok)' : 'var(--box-stroke)', 'stroke-width': 2 }, g);
    tx(g, x0 + 60, 492, puf ? 'PUF' : 'EEPROM', { 'font-size': 22 });
    const key = tx(g, x0 + 60, 540, puf ? '(vacía)' : 'clave 3F A9 7C …', { fill: puf ? 'var(--dim)' : 'var(--ink)', 'font-size': 26 });
    const probe = el('g', {}, svg);
    el('line', { x1: x0 + 560, y1: 330, x2: x0 + 640, y2: 250, stroke: 'var(--muted)', 'stroke-width': 6, 'stroke-linecap': 'round' }, probe);
    el('circle', { cx: x0 + 560, cy: 330, r: 9, fill: 'var(--bad)' }, probe);
    const res = tx(svg, x0, 660, puf ? '✓ no hay nada que leer: la clave se genera al encender' : '✗ la sonda lee la clave guardada', { fill: puf ? 'var(--ok)' : 'var(--bad)', 'font-size': 24 });
    gsap.set(g, { opacity: 0, y: 20 }); gsap.set([probe, res], { opacity: 0 });
    return { g, probe, res, key, mem, dx: -280, dy: 180 };
  };
  const a = side(120, false), b = side(1060, true);
  return {
    steps: [
      (tl, L) => tl.to([a.g, b.g], { opacity: 1, y: 0, stagger: .15 }, L),
      (tl, L) => {
        for (const s of [a, b]) tl.to(s.probe, { opacity: 1, duration: .2 }, L).to(s.probe, { x: s.dx, y: s.dy, duration: .9, ease: 'power2.inOut' }, L + '+=.1');
        tl.to(a.key, { fill: 'var(--bad)' }, L + '+=1').to(a.mem, { stroke: 'var(--bad)' }, '<').to([a.res, b.res], { opacity: 1 }, '<');
      },
    ],
  };
};

// ---------- 10b · xorattack: error landscape with restarts ----------
B.xorattack = (S, svg) => {
  const gs = (u, m, s) => Math.exp(-((u - m) ** 2) / (2 * s * s));
  const E = (u) => .9 - .45 * gs(u, .25, .06) - .4 * gs(u, .5, .05) - .78 * gs(u, .8, .07);
  const X = (u) => 120 + u * 1180, Y = (u) => 830 - E(u) * 380;
  const pts = []; for (let i = 0; i <= 200; i++) pts.push(`${X(i / 200).toFixed(1)},${Y(i / 200).toFixed(1)}`);
  const curve = drawable(el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: 'var(--cold)', 'stroke-width': 5, 'stroke-linejoin': 'round' }, svg));
  const axl = tx(svg, 120, 440, 'error del modelo ↑', { 'font-size': 20 });
  const ball = el('circle', { r: 18, fill: 'var(--ink)' }, svg);
  const o = { u: .04 };
  const place = () => { ball.setAttribute('cx', X(o.u)); ball.setAttribute('cy', Y(o.u) - 20); };
  place();
  const stuck = tx(svg, X(.25), Y(.25) + 50, 'atascado: mínimo local ✗', { 'text-anchor': 'middle', fill: 'var(--bad)', 'font-size': 22 });
  const restart = tx(svg, X(.63), Y(.63) - 60, 'reinicio desde otro punto', { 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 22 });
  const best = tx(svg, X(.8), Y(.8) + 50, 'modelo correcto ✓', { 'text-anchor': 'middle', fill: 'var(--ok)', 'font-size': 22 });
  gsap.set([ball, stuck, restart, best, axl], { opacity: 0 });
  return {
    steps: [
      (tl, L) => { draw(tl, curve, L, { duration: 1.2 }); tl.to([axl, ball], { opacity: 1 }, L + '+=.6'); },
      (tl, L) => tl.fromTo(o, { u: .04 }, { u: .25, duration: 1.4, ease: 'power2.inOut', onUpdate: place }, L).to(stuck, { opacity: 1 }),
      (tl, L) => tl.to(ball, { opacity: 0, duration: .25 }, L).to(o, { u: .63, duration: .01, onUpdate: place })
        .to([ball, restart], { opacity: 1, duration: .3 })
        .to(o, { u: .8, duration: 1.1, ease: 'power2.inOut', onUpdate: place }).to(best, { opacity: 1 }),
    ],
  };
};

// ---------- 12b · evo: evolution strategies on a population of fake chips ----------
B.evo = (S, svg) => {
  const r = rng(21), T = [860, 520], n = 24, keep = 8;
  const box = el('rect', { x: 96, y: 250, width: 1120, height: 640, rx: 6, fill: 'rgba(255,255,255,.55)', stroke: 'var(--line)', 'stroke-width': 2 }, svg);
  const gl = tx(svg, 126, 296, 'cada punto = un chip falso (unos retardos)', { 'font-size': 20 });
  const genT = tx(svg, 1186, 296, '', { 'text-anchor': 'end', fill: 'var(--cold)', 'font-size': 24, 'font-weight': 600 });
  const star = el('path', { d: Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, R = k % 2 ? 11 : 26; return `${k ? 'L' : 'M'}${T[0] + R * Math.cos(a)},${T[1] + R * Math.sin(a)}`; }).join('') + 'Z', fill: 'var(--hot)' }, svg);
  const starL = tx(svg, T[0] + 40, T[1] + 8, 'chip real', { fill: 'var(--hot)', 'font-size': 22 });
  const gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
  const clamp = (p) => [Math.min(1180, Math.max(130, p[0])), Math.min(860, Math.max(320, p[1]))];
  const d = (p) => Math.hypot(p[0] - T[0], p[1] - T[1]);
  let pop = Array.from({ length: n }, () => [140 + r() * 1040, 330 + r() * 520]);
  const gens = [pop];
  for (const sg of [90, 65, 45, 32]) {
    const ord = pop.map((p, i) => i).sort((a, b) => d(pop[a]) - d(pop[b]));
    const next = pop.slice();
    ord.slice(keep).forEach((i, k) => { const p = pop[ord[k % keep]]; next[i] = clamp([p[0] + gauss() * sg, p[1] + gauss() * sg]); });
    gens.push(pop = next);
  }
  const top = (P) => new Set(P.map((p, i) => i).sort((a, b) => d(P[a]) - d(P[b])).slice(0, keep));
  const dots = gens[0].map(([x, y]) => el('circle', { cx: x, cy: y, r: 12, fill: 'var(--muted)', 'fill-opacity': .85 }, svg));
  svg.append(star, starL);
  gsap.set(dots, { opacity: 0, scale: 0, transformOrigin: '50% 50%' }); gsap.set([box, gl, genT, star, starL], { opacity: 0 });
  const color = (tl, P, pos) => { const t = top(P); dots.forEach((c, i) => tl.to(c, { fill: t.has(i) ? 'var(--ok)' : 'var(--dim)', duration: .35 }, pos)); };
  const gc = { g: 0 };
  const gen = (tl, g, pos) => {
    tl.fromTo(gc, { g: g - 1 }, { g, duration: .01, immediateRender: false, onUpdate: () => { genT.textContent = gc.g < 1 ? '' : `generación ${Math.round(gc.g)}`; } }, pos);
    dots.forEach((c, i) => tl.to(c, { attr: { cx: gens[g][i][0], cy: gens[g][i][1] }, duration: .8, ease: 'power2.inOut' }, pos + '+=.05'));
    color(tl, gens[g], pos + '+=.9');
  };
  return {
    steps: [
      (tl, L) => tl.to([box, gl], { opacity: 1 }, L).to(dots, { opacity: 1, scale: 1, stagger: .03, duration: .3 }, '<.2'),
      (tl, L) => { tl.to([star, starL], { opacity: 1 }, L); color(tl, gens[0], L + '+=.3'); },
      (tl, L) => { tl.to(genT, { opacity: 1 }, L); gen(tl, 1, L); gen(tl, 2, L + '+=1.4'); },
      (tl, L) => { gen(tl, 3, L); gen(tl, 4, L + '+=1.4'); },
    ],
  };
};

// ---------- 16b · quiz: highlight the right answer ----------
B.quiz = (S) => {
  const o = [...S.querySelectorAll('.qopt')];
  return { steps: [null, (tl, L) => tl.to(o.slice(0, 3), { opacity: .3 }, L).to(o[3], { borderColor: '#7b3a96', boxShadow: '0 0 0 2px #7b3a96 inset' }, L)] };
};

// ---------- 19b · becker: repeated challenges reveal unstable ones ----------
B.becker = (S, svg) => {
  const rows = [['C₁', Array(10).fill(1), 'estable'], ['C₂', Array(10).fill(0), 'estable'], ['C₃', [1, 0, 1, 1, 0, 1, 0, 0, 1, 0], 'inestable']];
  const G = rows.map(([lab, bits, st], j) => {
    const y = 330 + j * 100, g = el('g', {}, svg);
    tx(g, 110, y + 40, lab, { fill: 'var(--ink)', 'font-size': 30 });
    const cells = bits.map((b, i) => {
      const c = el('g', {}, g);
      el('rect', { x: 200 + i * 66, y, width: 54, height: 58, rx: 6, fill: 'var(--box)', stroke: 'var(--box-stroke)' }, c);
      tx(c, 227 + i * 66, y + 40, String(b), { 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 28 });
      return c;
    });
    const s = tx(g, 880, y + 40, st, { fill: j === 2 ? 'var(--bad)' : 'var(--muted)', 'font-size': 24 });
    gsap.set(cells, { opacity: 0 }); gsap.set(s, { opacity: 0 });
    return { g, cells, s };
  });
  const ill = tx(svg, 200, 312, 'ejemplo ilustrativo', { fill: 'var(--muted)', 'font-size': 20 });
  gsap.set(ill, { opacity: 0 });
  const hl = el('rect', { x: 90, y: 518, width: 960, height: 82, rx: 6, fill: 'none', stroke: 'var(--ok)', 'stroke-width': 3 }, svg);
  const race = el('g', {}, svg);
  tx(race, 1220, 380, 'C₃: las dos señales llegan casi a la vez', { fill: 'var(--ink)', 'font-size': 22 });
  const bars = [['señal de arriba', 520], ['señal de abajo', 506]].map(([t, w], k) => {
    tx(race, 1220, 430 + k * 70, t, { 'font-size': 20 });
    return el('rect', { x: 1220, y: 442 + k * 70, width: w, height: 22, rx: 6, fill: k ? 'var(--cold)' : 'var(--hot)' }, race);
  });
  const dl = tx(race, 1220, 600, 'Δ casi 0: el ruido decide quién gana', { fill: 'var(--ok)', 'font-size': 22 });
  gsap.set([hl, race], { opacity: 0 }); gsap.set(bars, { scaleX: 0, transformOrigin: '0 50%' }); gsap.set(dl, { opacity: 0 });
  return {
    steps: [
      (tl, L) => { tl.to(ill, { opacity: 1 }, L); G.forEach((r, j) => tl.to(r.cells, { opacity: 1, stagger: .04, duration: .2 }, L + '+=' + j * .35).to(r.s, { opacity: 1 }, '>')); },
      (tl, L) => tl.to(hl, { opacity: 1 }, L).to([G[0].g, G[1].g], { opacity: .35 }, L).to(race, { opacity: 1 }, L + '+=.2').to(bars, { scaleX: 1, duration: 1, stagger: .1 }, '<').to(dl, { opacity: 1 }),
    ],
  };
};

// ---------- 29 · Becker: escanear la etiqueta real y suplantarla ----------
B.scan = (S, svg) => {
  const INK = 'var(--ink)', HOT = 'var(--hot)', OK = 'var(--ok)', BOX = 'var(--box)', ST = 'var(--box-stroke)';
  const g = (p = svg) => el('g', {}, p);
  // producto (caja) + etiqueta dibujada
  const prod = g();
  el('path', { d: 'M150,430 L270,390 L430,420 L430,620 L310,660 L150,630 Z', fill: BOX, stroke: ST, 'stroke-width': 3 }, prod);
  el('path', { d: 'M150,430 L310,460 L430,420 M310,460 L310,660', fill: 'none', stroke: ST, 'stroke-width': 3 }, prod);
  tx(prod, 290, 705, 'Producto', { 'text-anchor': 'middle', fill: INK, 'font-size': 28, style: SANS });
  const mkTag = (fill, stroke, lab, labc) => {
    const o = el('g', { transform: 'translate(330,520) rotate(-10)' }, svg), t = el('g', {}, o);
    el('rect', { x: -10, y: -40, width: 120, height: 80, rx: 12, fill, stroke, 'stroke-width': 3 }, t);
    el('circle', { cx: 8, cy: 0, r: 8, fill: BOX, stroke, 'stroke-width': 2 }, t);
    el('rect', { x: 46, y: -18, width: 38, height: 36, rx: 4, fill: INK }, t);
    for (let k = 0; k < 4; k++) el('line', { x1: 50 + k * 9, y1: -18, x2: 50 + k * 9, y2: -26, stroke: INK, 'stroke-width': 3 }, t);
    tx(t, 50, 72, lab, { 'text-anchor': 'middle', fill: labc, 'font-size': 22 });
    return t;
  };
  const tagReal = mkTag('#f3d27c', '#b98a2e', 'chip 4-XOR', INK);
  const tagFake = mkTag(BOX, HOT, 'FALSA', HOT);
  // lector de mano
  const rd = g();
  el('rect', { x: 690, y: 420, width: 190, height: 110, rx: 22, fill: INK }, rd);
  el('rect', { x: 715, y: 440, width: 140, height: 60, rx: 8, fill: '#3b3a36' }, rd);
  el('rect', { x: 750, y: 515, width: 70, height: 130, rx: 16, fill: INK }, rd);
  tx(rd, 785, 400, 'Lector', { 'text-anchor': 'middle', fill: INK, 'font-size': 28, style: SANS });
  const waves = [0, 1, 2].map((k) => el('path', { d: `M${672 - k * 26},430 Q${640 - k * 30},475 ${672 - k * 26},520`, fill: 'none', stroke: OK, 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0 }, svg));
  // servidor
  const sv = g();
  el('rect', { x: 1480, y: 400, width: 280, height: 220, rx: 10, fill: BOX, stroke: ST, 'stroke-width': 3 }, sv);
  for (let k = 0; k < 3; k++) { el('rect', { x: 1505, y: 425 + k * 62, width: 230, height: 44, rx: 6, fill: 'none', stroke: ST, 'stroke-width': 2 }, sv); el('circle', { cx: 1710, cy: 447 + k * 62, r: 7, fill: OK }, sv); }
  tx(sv, 1620, 380, 'Servidor', { 'text-anchor': 'middle', fill: INK, 'font-size': 28, style: SANS });
  const wire = el('path', { d: 'M880,470 L1480,470', stroke: ST, 'stroke-width': 3, 'stroke-dasharray': '10 8', fill: 'none' }, svg);
  // mensajes
  const msg = (s, c) => { const t = el('g', {}, svg); el('rect', { x: -70, y: -22, width: 140, height: 44, rx: 22, fill: c }, t); tx(t, 0, 8, s, { 'text-anchor': 'middle', fill: '#fff', 'font-size': 22 }); gsap.set(t, { opacity: 0 }); return t; };
  const pathRT = el('path', { d: 'M650,470 L470,500', fill: 'none' }, svg), pathTR = el('path', { d: 'M470,540 L650,510', fill: 'none' }, svg), pathRS = el('path', { d: 'M900,470 L1460,470', fill: 'none' }, svg);
  const statOk = tx(svg, 1620, 670, '✔ auténtica', { 'text-anchor': 'middle', fill: OK, 'font-size': 34, 'font-weight': 700, style: SANS });
  const statFake = tx(svg, 1620, 670, '✔ aceptada', { 'text-anchor': 'middle', fill: OK, 'font-size': 34, 'font-weight': 700, style: SANS });
  const scan = (tl, L, reto, resp, stat) => {
    const m1 = msg(reto, HOT), m2 = msg(resp, 'var(--cold)'), m3 = msg('comprobar', '#6b675e');
    tl.to(waves, { opacity: 1, duration: .25, stagger: .1, yoyo: true, repeat: 1 }, L)
      .to(m1, { opacity: 1, duration: .1 }, L + '+=.2')
      .to(m1, { motionPath: { path: pathRT, align: pathRT, alignOrigin: [.5, .5] }, duration: .6, ease: 'power1.inOut' }, L + '+=.2')
      .to(m1, { opacity: 0, duration: .15 })
      .to(m2, { opacity: 1, duration: .1 })
      .to(m2, { motionPath: { path: pathTR, align: pathTR, alignOrigin: [.5, .5] }, duration: .6, ease: 'power1.inOut' }, '<')
      .to(m2, { opacity: 0, duration: .15 })
      .to(m3, { opacity: 1, duration: .1 })
      .to(m3, { motionPath: { path: pathRS, align: pathRS, alignOrigin: [.5, .5] }, duration: .8, ease: 'power1.inOut' }, '<')
      .to(m3, { opacity: 0, duration: .15 })
      .to(stat, { opacity: 1, scale: 1, duration: .4, ease: 'back.out(2)' });
  };
  // atacante: portátil + lista + entrenamiento
  const at = g();
  el('rect', { x: 150, y: 760, width: 200, height: 120, rx: 8, fill: BOX, stroke: HOT, 'stroke-width': 4 }, at);
  el('path', { d: 'M120,890 L380,890 L360,905 L140,905 Z', fill: HOT }, at);
  tx(at, 250, 830, 'atacante', { 'text-anchor': 'middle', fill: HOT, 'font-size': 26, style: SANS });
  const spy = el('path', { d: 'M560,560 C520,660 400,700 300,750', fill: 'none', stroke: HOT, 'stroke-width': 4, 'stroke-dasharray': '10 8' }, svg);
  const lt = tx(svg, 420, 770, 'apunta lo que escucha:', { fill: INK, 'font-size': 24, style: SANS });
  const rows = ['0110…1001 → 1', '1011…0010 → 0', '1100…0111 → 1'].map((s, i) => tx(svg, 420, 808 + i * 32, s, { fill: INK, 'font-size': 24 }));
  const cnt = tx(svg, 420, 920, '0', { fill: HOT, 'font-size': 34, 'font-weight': 700 });
  const cntl = tx(svg, 540, 920, 'pares', { fill: INK, 'font-size': 26, style: SANS });
  const pl = tx(svg, 760, 790, 'aprende el modelo del chip', { fill: INK, 'font-size': 24, style: SANS });
  el('rect', { x: 760, y: 810, width: 320, height: 30, rx: 6, fill: 'var(--line)' }, svg).classList.add('pbg');
  const pbg = svg.querySelector('.pbg');
  const pf = el('rect', { x: 760, y: 810, width: 0, height: 30, rx: 6, fill: HOT }, svg);
  const pdone = tx(svg, 760, 880, 'modelo listo ✔', { fill: HOT, 'font-size': 28, 'font-weight': 700, style: SANS });
  gsap.set([prod, tagReal, rd, sv, wire, statOk, statFake, tagFake, at, lt, ...rows, cnt, cntl, pl, pbg, pf, pdone], { opacity: 0 });
  gsap.set([statOk, statFake], { scale: .6, transformOrigin: '50% 50%' });
  gsap.set(tagFake, { y: -120 });
  drawable(spy);
  gsap.set(S.querySelector('.bars'), { opacity: 0, y: 20 });
  return {
    steps: [
      (tl, L) => { tl.to([prod, tagReal, rd, sv, wire], { opacity: 1, duration: .5, stagger: .1 }, L); scan(tl, L + '+=.6', 'reto', 'resp.', statOk); },
      (tl, L) => tl.to(statOk, { opacity: 0, duration: .3 }, L).to(at, { opacity: 1 }, L).to(spy, { strokeDashoffset: 0, opacity: 1, duration: .8 }, L)
        .to(lt, { opacity: 1 }, L + '+=.4').to(rows, { opacity: 1, stagger: .25 }, L + '+=.6').to([cnt, cntl], { opacity: 1 }, L + '+=.6')
        && count(tl, cnt, 1024, { dur: 1.6, pos: L + '+=.7' }),
      (tl, L) => tl.to([pl, pbg, pf], { opacity: 1 }, L).to(pf, { attr: { width: 320 }, duration: 1.6, ease: 'power1.inOut' }, L + '+=.2').to(pdone, { opacity: 1 }),
      (tl, L) => { tl.to(tagReal, { opacity: 0, y: -80, duration: .5 }, L).to(tagFake, { opacity: 1, y: 0, duration: .6, ease: 'back.out(1.6)' }, L + '+=.4'); scan(tl, L + '+=.9', 'reto nuevo', 'resp.', statFake); tl.to(S.querySelector('.bars'), { opacity: 1, y: 0, duration: .5 }); },
    ],
  };
};

// ---------- 28 · el inventor esconde respuestas / Becker usa el ruido (escena) ----------
B.defense = (S, svg) => {
  const INK = 'var(--ink)', HOT = 'var(--hot)', OK = 'var(--ok)', BOX = 'var(--box)', ST = 'var(--box-stroke)', COLD = 'var(--cold)';
  const g = () => el('g', {}, svg);
  const head = (s) => tx(svg, 96, 330, s, { fill: INK, 'font-size': 30, 'font-weight': 700, style: SANS });
  const h1 = head('2014 · El inventor (Yu, con Devadas) [15]: esconder las respuestas');
  const h2 = head('2015 · Tobisch y Becker [16]: ¿y si el espía escucha muchos más?');
  // escena (mismo dibujo que la 29)
  const prod = g();
  el('path', { d: 'M150,470 L270,430 L430,460 L430,660 L310,700 L150,670 Z', fill: BOX, stroke: ST, 'stroke-width': 3 }, prod);
  el('path', { d: 'M150,470 L310,500 L430,460 M310,500 L310,700', fill: 'none', stroke: ST, 'stroke-width': 3 }, prod);
  const o = el('g', { transform: 'translate(330,560) rotate(-10)' }, svg), tag = el('g', {}, o);
  el('rect', { x: -10, y: -40, width: 120, height: 80, rx: 12, fill: '#f3d27c', stroke: '#b98a2e', 'stroke-width': 3 }, tag);
  el('circle', { cx: 8, cy: 0, r: 8, fill: BOX, stroke: '#b98a2e', 'stroke-width': 2 }, tag);
  el('rect', { x: 46, y: -18, width: 38, height: 36, rx: 4, fill: INK }, tag);
  tx(tag, 50, 72, 'chip 4-XOR', { 'text-anchor': 'middle', fill: INK, 'font-size': 22 });
  const rd = g();
  el('rect', { x: 690, y: 460, width: 190, height: 110, rx: 22, fill: INK }, rd);
  el('rect', { x: 715, y: 480, width: 140, height: 60, rx: 8, fill: '#3b3a36' }, rd);
  el('rect', { x: 750, y: 555, width: 70, height: 130, rx: 16, fill: INK }, rd);
  tx(rd, 785, 725, 'Lector', { 'text-anchor': 'middle', fill: INK, 'font-size': 28, style: SANS });
  const sv = g();
  el('rect', { x: 1480, y: 440, width: 280, height: 180, rx: 10, fill: BOX, stroke: ST, 'stroke-width': 3 }, sv);
  tx(sv, 1620, 420, 'Servidor', { 'text-anchor': 'middle', fill: INK, 'font-size': 28, style: SANS });
  tx(sv, 1620, 485, 'tiene el modelo del chip', { 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 22, style: SANS });
  const wire = el('path', { d: 'M880,510 L1480,510', stroke: ST, 'stroke-width': 3, 'stroke-dasharray': '10 8', fill: 'none' }, svg);
  const at = g();
  el('rect', { x: 150, y: 790, width: 200, height: 110, rx: 8, fill: BOX, stroke: HOT, 'stroke-width': 4 }, at);
  el('path', { d: 'M120,910 L380,910 L360,925 L140,925 Z', fill: HOT }, at);
  tx(at, 250, 855, 'atacante', { 'text-anchor': 'middle', fill: HOT, 'font-size': 26, style: SANS });
  const spy = el('path', { d: 'M560,600 C520,700 400,740 300,780', fill: 'none', stroke: HOT, 'stroke-width': 4, 'stroke-dasharray': '10 8' }, svg);
  // piezas
  const bx = (p, x, y, s, fill = 'var(--line)', fg = INK, w = 46) => { const b = el('g', {}, p); el('rect', { x, y, width: w, height: 46, rx: 8, fill }, b); tx(b, x + w / 2, y + 32, s, { 'text-anchor': 'middle', fill: fg, 'font-size': 26, 'font-weight': 700 }); return b; };
  const pill = (s, c) => { const t = el('g', {}, svg); el('rect', { x: -40, y: -22, width: 80, height: 44, rx: 22, fill: c }, t); tx(t, 0, 8, s, { 'text-anchor': 'middle', fill: '#fff', 'font-size': 22 }); gsap.set(t, { opacity: 0 }); return t; };
  const pRT = el('path', { d: 'M650,510 L470,540', fill: 'none' }, svg), pTR = el('path', { d: 'M470,580 L650,550', fill: 'none' }, svg), pRS = el('path', { d: 'M900,510 L1460,510', fill: 'none' }, svg);
  const fly = (tl, node, path, pos, d = .6) => tl.to(node, { opacity: 1, duration: .1 }, pos).to(node, { motionPath: { path, align: path, alignOrigin: [.5, .5] }, duration: d, ease: 'power1.inOut' }, pos).to(node, { opacity: 0, duration: .15 });
  // paso 0: 4 retos -> 4 respuestas -> sortea una
  const retos = ['R1', 'R2', 'R3', 'R4'].map((s) => pill(s, HOT));
  const calc = g(); tx(calc, 470, 400, 'calcula las 4:', { fill: INK, 'font-size': 24, style: SANS });
  const ans = ['1', '0', '1', '1'].map((s, i) => bx(calc, 640 + i * 56, 368, s));
  const pick = bx(svg, 640 + 2 * 56, 368, '1', INK, '#fff'); const pickl = tx(svg, 870, 400, '← sortea una', { fill: INK, 'font-size': 24, style: SANS });
  const resp = pill('1', COLD), resp2 = pill('1', COLD);
  const srvA = g(); tx(srvA, 1500, 560, 'sabe las 4:', { fill: INK, 'font-size': 22, style: SANS });
  ['1', '0', '1', '1'].forEach((s, i) => bx(srvA, 1620 + i * 34, 534, s, 'var(--line)', INK, 30));
  const ok = tx(svg, 1620, 670, '✔ cuadra', { 'text-anchor': 'middle', fill: OK, 'font-size': 34, 'font-weight': 700, style: SANS });
  const spyL = g(); tx(spyL, 420, 800, 'oye un 1… ¿de qué reto?', { fill: INK, 'font-size': 24, style: SANS });
  ['R1 → 1', 'R2 → 1 ✗', 'R3 → 1', 'R4 → 1'].forEach((s, i) => tx(spyL, 420 + (i % 2) * 190, 845 + Math.floor(i / 2) * 36, s, { fill: s.includes('✗') ? HOT : INK, 'font-size': 26 }));
  const spyX = tx(svg, 420, 940, 'apunta errores → aprende mal', { fill: HOT, 'font-size': 28, 'font-weight': 700, style: SANS });
  // 2015: el espía escucha muchos más y aprende igual
  const bars = g(), bar = (y, lab, c) => { tx(bars, 420, y + 22, lab, { fill: INK, 'font-size': 26, style: SANS }); el('rect', { x: 700, y, width: 360, height: 28, rx: 6, fill: 'var(--line)' }, bars); return el('rect', { x: 700, y, width: 0, height: 28, rx: 6, fill: c }, bars); };
  const b1 = bar(790, 'ejemplos que oye:', HOT), b2 = bar(850, 'su modelo:', INK);
  const good = tx(svg, 1080, 872, '✔ aprende igual', { fill: OK, 'font-size': 28, 'font-weight': 700, style: SANS });
  const why = tx(svg, 420, 940, 'como con el ruido: con más ejemplos, los buenos pesan más', { fill: 'var(--muted)', 'font-size': 26, style: SANS });
  const res = g(); tx(res, 1300, 780, 'El parche no lo impide:', { fill: INK, 'font-size': 34, 'font-weight': 700, style: SANS }); tx(res, 1300, 830, 'solo lo encarece', { fill: HOT, 'font-size': 34, 'font-weight': 700, style: SANS });
  const all0 = [h1, prod, o, rd, sv, wire, at, calc, pick, pickl, srvA, ok, spyL, spyX, h2, bars, good, why, res];
  gsap.set(all0, { opacity: 0 }); gsap.set(ans, { opacity: 0 });
  drawable(spy);
  return {
    steps: [
      (tl, L) => tl.to([h1, prod, o, rd, sv, wire, at], { opacity: 1, duration: .4, stagger: .06 }, L).to(spy, { strokeDashoffset: 0, opacity: 1, duration: .6 }, L + '+=.3'),
      (tl, L) => {
        retos.forEach((r, i) => fly(tl, r, pRT, L + '+=' + (i * .25), .5));
        tl.to(calc, { opacity: 1, duration: .2 }, L + '+=1.2').to(ans, { opacity: 1, stagger: .12, duration: .2 }, L + '+=1.2');
      },
      (tl, L) => {
        tl.to([pick, pickl], { opacity: 1, duration: .3 }, L);
        fly(tl, resp, pTR, L + '+=.4', .5); fly(tl, resp2, pRS, L + '+=1.0', .7);
        tl.to(srvA, { opacity: 1, duration: .3 }, L + '+=1.7').to(ok, { opacity: 1, duration: .3 }, L + '+=2.0');
      },
      (tl, L) => tl.to(spyL, { opacity: 1, duration: .3 }, L).to(spyX, { opacity: 1, duration: .3 }, L + '+=.6'),
      // clic: 2015, el espía escucha muchos más
      (tl, L) => tl.to([h1, calc, pick, pickl, srvA, ok, spyL, spyX], { opacity: 0, duration: .3 }, L).to(h2, { opacity: 1, duration: .3 }, L + '+=.2')
        .to(bars, { opacity: 1, duration: .2 }, L + '+=.4').to(b1, { attr: { width: 360 }, duration: 1.6, ease: 'none' }, L + '+=.5')
        .to(b2, { attr: { width: 360 }, duration: 1.6, ease: 'power1.in' }, L + '+=.8').to(good, { opacity: 1, duration: .3 }, L + '+=2.5'),
      (tl, L) => tl.to(why, { opacity: 1, duration: .3 }, L),
      (tl, L) => tl.to(res, { opacity: 1, duration: .4 }, L),
    ],
  };
};

// ---------- 29 · ¿Hay alguna PUF que aguante? (escena por clics) ----------
B.aguante = (S, svg) => {
  const INK = 'var(--ink)', HOT = 'var(--hot)', OK = 'var(--ok)', BOX = 'var(--box)', ST = 'var(--box-stroke)';
  const g = (p = svg) => el('g', {}, p);
  const T = (p, x, y, s, o = {}) => tx(p, x, y, s, { fill: INK, 'font-size': 28, style: SANS, ...o });
  // un chip: cuadrado oscuro con patas y una rejilla de bits
  const chip = (p, x, y, bits, cell = 50) => {
    const n = 4, pad = 22, w = n * cell + (n - 1) * 6 + 2 * pad, c = g(p);
    for (let k = 0; k < 5; k++) { const d = pad + 8 + k * (w - 2 * pad - 16) / 4;
      el('rect', { x: x + d - 5, y: y - 14, width: 10, height: 14, fill: ST }, c); el('rect', { x: x + d - 5, y: y + w, width: 10, height: 14, fill: ST }, c);
      el('rect', { x: x - 14, y: y + d - 5, width: 14, height: 10, fill: ST }, c); el('rect', { x: x + w, y: y + d - 5, width: 14, height: 10, fill: ST }, c); }
    el('rect', { x, y, width: w, height: w, rx: 10, fill: INK }, c);
    const cells = bits.map((b, i) => { const cx = x + pad + (i % n) * (cell + 6), cy = y + pad + Math.floor(i / n) * (cell + 6), q = g(c);
      const r = el('rect', { x: cx, y: cy, width: cell, height: cell, rx: 6, fill: '#3b3a36' }, q);
      const t = tx(q, cx + cell / 2, cy + cell * .68, String(b), { 'text-anchor': 'middle', fill: '#fff', 'font-size': cell * .5, 'font-weight': 700 }); return { r, t }; });
    return { c, cells, w };
  };
  const setBit = (tl, cl, b, pos) => tl.to(cl.r, { attr: { fill: 'var(--ok)' }, duration: .15 }, pos).call(() => { cl.t.textContent = String(b); }, null, pos);
  // 0 · SRAM: la huella se usa dentro del chip
  const sram = g();
  T(sram, 96, 330, 'SRAM PUF: su huella se usa dentro del chip, como clave', { 'font-size': 30, 'font-weight': 700 });
  const sc = chip(sram, 560, 440, [1, 0, 0, 1, 0, 1, 1, 0, 1, 1, 0, 0, 0, 1, 0, 1]);
  T(sram, 560 + sc.w / 2, 770, 'chip con SRAM PUF', { 'text-anchor': 'middle' });
  el('path', { d: `M${560 + sc.w + 10},${440 + sc.w / 2} L940,${440 + sc.w / 2}`, stroke: ST, 'stroke-width': 4, fill: 'none' }, sram);
  const key = g(sram); el('rect', { x: 940, y: 440 + sc.w / 2 - 34, width: 150, height: 68, rx: 12, fill: BOX, stroke: OK, 'stroke-width': 4 }, key);
  T(key, 1015, 440 + sc.w / 2 + 10, 'clave', { 'text-anchor': 'middle', fill: OK, 'font-weight': 700 });
  // 1 · el espía no oye nada
  const spyG = g();
  el('rect', { x: 1460, y: 500, width: 200, height: 110, rx: 8, fill: BOX, stroke: HOT, 'stroke-width': 4 }, spyG);
  el('path', { d: 'M1430,620 L1690,620 L1670,635 L1450,635 Z', fill: HOT }, spyG);
  T(spyG, 1560, 565, 'espía', { 'text-anchor': 'middle', fill: HOT, 'font-size': 26 });
  const spy = el('path', { d: 'M1450,560 L1130,560', fill: 'none', stroke: HOT, 'stroke-width': 4, 'stroke-dasharray': '10 8' }, spyG);
  T(spyG, 1290, 520, '✗', { 'text-anchor': 'middle', fill: HOT, 'font-size': 48, 'font-weight': 700 });
  T(spyG, 1100, 700, 'no sale nada que escuchar → este ataque no sirve', { fill: OK, 'font-weight': 700 });
  // 2 · los cirujanos: abren el chip y copian la SRAM con un haz de iones
  const cir = g(), A = [1, 0, 0, 1, 0, 1, 1, 0, 1, 1, 0, 0, 0, 1, 0, 1], Bc = [0, 0, 1, 1, 1, 1, 0, 0, 1, 0, 0, 1, 0, 1, 1, 1];
  T(cir, 96, 330, '2013 · TU Berlín [17]: abren el chip', { 'font-size': 30, 'font-weight': 700 });
  const ca = chip(cir, 140, 440, A, 44), cb = chip(cir, 540, 440, Bc, 44);
  T(cir, 140 + ca.w / 2, 730, 'original', { 'text-anchor': 'middle' }); T(cir, 540 + cb.w / 2, 730, 'copia', { 'text-anchor': 'middle' });
  const beam = el('path', { d: 'M660,370 L660,440', stroke: HOT, 'stroke-width': 6, fill: 'none' }, cir);
  const beamL = T(cir, 680, 385, 'haz de iones', { fill: HOT, 'font-size': 24 });
  const cirOk = T(cir, 140, 800, '= mismo patrón → clon', { fill: OK, 'font-weight': 700, 'font-size': 32 });
  // 4 · los cocineros: calientan la FPGA sin abrirla
  const coc = g(), RA = [1, 0, 1, 1, 0, 1], RB = [0, 0, 1, 0, 1, 1];
  T(coc, 1000, 330, '2022 · BYU [18]: sin abrirla, calentándola', { 'font-size': 30, 'font-weight': 700 });
  const fpga = (x, lab, bits) => { const f = g(coc); el('rect', { x, y: 450, width: 360, height: 150, rx: 12, fill: BOX, stroke: ST, 'stroke-width': 3 }, f);
    T(f, x + 180, 430, lab, { 'text-anchor': 'middle' });
    return bits.map((b, i) => { const q = g(f), cx = x + 24 + i * 54; const r = el('rect', { x: cx, y: 500, width: 46, height: 50, rx: 6, fill: 'var(--line)' }, q);
      const t = tx(q, cx + 23, 535, String(b), { 'text-anchor': 'middle', fill: INK, 'font-size': 26, 'font-weight': 700 }); return { r, t }; }); };
  const fa = fpga(1000, 'FPGA A', RA), fb = fpga(1440, 'FPGA B', RB);
  const heat = g(coc); [0, 1, 2, 3].forEach((i) => el('path', { d: `M${1500 + i * 80},700 q-15,-20 0,-40 q15,-20 0,-40`, stroke: HOT, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, heat));
  const heatL = T(coc, 1620, 740, 'diseño que la calienta', { 'text-anchor': 'middle', fill: HOT, 'font-size': 24 });
  const days = T(coc, 1000, 700, '2 días →', { 'font-size': 32, 'font-weight': 700 });
  const cocOk = T(coc, 1000, 800, '= mismas respuestas → clon', { fill: OK, 'font-weight': 700, 'font-size': 32 });
  gsap.set([sram, spyG, cir, coc], { opacity: 0 }); gsap.set([key, beam, beamL, cirOk, heat, heatL, days, cocOk], { opacity: 0 });
  return {
    steps: [
      (tl, L) => { tl.to(sram, { opacity: 1, duration: .4 }, L); sc.cells.forEach((cl, i) => tl.from(cl.t, { opacity: 0, duration: .1 }, L + '+=' + (.3 + i * .05))); tl.to(key, { opacity: 1, duration: .4 }, L + '+=1.3'); },
      (tl, L) => tl.to(spyG, { opacity: 1, duration: .4 }, L),
      (tl, L) => {
        tl.to([sram, spyG], { opacity: 0, duration: .3 }, L).to(cir, { opacity: 1, duration: .4 }, L + '+=.3').to([beam, beamL], { opacity: 1, duration: .2 }, L + '+=.8');
        let k = 0; A.forEach((b, i) => { if (b !== Bc[i]) setBit(tl, cb.cells[i], b, L + '+=' + (1.1 + (k++) * .3)); });
        tl.to(cirOk, { opacity: 1, duration: .3 }, L + '+=' + (1.3 + k * .3));
      },
      null,
      (tl, L) => {
        tl.to(coc, { opacity: 1, duration: .4 }, L).to([heat, heatL], { opacity: 1, duration: .3 }, L + '+=.4')
          .to(heat.children, { y: -10, yoyo: true, repeat: 5, duration: .25, stagger: .08 }, L + '+=.6').to(days, { opacity: 1, duration: .3 }, L + '+=.8');
        let k = 0; RA.forEach((b, i) => { if (b !== RB[i]) setBit(tl, fb[i], b, L + '+=' + (1.2 + (k++) * .45)); });
        tl.to(cocOk, { opacity: 1, duration: .3 }, L + '+=' + (1.4 + k * .45));
      },
    ],
  };
};

// ---------- 30 · ¿Alguien las usa hoy? ----------
B.usan = (S, svg) => {
  const INK = 'var(--ink)', HOT = 'var(--hot)', OK = 'var(--ok)', BOX = 'var(--box)';
  const g = () => el('g', {}, svg);
  const T = (p, x, y, s, o = {}) => tx(p, x, y, s, { fill: INK, 'font-size': 28, style: SANS, ...o });
  // 0 · muchos chips
  const many = g(), minis = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) minis.push(el('rect', { x: 96 + c * 84, y: 330 + r * 84, width: 64, height: 64, rx: 8, fill: INK }, many));
  const num = g(); T(num, 640, 450, '+1.500 M', { fill: OK, 'font-size': 120, 'font-weight': 800 });
  T(num, 640, 510, 'dispositivos con SRAM PUF', { 'font-size': 34, 'font-weight': 700 });
  T(num, 640, 555, 'según Synopsys, que la vende [19]', { fill: 'var(--muted)', 'font-size': 24 });
  // 1 · ¿y la Arbiter?
  const arb = g(); T(arb, 1380, 330, '¿Y la Arbiter?', { 'font-size': 30, 'font-weight': 700 });
  const o = el('g', { transform: 'translate(1440,450) rotate(-10) scale(1.4)' }, arb);
  el('rect', { x: -10, y: -40, width: 120, height: 80, rx: 12, fill: '#f3d27c', stroke: '#b98a2e', 'stroke-width': 3 }, o);
  el('circle', { cx: 8, cy: 0, r: 8, fill: BOX, stroke: '#b98a2e', 'stroke-width': 2 }, o);
  el('rect', { x: 46, y: -18, width: 38, height: 36, rx: 4, fill: INK }, o);
  T(arb, 1380, 600, 'etiqueta antifalsificación', { 'font-size': 26 });
  const cl = T(arb, 1380, 645, 'clonada en 2015 [3]', { fill: HOT, 'font-size': 30, 'font-weight': 700 });
  // 2 · por qué gana la SRAM
  const end = g();
  el('rect', { x: 96, y: 770, width: 110, height: 110, rx: 12, fill: INK }, end);
  el('rect', { x: 112, y: 808, width: 78, height: 34, rx: 6, fill: BOX, stroke: OK, 'stroke-width': 3 }, end);
  T(end, 151, 832, 'clave', { 'text-anchor': 'middle', fill: OK, 'font-size': 18, 'font-weight': 700 });
  T(end, 250, 845, '', { 'font-size': 48, 'font-weight': 700 }).innerHTML = 'En la SRAM, el secreto se queda <tspan fill="var(--ok)">dentro del chip</tspan>';
  gsap.set([num, arb, end], { opacity: 0 }); gsap.set(minis, { opacity: 0, scale: .6, transformOrigin: '50% 50%' });
  return {
    steps: [
      (tl, L) => tl.to(minis, { opacity: 1, scale: 1, duration: .25, stagger: .03 }, L).to(num, { opacity: 1, duration: .4 }, L + '+=.5'),
      (tl, L) => tl.to(arb, { opacity: 1, duration: .4 }, L).from(cl, { scale: 1.4, opacity: 0, duration: .3, transformOrigin: '0% 50%' }, L + '+=.5'),
      (tl, L) => tl.to(end, { opacity: 1, duration: .4 }, L),
    ],
  };
};

// ---------- 31 · Recapitulemos: la historia en una línea ----------
B.recap = (S, svg) => {
  const INK = 'var(--ink)', HOT = 'var(--hot)', OK = 'var(--ok)', BOX = 'var(--box)';
  const T = (p, x, y, s, o = {}) => tx(p, x, y, s, { fill: INK, 'font-size': 26, style: SANS, 'text-anchor': 'middle', ...o });
  const Y = 360, line = el('path', { d: `M150,${Y} L1770,${Y}`, stroke: 'var(--box-stroke)', 'stroke-width': 4, fill: 'none' }, svg);
  const H = [['2004', 'el inventor', 'crea la Arbiter', OK], ['2013', 'el rompedor', 'la aprende', HOT, 'desde fuera'], ['2013', 'los cirujanos', 'clonan una SRAM', HOT, 'abriendo el chip'],
    ['2014', 'el inventor', 'esconde', OK, 'las respuestas'], ['2015', 'los insistentes', 'el parche solo', HOT, 'lo encarece'], ['2022', 'los cocineros', 'clonan una PUF', HOT, 'calentándola']];
  const stops = H.map(([y, n, d, c, d2], i) => {
    const x = 210 + i * 300, s = el('g', {}, svg);
    el('circle', { cx: x, cy: Y, r: 16, fill: c }, s);
    T(s, x, Y - 40, y, { 'font-size': 24, fill: 'var(--muted)', style: '' });
    T(s, x, Y + 55, n, { 'font-size': 30, 'font-weight': 700, fill: c });
    T(s, x, Y + 95, d); if (d2) T(s, x, Y + 128, d2);
    return s;
  });
  const leg = tx(svg, 150, 275, '', { 'font-size': 24, style: SANS, fill: 'var(--muted)' });
  leg.innerHTML = '<tspan fill="var(--ok)">●</tspan> defensa<tspan dx="28" fill="var(--hot)">●</tspan> ataque';
  const L2 = (p, x, y, s, o = {}) => T(p, x, y, s, { 'text-anchor': 'start', ...o });
  // izquierda: las que contestan
  const left = el('g', {}, svg), o = el('g', { transform: 'translate(110,640) rotate(-10)' }, left);
  el('rect', { x: -10, y: -40, width: 120, height: 80, rx: 12, fill: '#f3d27c', stroke: '#b98a2e', 'stroke-width': 3 }, o);
  el('circle', { cx: 8, cy: 0, r: 8, fill: BOX, stroke: '#b98a2e', 'stroke-width': 2 }, o);
  el('rect', { x: 46, y: -18, width: 38, height: 36, rx: 4, fill: INK }, o);
  [-28, 0, 28].forEach((d) => el('path', { d: `M245,${630 + d} l40,${d / 2} m-12,-10 l12,10 l-14,6`, stroke: HOT, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, left));
  L2(left, 320, 620, 'Las que contestan (Arbiter)', { 'font-size': 34, 'font-weight': 700, fill: HOT });
  L2(left, 320, 665, 'quien escucha, las aprende y las clona', { 'font-size': 28 });
  // derecha: las que guardan la llave dentro
  const right = el('g', {}, svg);
  el('rect', { x: 1000, y: 575, width: 110, height: 110, rx: 12, fill: INK }, right);
  el('rect', { x: 1016, y: 613, width: 78, height: 34, rx: 6, fill: BOX, stroke: OK, 'stroke-width': 3 }, right);
  T(right, 1055, 637, 'clave', { fill: OK, 'font-size': 18, 'font-weight': 700 });
  L2(right, 1150, 620, 'Las que guardan la llave dentro (SRAM)', { 'font-size': 34, 'font-weight': 700, fill: OK });
  L2(right, 1150, 665, 'solo se copian tocando el chip', { 'font-size': 28 });
  L2(right, 1150, 705, 'la que más se usa hoy', { 'font-size': 28, 'font-weight': 700, fill: OK });
  const fin = L2(svg, 96, 860, '', { 'font-size': 46, 'font-weight': 700 });
  fin.innerHTML = 'Ninguna es imposible de copiar: <tspan fill="var(--hot)">solo cambia lo que cuesta</tspan>';
  drawable(line); gsap.set(stops, { opacity: 0, y: 20 }); gsap.set([leg, left, right, fin], { opacity: 0 });
  return { steps: [
    (tl, L) => tl.to(line, { strokeDashoffset: 0, opacity: 1, duration: .8 }, L).to(stops, { opacity: 1, y: 0, duration: .35, stagger: .25 }, L + '+=.3').to(leg, { opacity: 1 }, L + '+=1.8'),
    (tl, L) => tl.to(left, { opacity: 1, duration: .4 }, L),
    (tl, L) => tl.to(right, { opacity: 1, duration: .4 }, L),
    (tl, L) => tl.to(fin, { opacity: 1, duration: .4 }, L),
  ] };
};
