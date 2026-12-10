// node test.js: todos los niveles muestreados se ganan con el bot usando place() (la misma función que la interfaz),
// cada mundo trae de verdad su regla nueva, el reto diario sale bien muchos días seguidos y nada tarda más de 300 ms.
const E = require('./engine.js'), fs = require('fs');
let fails = 0, worst = 0, worstAt = '', relaxed = 0, total = 0;
const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };
// reproduce la solución del bot sobre el nivel ya recortado: gana, nunca se atasca y deja el margen prometido
function check(st, tag) {
  const s = E.clone(st);
  for (const m of st.solution) { if (E.stuck(s) || !E.place(s, ...m)) { chk(false, tag + ' jugada inválida'); return } }
  chk(E.won(s), tag + ' no gana'); chk(E.left(s) >= st.budget - st.used, tag + ' margen');
  chk(st.goal.type === st.spec.goal, tag + ' meta de último recurso');
  if (st.goal.n < st.spec.n && st.goal.type !== 'weeds') relaxed++;
}
function timed(l, mode, seed) { const t = Date.now(), st = E.makeLevel(l, mode, seed), ms = Date.now() - t; total++;
  if (ms > worst) { worst = ms; worstAt = `${mode} nivel ${l}` } return st }
for (const mode of ['facil', 'medio', 'dificil'])
  for (const l of [...Array.from({ length: 60 }, (_, i) => 1 + i * 5), ...Array.from({ length: 11 }, (_, w) => 30 * (w + 1)), 301, 302, 333, 377, 450, 601]) {
    const st = timed(l, mode, l * 7919); check(st, `${mode} ${l}`);
    if (st.seconds) chk(st.seconds > st.used * 3, `${mode} ${l} reloj corto`);
  }
// reto diario: un nivel del ciclo DAILY en modo medio con la fecha como semilla, 60 días seguidos; días seguidos nunca repiten jardín
for (let i = 0, d = new Date(2026, 11, 1), prev = 0; i < 60; i++, d.setDate(d.getDate() + 1)) {
  const seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(), l = E.dailyLevel(seed);
  chk(E.DAILY.includes(l) && l !== prev, 'diario repetido ' + seed); prev = l; check(timed(l, 'medio', seed), 'diario ' + seed) }
// último recurso del generador: meta imposible → la meta pasa a lo que logró el bot, y sigue siendo ganable
{ const st = E.generate({ goal: 'combo', n: 50, seqMax: 12, slack: .5 }, 3); st.spec = { goal: st.goal.type, n: st.goal.n };
  check(st, 'último recurso'); chk(st.budget <= st.seq.length + 0 && st.seq.length <= 12, 'presupuesto del último recurso') }
chk(worst < 300, `generación lenta: ${worst}ms`);

// ---- cada regla existe en el motor y no aparece antes de su mundo ----
const W = m => E.MECH_AT[m] * 30 + 1;
const blank = () => { const s = E.build({ goal: 'lines', n: 99, seqMax: 6 }, 1); s.b.fill(0); return s };
const one = () => ({ cells: [[0, 0]], color: 1 });
// mundo 1: lo básico: una fila llena se cosecha y suma
{ const s = blank(); for (let c = 0; c < 8; c++) s.b[c] = 2; s.tray = [one(), null, null]; const r = E.place(s, 0, 0, 8);
  chk(r.lines === 1 && s.b.slice(0, 9).every(v => !v) && s.lines === 1 && s.score === 11, 'cosechar fila') }
// mundo 2: malas hierbas
{ const s = blank(); for (let c = 0; c < 8; c++) s.b[c] = c ? 2 : E.WEED; s.goal = { type: 'weeds', n: 1 }; s.target0 = 1; s.tray = [one(), null, null];
  chk(!E.won(s), 'hierba pendiente'); E.place(s, 0, 0, 8); chk(E.targetsLeft(s) === 0 && E.won(s), 'hierba arrancada') }
// mundo 4: la piedra necesita dos cosechas
{ const s = blank(); for (let c = 0; c < 8; c++) s.b[c] = c ? 2 : E.STONE; s.tray = [one(), one(), null];
  E.place(s, 0, 0, 8); chk(s.b[0] === E.WEED && E.targetsLeft(s) === 1, 'piedra agrietada');
  for (let c = 1; c < 8; c++) s.b[c] = 2; E.place(s, 1, 0, 8); chk(s.b[0] === 0, 'piedra fuera') }
// mundo 5: flores doradas dan 25 puntos extra
{ const s = blank(); for (let c = 0; c < 8; c++) s.b[c] = 2; s.bonus[3] = 1; s.tray = [one(), null, null]; E.place(s, 0, 0, 8);
  chk(s.score === 1 + 10 + 25 && !s.bonus[3], 'flor dorada') }
// mundo 7: ramo = dos líneas a la vez
{ const s = blank(); for (let c = 0; c < 8; c++) s.b[c] = 2; for (let r = 1; r < 9; r++) s.b[r * 9 + 8] = 2; s.tray = [one(), null, null];
  const r = E.place(s, 0, 0, 8); chk(r.lines === 2 && s.combos === 1 && s.score === 41, 'ramo') }
// mundo 8: la charca cuenta como llena y se queda
{ const s = blank(); for (let c = 0; c < 8; c++) s.b[c] = c === 4 ? E.POND : 2; s.tray = [one(), null, null]; E.place(s, 0, 0, 8);
  chk(s.lines === 1 && s.b[4] === E.POND && !s.b[0], 'charca') }
// mundo 9: las enredaderas brotan tras «grow» piezas sin cosechar, siempre igual con la misma semilla
{ const mk = () => { const s = blank(); s.grow = 3; s.tray = [one(), one(), one()]; return s }, a = mk(), b = mk();
  for (const s of [a, b]) { E.place(s, 0, 8, 0); E.place(s, 1, 8, 2); } chk(E.targetsLeft(a) === 0, 'brote temprano');
  const ra = E.place(a, 2, 8, 4), rb = E.place(b, 2, 8, 4); chk(ra.sprout >= 0 && a.b[ra.sprout] === E.WEED && ra.sprout === rb.sprout, 'brote') }
// piezas grandes: solo desde el mundo 3
const bigIn = st => st.seq.some(p => p.cells.length >= 5 || (p.cells.length === 2 && p.cells[0][1] !== p.cells[1][1] && p.cells[0][0] !== p.cells[1][0]));
chk(bigIn(E.makeLevel(W('big'), 'facil', 5)) || bigIn(E.makeLevel(W('big') + 1, 'facil', 6)), 'piezas grandes');
// cada regla aparece en su mundo y nunca antes, en los tres modos
const on = { weeds: p => p.goal === 'weeds' || p.weeds, big: p => p.big, stones: p => p.stones, bonus: p => p.bonus || p.goal === 'points', timer: p => p.timer,
  combo: p => p.goal === 'combo', ponds: p => p.ponds, grow: p => p.grow, mix: p => p.mix && p.weeds };
for (const mode of ['facil', 'medio', 'dificil']) for (const m in E.MECH_AT) {
  const from = E.MECH_AT[m] * 30;
  chk(Array.from({ length: from }, (_, i) => E.levelSpec(i + 1, mode)).every(p => !on[m](p)), `${m} antes de tiempo (${mode})`);
  chk(Array.from({ length: 30 }, (_, i) => E.levelSpec(from + i + 1, mode)).some(p => on[m](p)), `${m} no aparece (${mode})`);
}
chk(E.makeLevel(W('timer'), 'facil', 9).seconds > 0 && !E.makeLevel(W('timer') - 2, 'facil', 9).seconds, 'reloj');
chk(E.makeLevel(W('stones'), 'facil', 4).b.includes(E.STONE), 'piedras en el tablero');
// los modos: el difícil pide más y da menos ayuda
{ const f = E.levelSpec(100, 'facil'), d = E.levelSpec(100, 'dificil'); chk(d.rot < f.rot && d.slack < f.slack, 'modos') }
// nombres globales que romperían la página (comparten ámbito con window)
const BAD = ['name', 'status', 'top', 'parent', 'length', 'origin', 'history', 'event', 'open', 'close', 'stop', 'find', 'print', 'self', 'frames', 'screen', 'scroll', 'focus', 'blur', 'location', 'closed', 'opener', 'menubar', 'toolbar', 'S', 'GAME'];
for (const f of ['engine.js', 'worlds.js']) for (const [, n] of fs.readFileSync(__dirname + '/' + f, 'utf8').matchAll(/^(?:const|let|var|function)\s+(\w+)/gm)) chk(!BAD.includes(n), `${f}: nombre global prohibido ${n}`);
for (let w = 0; w < 11; w++) { const p = E.levelSpec(w * 30 + 2, 'facil'); console.log(`mundo ${w + 1}: meta ${p.goal} ${p.n}`, Object.keys(on).filter(m => on[m](p)).join(' ')) }
console.log(`niveles: ${total} · metas relajadas por el generador: ${relaxed} · fallos: ${fails} · generación más lenta: ${worst}ms (${worstAt})`);
process.exit(fails ? 1 : 0);
