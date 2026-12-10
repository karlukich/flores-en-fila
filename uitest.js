// node uitest.js: el juego completo (armazón + juego) en el simulador: ganar en todos los mundos, arrastrar, tocar, girar,
// perder atascada y por tiempo, reto diario, medallas y que solo se escriben claves «bloques.*».
const load = require('../_base/harness.js');
let fails = 0; const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };
const H = load(__dirname, load.preset('bloques'));
const svg = () => H.$('board').firstChild, st = () => H.GAME.dbg();
// coordenadas del bancal (en celdas) a píxeles de pantalla, con el viewBox que puso el juego (caja de 360×520)
const px = (x, y) => { const [vx, vy, vw, vh] = svg().getAttribute('viewBox').split(' ').map(Number); return { clientX: (x - vx) / vw * 360, clientY: (y - vy) / vh * 520, pointerId: 1 } };
const ptr = (t, x, y) => svg().dispatch(t, px(x, y));
const SZ = cells => [1 + Math.max(...cells.map(p => p[0])), 1 + Math.max(...cells.map(p => p[1]))];
// jugar la partida que el generador demostró ganable, con la misma función de colocar que usa la interfaz
const replay = () => { for (const [k, r, c] of st().solution) { if (H.ended()) break; chk(H.GAME.put(k, r, c), 'jugada rechazada') } return H.ended() && H.endTitle() };
for (const l of [1, 31, 61, 91, 121, 151, 181, 211, 241, 271, 300, 301, 350]) { H.play(l); const t = replay(); chk(t && !/Sin|Casi|tiempo/.test(t), `ganar nivel ${l}: ${t}`) }
chk(JSON.parse(H.store['bloques.p.Ana.max']) === 351, 'max avanza');
chk(Object.values(JSON.parse(H.store['bloques.p.Ana.stars'])).every(s => s >= 1 && s <= 3), 'estrellas');

// arrastrar: el semillero sube por encima del dedo y encaja en la casilla
H.play(2); { const [k, r, c] = st().solution[0], [h, w] = SZ(st().tray[k].cells);
  ptr('pointerdown', 1.5 + 3 * k, 11); ptr('pointermove', c + w / 2 + .1, r + h + .9 - .1); ptr('pointerup', c + w / 2 + .1, r + h + .9 - .1);
  chk(st().placed === 1, 'arrastrar coloca');
  // tocar el semillero y luego la casilla
  const [k2, r2, c2] = st().solution[1], [h2, w2] = SZ(st().tray[k2].cells);
  ptr('pointerdown', 1.5 + 3 * k2, 11); ptr('pointerup', 1.5 + 3 * k2, 11); chk(st().placed === 1, 'tocar solo elige');
  ptr('pointerdown', c2 + (w2 >> 1) + .5, r2 + (h2 >> 1) + .5); chk(st().placed === 2, 'tocar y tocar coloca');
  // soltar fuera del bancal no coloca nada
  const k3 = st().tray.findIndex(Boolean); ptr('pointerdown', 1.5 + 3 * k3, 11); ptr('pointermove', 30, -20); ptr('pointerup', 30, -20); chk(st().placed === 2, 'soltar fuera');
  // girar gasta un giro y gira la pieza
  const before = +H.$('hints').textContent, cells = JSON.stringify(st().tray[k3].cells); H.click('bAction');
  chk(+H.$('hints').textContent === before - 1, 'girar gasta uno'); chk(st().placed === 2, 'girar no coloca');
  chk(JSON.stringify(st().tray[k3].cells) !== cells || st().tray[k3].cells.length === 1 || st().tray[k3].cells.length === 4, 'girar gira') }

// perder atascada: bancal casi lleno, con dos huecos por línea y ninguno contiguo; el dominó ya no cabe
H.play(5); { const s = st(); for (let i = 0; i < 81; i++) { const r = i / 9 | 0, c = i % 9; s.b[i] = c === r || c === (r + 4) % 9 ? 0 : 1 }
  s.tray = [{ cells: [[0, 0]], color: 1 }, { cells: [[0, 0], [0, 1]], color: 2 }, null]; H.GAME.put(0, 0, 0);
  chk(H.endTitle() === '¡Sin hueco!', 'perder atascada: ' + H.endTitle()) }
// perder por tiempo (mundo 6)
H.play(151); chk(st().seconds > 0, 'hay reloj'); H.tick(3000); chk(H.endTitle() === '¡Se acabó el tiempo!', 'perder por tiempo: ' + H.endTitle());
// reto diario y medallas
H.play(10, true); replay(); chk(JSON.parse(H.store['bloques.p.Ana.days']).length === 1, 'racha diaria');
chk(JSON.parse(H.store['bloques.p.Ana.medals']).includes('first'), 'medallas');
H.click('iExtras'); chk(H.$('mExtras').classList.contains('open') && /Mano verde/.test(H.$('extrasBody').innerHTML), 'extras');
chk(Object.keys(H.store).every(k => (k.startsWith('bloques.') || k === 'juegos.current')), 'solo claves bloques.*');
console.log(`fallos: ${fails}`); process.exit(fails ? 1 : 0);
