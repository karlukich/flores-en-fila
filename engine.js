// Motor de Jardín Encajado: reglas, bot y generador, sin DOM (se prueba con node test.js).
// Tablero b[81]: 0 tierra libre, 1..7 flor plantada (color), WEED mala hierba, STONE piedra (dos cosechas), POND charca (fija).
// Una fila, una columna o un cuadro 3×3 lleno se cosecha. Un nivel = secuencia de semilleros con semilla + una meta.
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a;
  t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

const N = 9, WEED = 20, STONE = 21, POND = 30;
const LINES = [];
for (let k = 0; k < N; k++) {
  LINES.push(Array.from({ length: N }, (_, c) => k * N + c));
  LINES.push(Array.from({ length: N }, (_, r) => r * N + k));
  const R = Math.floor(k / 3) * 3, C = k % 3 * 3; LINES.push(Array.from({ length: N }, (_, j) => (R + Math.floor(j / 3)) * N + C + j % 3));
}
const LINES_OF = Array.from({ length: 81 }, (_, i) => LINES.map((L, k) => L.includes(i) ? k : -1).filter(k => k >= 0));

// piezas: celdas [fila, columna] normalizadas
function norm(cells) { const r0 = Math.min(...cells.map(p => p[0])), c0 = Math.min(...cells.map(p => p[1]));
  return cells.map(([r, c]) => [r - r0, c - c0]).sort((a, b) => a[0] - b[0] || a[1] - b[1]) }
const shape = s => norm(s.split('/').flatMap((row, r) => [...row].flatMap((ch, c) => ch === 'x' ? [[r, c]] : [])));
const rotate = cells => norm(cells.map(([r, c]) => [c, -r]));
const size = cells => [1 + Math.max(...cells.map(p => p[0])), 1 + Math.max(...cells.map(p => p[1]))];
const BASIC = ['x', 'xx', 'xxx', 'xx/x.', 'xx/xx', 'xxxx', 'xxx/x..', 'xxx/..x', 'xxx/.x.', 'xx./.xx', '.xx/xx.'].map(shape);
const BIG = ['xxxxx', 'xxx/xxx/xxx', 'xxx/x../x..', '.x./xxx/.x.', 'x.x/xxx', 'xxx/xxx', 'x./.x'].map(shape); // la última: dos flores sueltas en diagonal
function piece(r, big) {
  let cells = big && r() < big ? BIG[Math.floor(r() * BIG.length)] : BASIC[Math.floor(r() * BASIC.length)];
  for (let k = Math.floor(r() * 4); k > 0; k--) cells = rotate(cells);
  return { cells, color: 1 + Math.floor(r() * 7) };
}

const fits = (b, cells, r, c) => cells.every(([dr, dc]) => r + dr >= 0 && r + dr < N && c + dc >= 0 && c + dc < N && !b[(r + dr) * N + c + dc]);
function fitsAny(b, cells) { const [h, w] = size(cells);
  for (let r = 0; r + h <= N; r++) for (let c = 0; c + w <= N; c++) if (fits(b, cells, r, c)) return true; return false }
// una celda se puede ocupar sin dejar ninguna línea llena (para piedras, hierbas y charcas iniciales o que brotan)
const safe = (b, i) => LINES_OF[i].every(k => LINES[k].some(j => j !== i && !b[j]));
const targetsLeft = st => st.b.reduce((a, v) => a + (v === WEED ? 1 : v === STONE ? 2 : 0), 0);
function rand(st) { st.rs = (st.rs + 0x6D2B79F5) >>> 0; let t = st.rs; // azar guardado en el estado: el bot y la partida ven lo mismo
  t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 }

function refill(st) { if (st.tray.some(Boolean)) return; st.tray = [0, 1, 2].map(() => st.next < st.seq.length ? st.seq[st.next++] : null) }
// cosecha las líneas llenas que tocan las celdas indicadas; las piedras pasan a hierba, las charcas se quedan
function harvest(st, touched) {
  const full = new Set(); for (const i of touched) for (const k of LINES_OF[i]) if (LINES[k].every(j => st.b[j])) full.add(k);
  const cells = new Set(); for (const k of full) for (const j of LINES[k]) if (st.b[j] !== POND) cells.add(j);
  let bonus = 0, targets = 0;
  for (const j of cells) {
    if (st.b[j] === STONE) { st.b[j] = WEED; targets++; continue }
    if (st.b[j] === WEED) targets++;
    st.b[j] = 0; if (st.bonus[j]) { st.bonus[j] = 0; bonus++ }
  }
  const k = full.size; st.lines += k; if (k >= 2) st.combos++;
  st.score += 10 * k * k + 25 * bonus;
  return { lines: k, cells: [...cells], bonus, targets };
}
// LA función de colocar: la usan la interfaz, el bot y las pruebas. Devuelve null si no cabe.
function place(st, i, r, c) {
  const p = st.tray[i]; if (!p || !fits(st.b, p.cells, r, c)) return null;
  const idx = p.cells.map(([dr, dc]) => (r + dr) * N + c + dc);
  for (const j of idx) st.b[j] = p.color;
  st.tray[i] = null; st.placed++; st.score += idx.length;
  const res = harvest(st, idx); res.sprout = -1;
  if (st.grow) { // las enredaderas: si pasan «grow» piezas sin cosechar, brota una hierba nueva
    if (res.lines) st.since = 0;
    else if (++st.since >= st.grow) { st.since = 0;
      const cand = []; for (let j = 0; j < 81; j++) if (!st.b[j] && !st.bonus[j] && safe(st.b, j)) cand.push(j);
      if (cand.length) { res.sprout = cand[Math.floor(rand(st) * cand.length)]; st.b[res.sprout] = WEED } }
  }
  refill(st);
  return res;
}
const progress = st => ({ lines: st.lines, weeds: st.target0 - targetsLeft(st), points: st.score, combo: st.combos })[st.goal.type];
const won = st => st.goal.type === 'weeds' ? targetsLeft(st) === 0 : progress(st) >= st.goal.n;
const left = st => st.tray.filter(Boolean).length + st.seq.length - st.next;
const out = st => !left(st);
const stuck = st => st.tray.some(Boolean) && !st.tray.some(p => p && fitsAny(st.b, p.cells));
// si girando alguna pieza cabría (para avisar en vez de perder cuando quedan giros)
const rotHelps = st => st.tray.some(p => { if (!p) return false; let c = p.cells; for (let k = 0; k < 3; k++) { c = rotate(c); if (fitsAny(st.b, c)) return true } return false });
const clone = st => ({ ...st, b: st.b.slice(), bonus: st.bonus.slice(), tray: st.tray.slice(), goal: { ...st.goal } });

// Bot voraz: prueba cada pieza de la bandeja en cada sitio y se queda con la mejor jugada según la meta.
const HARD = ['xxx/xxx/xxx', 'xxxxx', 'x/x/x/x/x', 'xx/xx'].map(shape);
function value(st, p, r, c) {
  const b = st.b.slice(), idx = p.cells.map(([dr, dc]) => (r + dr) * N + c + dc), g = st.goal.type;
  for (const j of idx) b[j] = 1;
  const full = new Set(); for (const i of idx) for (const k of LINES_OF[i]) if (LINES[k].every(j => b[j])) full.add(k);
  let v = 0, t = 0, bon = 0;
  for (const k of full) for (const j of LINES[k]) { if (b[j] === STONE) { b[j] = WEED; t++ } else if (b[j] && b[j] !== POND) { if (b[j] === WEED) t++; if (st.bonus[j]) bon++; b[j] = 0 } }
  const k = full.size;
  v += k * (g === 'lines' ? 120 : 40) + (g === 'combo' ? (k >= 2 ? 500 * k : 0) : 0) + t * (g === 'weeds' ? 90 : 5) + bon * (g === 'points' ? 60 : 3) + (g === 'points' ? 25 * k * k : 0);
  for (let L = 0; L < 27; L++) { let f = 0, tg = 0; for (const j of LINES[L]) { if (b[j]) f++; if (b[j] === WEED || b[j] === STONE) tg++ }
    if (f < 9) v += f * f * (g === 'weeds' ? .35 + .25 * tg : .45) * (g === 'combo' ? 1.4 : 1) }
  for (const h of HARD) if (fitsAny(b, h)) v += 45; // que sigan cabiendo las piezas grandes
  for (let i = 0; i < 81; i++) if (!b[i]) { const r0 = i / N | 0, c0 = i % N;
    if ((r0 === 0 || b[i - N]) && (r0 === 8 || b[i + N]) && (c0 === 0 || b[i - 1]) && (c0 === 8 || b[i + 1])) v -= 30; else v += 1 }
  return v;
}
function botMove(st) {
  let best = null;
  st.tray.forEach((p, i) => { if (!p) return; const [h, w] = size(p.cells);
    for (let r = 0; r + h <= N; r++) for (let c = 0; c + w <= N; c++) if (fits(st.b, p.cells, r, c)) { const v = value(st, p, r, c); if (!best || v > best[3]) best = [i, r, c, v] } });
  return best && best.slice(0, 3);
}
// juega con el bot hasta ganar, atascarse o agotar piezas
function botRun(st0) { const s = clone(st0), moves = [];
  while (!won(s)) { const m = botMove(s); if (!m) break; place(s, ...m); moves.push(m) }
  return { s, moves, ok: won(s) };
}

// p: { goal, n, stones (fracción de los objetivos que son piedra), weeds (hierbas de adorno), ponds, plant (flores ya plantadas), bonus, big, grow, seqMax }
function build(p, seed) {
  const r = rng(seed), b = Array(81).fill(0), bonus = Array(81).fill(0);
  const put = (v, n) => { for (let k = 0, t = 0; k < n && t < 600; t++) { const i = Math.floor(r() * 81); if (!b[i] && safe(b, i)) { b[i] = v; k++ } } };
  put(POND, p.ponds || 0);
  if (p.goal === 'weeds') { const s = Math.floor(p.n * (p.stones || 0) / 2); put(STONE, s); put(WEED, p.n - 2 * s) } else put(WEED, p.weeds || 0);
  // flores ya plantadas: cada nivel empieza con un bancal distinto
  for (let k = 0, t = 0; k < (p.plant || 0) && t < 600; t++) { const i = Math.floor(r() * 81); if (!b[i] && safe(b, i)) { b[i] = 1 + Math.floor(r() * 7); k++ } }
  for (let k = 0, t = 0; k < (p.bonus || 0) && t < 300; t++) { const i = Math.floor(r() * 81); if (!b[i] && !bonus[i]) { bonus[i] = 1; k++ } }
  const st = { b, bonus, seq: Array.from({ length: p.seqMax || 150 }, () => piece(r, p.big || 0)), next: 0, tray: [], score: 0, lines: 0, combos: 0, placed: 0,
    since: 0, grow: p.grow || 0, rs: (seed * 2654435761) >>> 0, goal: { type: p.goal, n: p.n } };
  st.target0 = targetsLeft(st); if (p.goal === 'weeds') st.goal.n = st.target0;
  refill(st); return st;
}
// Prueba semillas; si el bot no gana, relaja la meta (o quita hierbas). El último recurso no puede fallar:
// la meta pasa a ser lo que el bot de verdad consiguió.
function generate(p, seed) {
  let n = p.n, last = null;
  for (let t = 0; t < 8; t++) {
    if (t >= 2) n = Math.max(1, Math.ceil(n * .8));
    const st = build({ ...p, n }, seed * 31 + t * 7919), run = botRun(st);
    if (run.ok) return finish(st, run.moves, p);
    last = { st, run };
  }
  const { st, run } = last, s = run.s; // nunca es el caso en las pruebas, pero así ningún nivel queda imposible
  st.goal = s.lines ? { type: 'lines', n: s.lines } : { type: 'points', n: s.score };
  return finish(st, run.moves, p);
}
// presupuesto de piezas = lo que necesitó el bot × (1 + margen del modo) + 2
function finish(st, moves, p) {
  const used = moves.length, budget = Math.max(used + 2, Math.ceil(used * (1 + (p.slack ?? .5))) + 2);
  st.seq = st.seq.slice(0, budget); st.solution = moves; st.budget = st.seq.length; st.used = used; // si el bot agotó la secuencia, no hay más
  return st;
}

// Curva de dificultad: el mundo decide qué reglas hay; el modo desplaza la dificultad y fija ayudas y márgenes.
const WORLD_LEN = 30;
const MECH_AT = { weeds: 1, big: 2, stones: 3, bonus: 4, timer: 5, combo: 6, ponds: 7, grow: 8, mix: 9 };
const MODE_TUNE = { facil: { off: 0, rot: 5, slack: .6, sec: 7, grow: 7 }, medio: { off: 20, rot: 3, slack: .35, sec: 5.5, grow: 6 }, dificil: { off: 45, rot: 1, slack: .2, sec: 4.5, grow: 5 } };
// meta destacada de cada mundo (2 de cada 3 niveles y el jefe); null = se alternan las metas ya conocidas
const FEAT = ['lines', 'weeds', 'lines', 'weeds', 'points', null, 'combo', null, 'weeds', null];
function levelSpec(l, mode = 'facil') {
  const M = MODE_TUNE[mode] || MODE_TUNE.facil, w = Math.floor((l - 1) / WORLD_LEN), k = (l - 1) % WORLD_LEN, boss = k === WORLD_LEN - 1, d = l + M.off, has = m => w >= MECH_AT[m];
  const pool = ['lines', has('weeds') && 'weeds', has('bonus') && 'points', has('combo') && 'combo'].filter(Boolean);
  const feat = w < 10 ? FEAT[w] : null, mix = has('mix');
  const goal = feat && (k % 3 !== 2 || boss) ? feat : pool[(l * 7 + Math.floor(l / 3)) % pool.length];
  const B = boss ? 1.4 : 1, wob = goal === 'combo' ? 1 : [1, .88, 1.12][l % 3]; // la meta sube y baja un poco: no se repite nivel tras nivel
  const n = Math.ceil({ lines: Math.min(26, 3 + d / 9), weeds: Math.min(18, 4 + d / 14), points: Math.min(520, 50 + d * 1.5), combo: Math.min(3, 1 + Math.floor(Math.max(0, d - 170) / 30)) }[goal] * B * wob);
  return { goal, n, world: w, boss, mix,
    stones: has('stones') ? Math.min(.6, .3 + d / 1000) : 0,
    weeds: mix && goal !== 'weeds' ? 3 + Math.floor(d / 60) : 0,
    ponds: has('ponds') && (w === 7 || mix || l % 2 === 0) ? 2 + d % 3 : 0,
    plant: l <= 2 || mix ? 0 : 3 + (l * 5) % 8, // los mundos mezclados ya traen hierbas y charcas
    bonus: has('bonus') && (goal === 'points' || mix) ? 5 + d % 4 : 0,
    big: has('big') ? (w === 2 ? .3 : .2) : 0,
    grow: has('grow') && goal === 'weeds' ? M.grow : 0,
    timer: has('timer') && (w === 5 || k % 3 === 0 || boss),
    rot: Math.max(1, M.rot - Math.floor(w / 5)), slack: M.slack, sec: M.sec,
    seqMax: Math.min(160, 40 + (goal === 'points' ? n / 2 : goal === 'combo' ? n * 25 : n * 4) | 0) };
}
// reto diario: cada día un tipo de jardín distinto (modo medio), en ciclo de 7 días
const DAILY = [140, 112, 185, 128, 152, 203, 230];
const dailyLevel = seed => DAILY[Math.floor(Date.UTC(seed / 10000 | 0, (seed / 100 | 0) % 100 - 1, seed % 100) / 864e5) % 7];
function makeLevel(l, mode, seed) {
  const p = levelSpec(l, mode), st = generate(p, seed);
  st.spec = p; st.seconds = p.timer ? Math.ceil(st.used * p.sec) + 20 : 0;
  return st;
}
if (typeof module !== 'undefined') module.exports = { rng, N, WEED, STONE, POND, LINES, LINES_OF, BASIC, BIG, shape, rotate, size, fits, fitsAny, safe, targetsLeft,
  place, harvest, progress, won, left, out, stuck, rotHelps, clone, value, botMove, botRun, build, generate, levelSpec, makeLevel, dailyLevel, DAILY, WORLD_LEN, MECH_AT, MODE_TUNE };
