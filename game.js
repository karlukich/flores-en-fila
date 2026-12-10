// Jardín Encajado: bancal, semilleros, arrastrar y tocar. Las reglas están en engine.js; el armazón (shell.js) pone el resto.
const GAME = (() => {
const NS = 'http://www.w3.org/2000/svg';
const TRAY = 9.5, TOP = -1.1, HGT = 13; // filas de la bandeja y del rótulo de la meta, en celdas
let st, svgEl, gBoard, gTray, gGhost, colors = [], vb = [0, 0, 9, 13], sel = -1, drag = null, rots = 0, flash = [];

function fitView() {
  const box = svgEl.getBoundingClientRect(), A = box.height / box.width || 1.4, H = HGT - TOP, vbW = Math.max(9, H / A), vbH = vbW * A;
  vb = [-(vbW - 9) / 2, TOP - (vbH - H) / 2, vbW, vbH]; svgEl.setAttribute('viewBox', vb.join(' '));
}
// con «meet»: si la caja cambió de forma (girar el móvil), el dibujo queda centrado con bandas; se mide desde el centro
const toSvg = e => { const b = svgEl.getBoundingClientRect(), s = Math.min(b.width / vb[2], b.height / vb[3]);
  return [vb[0] + vb[2] / 2 + (e.clientX - b.left - b.width / 2) / s, vb[1] + vb[3] / 2 + (e.clientY - b.top - b.height / 2) / s] };
// una flor plantada: baldosa de color con una florecilla blanca
const tile = (x, y, c, cls = '') => `<g class="fl ${cls}" style="--c:${colors[(c - 1) % colors.length]}" transform="translate(${x} ${y})"><rect x=".05" y=".05" width=".9" height=".9" rx=".2"/>` +
  `<circle class="pt" cx=".5" cy=".33" r=".12"/><circle class="pt" cx=".5" cy=".67" r=".12"/><circle class="pt" cx=".33" cy=".5" r=".12"/><circle class="pt" cx=".67" cy=".5" r=".12"/><circle class="ct" cx=".5" cy=".5" r=".09"/></g>`;
function cell(i) {
  const v = st.b[i], x = i % 9, y = (i / 9 | 0), box = (Math.floor(y / 3) + Math.floor(x / 3)) % 2;
  let s = `<rect class="soil${box ? ' alt' : ''}" x="${x + .03}" y="${y + .03}" width=".94" height=".94" rx=".16"/>`;
  if (st.bonus[i] && !v) s += `<g class="gold" transform="translate(${x + .5} ${y + .5})"><circle r=".26"/><circle class="ct" r=".11"/></g>`;
  if (v >= 1 && v <= 7) s += tile(x, y, v);
  else if (v === WEED) s += `<path class="weed" d="M${x + .25} ${y + .85} Q${x + .2} ${y + .45} ${x + .32} ${y + .25} M${x + .5} ${y + .85} Q${x + .5} ${y + .4} ${x + .55} ${y + .15} M${x + .75} ${y + .85} Q${x + .8} ${y + .5} ${x + .7} ${y + .3}"/>`;
  else if (v === STONE) s += `<path class="stone" d="M${x + .12} ${y + .82} L${x + .2} ${y + .35} L${x + .48} ${y + .15} L${x + .8} ${y + .3} L${x + .88} ${y + .82}z"/>`;
  else if (v === POND) s += `<rect class="pond" x="${x + .05}" y="${y + .05}" width=".9" height=".9" rx=".35"/><ellipse class="pad" cx="${x + .42}" cy="${y + .55}" rx=".22" ry=".12"/>`;
  if (st.bonus[i] && v >= 1 && v <= 7) s += `<circle class="goldring" cx="${x + .5}" cy="${y + .5}" r=".4"/>`;
  return s;
}
const goalText = () => ({ lines: `Meta: cosecha ${st.goal.n} líneas`, weeds: st.target0 > st.b.filter(v => v === WEED).length && st.spec.stones ? 'Meta: quita hierbas y piedras' : 'Meta: quita las malas hierbas',
  points: `Meta: consigue ${st.goal.n} puntos`, combo: `Meta: haz ${st.goal.n} ${st.goal.n === 1 ? 'ramo' : 'ramos'}` })[st.goal.type];
function slotOf(k) { const p = st.tray[k], [h, w] = size(p.cells), s = Math.min(.62, 2.6 / Math.max(h, w)); return { s, x: 1.5 + 3 * k - w * s / 2, y: TRAY + 1.6 - h * s / 2 } }
function render() {
  gBoard.innerHTML = `<text class="goal" x="4.5" y="-.35">${goalText()}</text>` + Array.from({ length: 81 }, (_, i) => cell(i)).join('') +
    flash.map(i => `<circle class="spark" cx="${i % 9 + .5}" cy="${(i / 9 | 0) + .5}" r=".45"/>`).join('');
  gTray.innerHTML = [0, 1, 2].map(k => { const p = st.tray[k];
    let s = `<rect class="slot${k === sel ? ' sel' : ''}" x="${3 * k + .1}" y="${TRAY}" width="2.8" height="3.2" rx=".4"/>`;
    if (!p || (drag && drag.k === k && drag.moved)) return s;
    const o = slotOf(k), ok = fitsAny(st.b, p.cells);
    return s + `<g class="${ok ? '' : 'nofit'}" transform="translate(${o.x} ${o.y}) scale(${o.s})">${p.cells.map(([r, c]) => tile(c, r, p.color)).join('')}</g>` }).join('');
  ghost();
}
// mientras se arrastra: la pieza flota por encima del dedo y su sombra encaja en el bancal
function target(k, x, y) { const [h, w] = size(st.tray[k].cells); return [Math.round(y - h - .9), Math.round(x - w / 2), y - h - .9, x - w / 2] }
function ghost() {
  if (!drag || !drag.moved) return gGhost.innerHTML = '';
  const p = st.tray[drag.k], [r, c, fy, fx] = target(drag.k, drag.x, drag.y); let s = '';
  if (fits(st.b, p.cells, r, c)) { const t = clone(st), res = place(t, drag.k, r, c);
    s += res.cells.map(i => `<rect class="will" x="${i % 9 + .05}" y="${(i / 9 | 0) + .05}" width=".9" height=".9" rx=".2"/>`).join('') +
      p.cells.map(([dr, dc]) => `<rect class="shadow" x="${c + dc + .05}" y="${r + dr + .05}" width=".9" height=".9" rx=".2"/>`).join('') }
  gGhost.innerHTML = s + `<g class="float" transform="translate(${fx} ${fy})">${p.cells.map(([dr, dc]) => tile(dc, dr, p.color)).join('')}</g>`;
}
function hud() {
  const n = st.goal.type === 'weeds' ? st.target0 : st.goal.n, got = Math.min(n, progress(st)), l = left(st);
  S.hud({ progress: n ? got / n : 1, count: st.goal.type === 'weeds' ? `${targetsLeft(st)} por quitar` : `${got}/${n}`, badge: rots, actionOff: !rots,
    meter: `<span aria-label="Semilleros que quedan"><svg viewBox="0 0 24 24"><path d="M12 21V11M12 11c0-4 3-6 7-6 0 4-3 6-7 6zM12 14c0-3-2-5-6-5 0 3 2 5 6 5z"/></svg>${l}</span>`,
    low: l <= 3 });
}
function lose(why) {
  const t = { stuck: ['¡Sin hueco!', 'Ningún semillero cabe en el bancal. Deja huecos amplios para las piezas grandes.'], out: ['¡Sin semilleros!', 'Se acabaron antes de cumplir la meta. ' + { lines: 'Completa primero las filas y columnas casi llenas.',
    weeds: 'Llena las filas, columnas o cuadros donde hay hierbas y piedras.', points: 'Cosecha varias líneas a la vez y pasa por las flores doradas.',
    combo: 'Deja dos líneas casi llenas y ciérralas con la misma pieza.' }[st.goal.type]] }[why];
  S.end(false, { why, title: t[0], sub: t[1] });
}
function checkEnd() {
  if (won(st)) { const margin = st.budget - st.used, l = left(st), stars = l >= margin * .66 ? 3 : l >= margin * .33 ? 2 : 1;
    return S.end(true, { stars, sub: l ? `Te ${l === 1 ? 'ha sobrado 1 semillero' : `han sobrado ${l} semilleros`}.` : '¡Justo con el último semillero!' }) }
  if (stuck(st)) { if (rots && rotHelps(st)) S.tip('Ninguna pieza cabe así. Toca una y pulsa «Girar».'); else lose('stuck') }
  else if (out(st)) lose('out');
}
// colocar el semillero k con su esquina en (r, c): lo usan el arrastre, el toque y uitest.js
function put(k, r, c) {
  if (S.done || !st.tray[k]) return false;
  const p = st.tray[k], res = place(st, k, r, c);
  if (!res) { S.sfx('bump'); S.buzz(30); S.shake(); return false }
  sel = -1; drag = null; flash = res.cells; S.stat('flowers', p.cells.length); S.sfx('drop'); S.buzz(8);
  if (res.lines) { S.stat('lines', res.lines); S.sfx(res.lines >= 2 ? 'pop' : 'clear');
    if (res.lines >= 2) { S.stat('bouquets'); S.tip(`¡Ramo de ${res.lines} líneas a la vez!`) } else if (res.bonus) S.tip('¡Flor dorada: +25!') }
  if (res.sprout >= 0) { S.sfx('crack'); S.tip('¡Ha brotado una mala hierba! Cosecha más a menudo.') }
  render(); hud(); flash = [];
  checkEnd(); return true;
}
// tocar una casilla con un semillero elegido: se prueba centrado y luego con cada flor de la pieza sobre la casilla
function tapCell(k, x, y) {
  const p = st.tray[k], [h, w] = size(p.cells), tr = Math.floor(y), tc = Math.floor(x);
  const opts = [[tr - (h >> 1), tc - (w >> 1)], ...p.cells.map(([dr, dc]) => [tr - dr, tc - dc])], ok = opts.find(([r, c]) => fits(st.b, p.cells, r, c));
  if (ok) return put(k, ...ok);
  S.sfx('bump'); S.buzz(30); S.shake();
}
function down(e) {
  if (S.done) return;
  const [x, y] = toSvg(e);
  if (y >= TRAY - .2) { const k = Math.max(0, Math.min(2, Math.floor(x / 3))); if (!st.tray[k]) return;
    drag = { k, x, y, x0: x, y0: y, moved: false }; svgEl.setPointerCapture?.(e.pointerId); S.sfx('pick'); return }
  if (sel >= 0 && st.tray[sel] && x >= 0 && x < 9 && y >= 0 && y < 9) tapCell(sel, x, y);
}
function move(e) {
  if (!drag) return; [drag.x, drag.y] = toSvg(e);
  if (!drag.moved && Math.hypot(drag.x - drag.x0, drag.y - drag.y0) > .3) { drag.moved = true; sel = -1; render() } else ghost();
}
function up(e) {
  if (!drag) return; const d = drag; drag = null;
  if (e.type === 'pointercancel') return render();
  if (!d.moved) { sel = sel === d.k ? -1 : d.k; S.sfx('tap'); return render() }
  [d.x, d.y] = toSvg(e); const [r, c] = target(d.k, d.x, d.y);
  if (fits(st.b, st.tray[d.k].cells, r, c)) put(d.k, r, c); else { S.sfx('soft'); render() }
}
function turn() {
  if (!rots || S.done) return;
  const k = sel >= 0 && st.tray[sel] ? sel : st.tray.findIndex(Boolean); if (k < 0) return;
  st.tray[k] = { ...st.tray[k], cells: rotate(st.tray[k].cells) }; rots--; sel = k; S.sfx('spin'); S.buzz(6);
  render(); hud(); checkEnd();
}
const PAL = (id, name, c, need) => ({ id, name, colors: c, need });

return {
  key: 'bloques', title: 'Jardín Encajado', logo: 'Jardín<br>Encajado', tagline: 'Planta, cosecha y devuelve la vida al jardín',
  worldLen: WORLD_LEN, dailyLevel: 140, firstTip: 'Arrastra una pieza de abajo al bancal. Llena una fila, una columna o un cuadro 3×3 para cosecharlo.',
  modeInfo: { facil: '5 giros, más semilleros', medio: '3 giros', dificil: '1 giro, justo de semilleros' },
  actionLabel: 'Girar', actionIcon: '<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/>',
  stats: [{ key: 'flowers', label: 'flores plantadas' }, { key: 'lines', label: 'líneas cosechadas' }, { key: 'bouquets', label: 'ramos' }],
  medals: [
    { id: 'f1k', name: 'Mano verde', desc: 'Planta 1.000 flores', ok: s => s.flowers >= 1000 },
    { id: 'f10k', name: 'Jardinera mayor', desc: 'Planta 10.000 flores', ok: s => s.flowers >= 10000 },
    { id: 'l300', name: 'Buena cosecha', desc: 'Cosecha 300 líneas', ok: s => s.lines >= 300 },
    { id: 'r100', name: 'Floristería', desc: 'Haz 100 ramos', ok: s => s.bouquets >= 100 },
  ],
  skins: [
    PAL('primavera', 'Primavera', ['#FF6B8A', '#FFA94D', '#FCC419', '#51CF66', '#22B8CF', '#4C8DFF', '#9775FA'], null),
    PAL('pastel', 'Pastel', ['#F7A1B5', '#F7C08A', '#EBD27A', '#9ED9A8', '#8ED3DE', '#9EBBF2', '#C3AEEB'], { stars: 30 }),
    PAL('otono', 'Otoño', ['#C0583B', '#D98E32', '#C9A227', '#6B8E3D', '#3F8A8A', '#8A5A44', '#7D5BA6'], { stars: 100 }),
    PAL('lavanda', 'Lavanda', ['#B197FC', '#E599F7', '#F783AC', '#91A7FF', '#74C0FC', '#FFC9E3', '#9775FA'], { medal: 'd7' }),
    PAL('huerta', 'Huerta', ['#E03131', '#F76707', '#FAB005', '#2F9E44', '#0CA678', '#A0522D', '#862E9C'], { medal: 'w5' }),
    PAL('joyas', 'Joyas', ['#C2255C', '#E8590C', '#F08C00', '#2B8A3E', '#0B7285', '#1971C2', '#6741D9'], { medal: 'w10' }),
  ],
  introSprite: c => `<svg viewBox="0 0 40 40"><g transform="translate(20 20)">${[0, 1, 2, 3, 4].map(i => `<circle cx="${(Math.cos(i * 1.26) * 8).toFixed(1)}" cy="${(Math.sin(i * 1.26) * 8).toFixed(1)}" r="7" fill="${c}"/>`).join('')}<circle r="5" fill="#FFD43B"/></g></svg>`,
  build(ctx) {
    st = makeLevel(ctx.daily ? dailyLevel(ctx.seed) : ctx.level, ctx.mode, ctx.seed); sel = -1; drag = null; flash = [];
    rots = ctx.daily ? 3 : st.spec.rot;
    ctx.el.innerHTML = '<svg role="img" aria-label="Bancal de flores"></svg>'; svgEl = ctx.el.firstChild;
    [gBoard, gTray, gGhost] = [0, 1, 2].map(() => svgEl.appendChild(document.createElementNS(NS, 'g')));
    gGhost.setAttribute('class', 'ghostlayer');
    svgEl.addEventListener('pointerdown', down); svgEl.addEventListener('pointermove', move);
    svgEl.addEventListener('pointerup', up); svgEl.addEventListener('pointercancel', up);
    colors = S.skin().colors; fitView(); render(); hud();
    return { seconds: st.seconds };
  },
  action: turn, put, dbg: () => st,
  skin(k) { colors = k.colors; if (st && svgEl) render() },
  leave() { drag = null },
};
})();
