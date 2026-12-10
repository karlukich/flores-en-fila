// Historia de Jardín Encajado: 10 jardines y un final sin fin. Una sola lista para que nada se desalinee.
// news = la regla nueva del mundo (existe en engine.js: MECH_AT), tip = cómo se juega esa regla.
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const FLOR = c => `<path d="M0 14 V2" stroke="#2F9E44" stroke-width="2.5"/>${rep(5, i => `<circle cx="${(Math.cos(i * 1.26) * 5).toFixed(1)}" cy="${(Math.sin(i * 1.26) * 5 - 2).toFixed(1)}" r="4" fill="${c}"/>`)}<circle cy="-2" r="3" fill="#FFD43B"/>`;
const HIERBA = `<path d="M-8 10 Q-6 -4 -2 -10 M0 10 Q0 -6 2 -14 M8 10 Q6 -2 10 -8" stroke="#5C940D" stroke-width="3" fill="none" stroke-linecap="round"/>`;
const ROCA = `<path d="M-12 10 L-9 -3 L-1 -9 L9 -5 L12 10z" fill="#ADB5BD"/><path d="M-3 -6 L0 2 L-4 8" stroke="#868E96" stroke-width="1.5" fill="none"/>`;
const REGADERA = `<path d="M-10 -6 h16 v16 h-16z" fill="var(--t2)"/><path d="M6 -2 L16 -10" stroke="var(--t2)" stroke-width="3"/><path d="M-10 -2 q-8 4 0 8" stroke="var(--t2)" stroke-width="2.5" fill="none"/>`;
const GIRASOL = `<path d="M0 16 V0" stroke="#2F9E44" stroke-width="3"/>${rep(10, i => `<ellipse cx="${(Math.cos(i * .63) * 8).toFixed(1)}" cy="${(Math.sin(i * .63) * 8 - 4).toFixed(1)}" rx="3.5" ry="3.5" fill="#FCC419"/>`)}<circle cy="-4" r="6" fill="#8B5A2B"/>`;
const NENUFAR = `<ellipse rx="13" ry="6" fill="#40C057"/><path d="M0 0 L13 -2" stroke="#2B8A3E" stroke-width="1.5"/><circle cy="-3" r="3.5" fill="#FFA8C5"/>`;
const ROSA = c => `<path d="M0 14 V2" stroke="#2F9E44" stroke-width="2.5"/><circle cy="-2" r="7" fill="${c}"/><path d="M-3 -2 a3 3 0 1 1 3 3" stroke="#fff" stroke-width="1.3" fill="none" opacity=".7"/>`;
const prado = (a, b) => `<path d="M0 118 Q100 86 200 112 T400 102 V160 H0Z" fill="${a}"/><path d="M0 138 Q120 114 260 134 T400 128 V160 H0Z" fill="${b}"/>`;
const bancales = c => rep(4, i => `<rect x="${20 + i * 96}" y="128" width="80" height="18" rx="5" fill="#8B5A2B"/><g fill="${c}">${rep(4, j => `<circle cx="${32 + i * 96 + j * 19}" cy="126" r="5"/>`)}</g>`);

const WORLD_DATA = [
  { name: 'El Huerto de la Abuela', c: '#51CF66', theme: ['#69DB7C', '#FF8FAB', '#8B5A2B'], news: 'lo básico',
    intro: 'Anoche una tormenta de primavera revolvió el huerto de la abuela Rosa y desperdigó todas sus semillas. Lunares, la mariquita del huerto, te pide ayuda. Arrastra cada semillero al bancal (o tócalo y luego toca la casilla): cuando llenes una fila, una columna o un cuadro de 3×3, las flores se cosechan y dejan sitio. Si una pieza no te encaja, tócala y pulsa «Girar»; hay pocos giros por nivel.',
    mid: 'La abuela Rosa se asoma con su sombrero de paja: «¡Mira qué filas tan bonitas! Así plantaba yo de joven». Lunares vuela en círculos, feliz.',
    outro: 'El huerto vuelve a estar precioso, pero faltan semillas. El viento se las llevó prado abajo, donde crecen las ortigas…',
    scene: () => prado('var(--t1)', 'color-mix(in srgb, var(--t1) 70%, #1b4d1b)') + bancales('var(--t2)') + `<g transform="translate(330 70) scale(1.6)"><rect x="-14" y="-6" width="28" height="24" fill="#FFF3E0"/><path d="M-18 -4 L0 -20 L18 -4z" fill="#C0583B"/><rect x="-4" y="6" width="8" height="12" fill="#8B5A2B"/></g>`,
    decos: [FLOR('#FF8FAB'), FLOR('#74C0FC'), REGADERA, FLOR('#FFD43B')],
    landmark: ['La caseta', `<rect x="-16" y="-4" width="32" height="22" fill="#FFF3E0"/><path d="M-20 -2 L0 -20 L20 -2z" fill="#C0583B"/><rect x="-4" y="6" width="8" height="12" fill="#8B5A2B"/>`] },
  { name: 'El Prado de las Ortigas', c: '#5C940D', theme: ['#94D82D', '#FFD43B', '#5C940D'], news: 'malas hierbas',
    intro: 'El prado está lleno de malas hierbas. Ocupan su casilla como si fueran flores, pero solo se van cuando cosechas la fila, columna o cuadro donde están. En estos niveles, la meta es dejar el prado limpio.',
    mid: 'Un espantapájaros con bufanda te guiña un ojo: «Las ortigas pican, pero se van con una buena cosecha. ¡Llena sus filas!».',
    outro: 'Con el prado limpio aparece un caminito de semillas que sube hacia unos bancales enormes.',
    tip: 'Las malas hierbas se van al cosechar su fila, columna o cuadro.',
    scene: () => prado('var(--t1)', 'color-mix(in srgb, var(--t1) 65%, #2b4d00)') + rep(9, i => `<g transform="translate(${20 + i * 45} ${128 + (i % 2) * 8})">${HIERBA}</g>`),
    decos: [HIERBA, FLOR('#FFD43B'), `<path d="M0 -16 V14 M-12 -6 H12" stroke="#8B5A2B" stroke-width="3"/><circle cy="-18" r="6" fill="#FFE8CC"/>`, FLOR('#B197FC')],
    landmark: ['El espantapájaros', `<path d="M0 -12 V20 M-16 -2 H16" stroke="#8B5A2B" stroke-width="3"/><circle cy="-16" r="7" fill="#FFE8CC"/><path d="M-9 -20 h18 l-3 -6 h-12z" fill="#E8B96A"/><rect x="-8" y="-6" width="16" height="12" fill="#E03131"/>`] },
  { name: 'Los Bancales Grandes', c: '#2B8A3E', theme: ['#40C057', '#FF922B', '#FFFFFF'], news: 'piezas grandes',
    intro: 'Aquí la tierra es generosa y los semilleros también: llegan piezas grandes, de cinco flores en fila, cuadrados de 3×3 y alguna con flores sueltas en diagonal. Deja sitio para ellas.',
    mid: 'Dentro del invernadero, una caracola llamada Babita mordisquea una hoja: «Las piezas grandes necesitan huecos grandes. No lo llenes todo de piececitas».',
    outro: 'Babita te cuenta que una bolsa de semillas rodó colina arriba, hasta la rocalla.',
    tip: 'Llegan piezas grandes: guarda huecos amplios.',
    scene: () => prado('var(--t1)', 'color-mix(in srgb, var(--t1) 70%, #1b4d1b)') + `<g transform="translate(200 70)"><path d="M-70 50 V0 Q0 -50 70 0 V50z" fill="#fff" opacity=".7"/><path d="M-35 50 V-20 M0 50 V-28 M35 50 V-20" stroke="var(--t1)" stroke-width="2"/></g>` + bancales('var(--t2)'),
    decos: [FLOR('var(--t2)'), `<path d="M-10 8 a10 10 0 0 1 20 0z" fill="#C49A7A"/><path d="M-2 8 Q6 -10 10 4" stroke="#868E96" stroke-width="2" fill="none"/>`, REGADERA, FLOR('#FF6B6B')],
    landmark: ['El invernadero', `<path d="M-22 16 V0 Q0 -24 22 0 V16z" fill="#fff" opacity=".85"/><path d="M-11 16 V-10 M0 16 V-12 M11 16 V-10" stroke="var(--t1)" stroke-width="2"/>`] },
  { name: 'La Rocalla', c: '#868E96', theme: ['#ADB5BD', '#F783AC', '#495057'], news: 'piedras',
    intro: 'Entre las rocas hay piedras incrustadas en la tierra. Una piedra necesita dos cosechas: con la primera se agrieta y queda una mala hierba; con la segunda, desaparece.',
    mid: 'Un erizo que dormía bajo una piedra bosteza: «¿Ya es primavera? Pues cosecha dos veces, que estas piedras son tozudas».',
    outro: 'Tras la última piedra brota un girasol diminuto que señala hacia un campo dorado.',
    tip: 'Las piedras necesitan dos cosechas para desaparecer.',
    scene: () => prado('var(--t1)', 'color-mix(in srgb, var(--t1) 70%, #343a40)') + rep(7, i => `<g transform="translate(${30 + i * 58} ${126 + (i % 3) * 6}) scale(${1.4 + (i % 2) * .6})">${ROCA}</g>`) + `<g transform="translate(200 80) scale(1.6)"><rect x="-14" y="0" width="28" height="12" rx="3" fill="#CED4DA"/><path d="M0 0 V-14" stroke="#74C0FC" stroke-width="3"/><circle cy="-16" r="4" fill="#74C0FC"/></g>`,
    decos: [ROCA, FLOR('var(--t2)'), `<ellipse rx="11" ry="8" fill="#8B5A2B"/><path d="M-11 -2 l-4 -6 M-6 -7 l-2 -7 M0 -8 l0 -7 M6 -7 l2 -7" stroke="#5C3D1E" stroke-width="2"/><circle cx="8" cy="-1" r="1.5" fill="#333"/>`, HIERBA],
    landmark: ['La fuente de piedra', `<rect x="-18" y="2" width="36" height="14" rx="4" fill="#CED4DA"/><rect x="-3" y="-14" width="6" height="16" fill="#ADB5BD"/><path d="M0 -14 q-10 -6 -14 8 M0 -14 q10 -6 14 8" stroke="#74C0FC" stroke-width="2.5" fill="none"/>`] },
  { name: 'El Campo de Girasoles', c: '#FAB005', theme: ['#FFD43B', '#FF922B', '#8B5A2B'], news: 'flores doradas y puntos',
    intro: 'En el campo hay casillas con una flor dorada. Si plantas encima y cosechas esa línea, ganas 25 puntos extra. Aquí muchas metas son de puntos: cada flor plantada suma 1, y cosechar varias líneas a la vez suma mucho más.',
    mid: 'Los girasoles giran la cabeza para mirarte. Lunares susurra: «Dicen que las flores doradas dan suerte… y puntos».',
    outro: 'El sol de mediodía empieza a apretar. Lunares se pone un sombrerito: toca darse prisa.',
    tip: 'Cosecha las flores doradas para sumar 25 puntos extra.',
    scene: () => prado('var(--t1)', 'color-mix(in srgb, var(--t1) 60%, #8B5A2B)') + rep(8, i => `<g transform="translate(${25 + i * 50} ${108 + (i % 2) * 10}) scale(1.5)">${GIRASOL}</g>`),
    decos: [GIRASOL, FLOR('#FF922B'), `<path d="M0 -9 L2.4 -2.4 L9 0 L2.4 2.4 L0 9 L-2.4 2.4 L-9 0 L-2.4 -2.4z" fill="#FFD43B"/>`, `<circle r="9" fill="#FFD43B"/><circle r="4" fill="#FF922B"/>`],
    landmark: ['El girasol gigante', `<path d="M0 20 V-4" stroke="#2F9E44" stroke-width="4"/>${rep(12, i => `<ellipse cx="${(Math.cos(i * .52) * 12).toFixed(1)}" cy="${(Math.sin(i * .52) * 12 - 10).toFixed(1)}" rx="5" ry="5" fill="#FCC419"/>`)}<circle cy="-10" r="9" fill="#8B5A2B"/>`] },
  { name: 'La Huerta del Mediodía', c: '#F76707', theme: ['#FFA94D', '#FFD43B', '#2F9E44'], news: 'reloj de sol',
    intro: 'A mediodía el sol seca la tierra muy deprisa. Aquí todos los niveles tienen cuenta atrás: cumple la meta antes de que el reloj llegue a cero. Tranquila: el reloj se para cuando abres una ventana.',
    mid: 'El tomate más gordo de la huerta te da un consejo: «No pienses tanto cada pieza. Planta, cosecha y sigue».',
    outro: 'Cae la tarde y huele a rosas. Más allá de la huerta hay un rosal que parece encantado.',
    tip: 'Hay cuenta atrás: planta sin pararte demasiado.',
    scene: () => `<circle cx="320" cy="44" r="28" fill="var(--t2)"/>` + prado('var(--t1)', 'color-mix(in srgb, var(--t1) 70%, #7a3b00)') + rep(6, i => `<g transform="translate(${30 + i * 68} 128)"><path d="M0 10 V-10" stroke="#2F9E44" stroke-width="3"/><circle cx="-5" cy="-4" r="6" fill="#FF6B6B"/><circle cx="6" cy="2" r="5" fill="#FF6B6B"/></g>`),
    decos: [`<circle r="8" fill="#FF6B6B"/><path d="M-4 -8 l4 3 l4 -3" stroke="#2F9E44" stroke-width="2" fill="none"/>`, REGADERA, `<circle r="9" fill="#FFD43B"/><path d="M0 -14 V-11 M0 11 V14 M-14 0 H-11 M11 0 H14" stroke="#FFD43B" stroke-width="2"/>`, FLOR('#FF922B')],
    landmark: ['El reloj de sol', `<ellipse cy="12" rx="20" ry="7" fill="#CED4DA"/><path d="M0 12 L12 -10 L12 12z" fill="#868E96"/>`] },
  { name: 'El Rosal Encantado', c: '#E64980', theme: ['#F783AC', '#C2255C', '#FFFFFF'], news: 'ramos (dos líneas a la vez)',
    intro: 'Las rosas solo despiertan con ramos: cosechar dos o más líneas con una sola pieza. En estos niveles la meta es hacer ramos. Prepara dos líneas casi llenas y ciérralas a la vez.',
    mid: 'Una rosa abre los pétalos y habla: «Llevo cien primaveras esperando a alguien que plante con tanto cariño».',
    outro: 'Las rosas os señalan un estanque donde, dicen, flota la última bolsa de semillas.',
    tip: 'Haz ramos: cosecha dos líneas o más con una sola pieza.',
    scene: () => prado('var(--t1)', 'color-mix(in srgb, var(--t1) 50%, #2b1b2b)') + `<path d="M120 140 V70 Q200 -10 280 70 V140" stroke="#2F9E44" stroke-width="8" fill="none"/>` + rep(9, i => `<circle cx="${130 + Math.cos(Math.PI - i * .39) * 75 + 70}" cy="${75 - Math.sin(i * .39) * 60}" r="8" fill="var(--t2)"/>`),
    decos: [ROSA('var(--t2)'), ROSA('#fff'), FLOR('var(--t1)'), `<path d="M0 10 C-14 0 -10 -12 0 -4 C10 -12 14 0 0 10z" fill="var(--t2)"/>`],
    landmark: ['El arco de rosas', `<path d="M-16 18 V0 Q0 -24 16 0 V18" stroke="#2F9E44" stroke-width="4" fill="none"/>${rep(5, i => `<circle cx="${(-16 + i * 8)}" cy="${[0, -12, -16, -12, 0][i]}" r="4" fill="var(--t2)"/>`)}`] },
  { name: 'El Estanque de los Nenúfares', c: '#1C7ED6', theme: ['#74C0FC', '#40C057', '#FFFFFF'], news: 'charcas',
    intro: 'Junto al estanque hay charcas en algunas casillas. No se puede plantar en ellas, pero cuentan como llenas: una línea con charca se cosecha cuando completas el resto. La charca se queda.',
    mid: 'La rana Ramona salta de nenúfar en nenúfar: «¡Las charcas te ayudan! Son huecos que ya están llenos».',
    outro: 'Ramona os lleva hasta una selva de enredaderas. Allí está la última bolsa de semillas, atrapada entre ramas.',
    tip: 'Las charcas cuentan como llenas: aprovéchalas.',
    scene: () => prado('var(--t3)', 'color-mix(in srgb, var(--t2) 70%, #1b4d1b)') + `<ellipse cx="200" cy="138" rx="170" ry="22" fill="var(--t1)"/>` + rep(5, i => `<g transform="translate(${80 + i * 60} ${134 + (i % 2) * 6})">${NENUFAR}</g>`) + `<g transform="translate(200 40)"><path d="M-60 60 Q0 20 60 60" stroke="#8B5A2B" stroke-width="6" fill="none"/></g>`,
    decos: [NENUFAR, `<ellipse rx="10" ry="8" fill="#40C057"/><circle cx="-5" cy="-7" r="4" fill="#40C057"/><circle cx="5" cy="-7" r="4" fill="#40C057"/><circle cx="-5" cy="-7" r="1.6" fill="#333"/><circle cx="5" cy="-7" r="1.6" fill="#333"/>`, `<path d="M-12 0 q6 -6 12 0 t12 0" stroke="var(--t1)" stroke-width="3" fill="none"/>`, FLOR('#FFA8C5')],
    landmark: ['El puente', `<path d="M-24 14 Q0 -12 24 14" stroke="#8B5A2B" stroke-width="5" fill="none"/><path d="M-16 6 V-4 M0 0 V-10 M16 6 V-4" stroke="#8B5A2B" stroke-width="2.5"/><ellipse cy="18" rx="26" ry="4" fill="var(--t1)"/>`] },
  { name: 'La Selva de Enredaderas', c: '#2B8A3E', theme: ['#37B24D', '#A9E34B', '#1B4D1B'], news: 'hierbas que crecen',
    intro: 'En la selva, las enredaderas no paran de crecer: si plantas varias piezas seguidas sin cosechar ninguna línea, brota una mala hierba nueva en una casilla libre. ¡Cosecha a menudo para que no se extiendan!',
    mid: 'Un viejo árbol cruje: «Las enredaderas se aburren cuando cosechas. Si te despistas, se ponen a crecer».',
    outro: 'La bolsa de semillas está a salvo. Con todas reunidas, la abuela Rosa anuncia la Fiesta de las Flores.',
    tip: 'Si plantas varias piezas seguidas sin cosechar, brota una mala hierba.',
    scene: () => `<path d="M0 128 Q200 108 400 128 V160 H0Z" fill="var(--t3)"/>` + rep(8, i => `<path d="M${20 + i * 52} 0 Q${40 + i * 52} 50 ${20 + i * 52} 100" stroke="var(--t1)" stroke-width="5" fill="none"/><circle cx="${32 + i * 52}" cy="${40 + (i % 3) * 18}" r="6" fill="var(--t2)"/>`) + rep(9, i => `<g transform="translate(${20 + i * 45} 132)">${HIERBA}</g>`),
    decos: [HIERBA, `<path d="M0 14 Q-12 0 0 -14 Q12 0 0 14z" fill="var(--t2)"/>`, `<path d="M-14 12 Q0 -20 14 12" stroke="var(--t1)" stroke-width="3" fill="none"/>`, FLOR('#FF8787')],
    landmark: ['El árbol viejo', `<rect x="-5" y="-2" width="10" height="20" fill="#8B5A2B"/><circle cy="-12" r="16" fill="var(--t1)"/><circle cx="-10" cy="-4" r="9" fill="var(--t1)"/><circle cx="10" cy="-4" r="9" fill="var(--t1)"/>`] },
  { name: 'La Fiesta de las Flores', c: '#F06595', theme: ['#FF8FAB', '#FFD43B', '#74C0FC'], news: 'todo junto',
    intro: 'Todo el pueblo prepara la Fiesta de las Flores en el jardín grande. Aquí se juntan todas las reglas: hierbas, piedras, charcas, flores doradas, ramos y reloj. ¡Es el último jardín!',
    mid: 'Babita, Ramona y el erizo cuelgan farolillos. Lunares no para de revolotear: «¡Ya casi está! ¡Qué nervios!».',
    outro: 'Plantas la última fila y el jardín entero florece a la vez. La abuela Rosa te da un abrazo, Lunares baila en tu hombro y todo el pueblo aplaude bajo los farolillos. ¡Fin de la historia!',
    scene: () => prado('var(--t1)', 'var(--t2)') + rep(10, i => `<circle cx="${20 + i * 40}" cy="${30 + (i % 2) * 8}" r="6" fill="${['#FF6B6B', '#FFD43B', '#4C8DFF', '#51CF66'][i % 4]}"/>`) + `<path d="M0 26 Q100 46 200 30 T400 34" stroke="#8B5A2B" stroke-width="1.5" fill="none"/>` + bancales('#FF6B6B'),
    decos: [FLOR('var(--t1)'), FLOR('var(--t2)'), `<circle r="7" fill="var(--t3)"/><path d="M0 -7 v-8" stroke="#8B5A2B"/>`, ROSA('#FF6B6B')],
    landmark: ['El quiosco', `<rect x="-18" y="0" width="36" height="16" fill="#fff"/><path d="M-24 0 L0 -20 L24 0z" fill="var(--t1)"/><path d="M-14 0 V16 M14 0 V16" stroke="var(--t2)" stroke-width="3"/>`] },
  { name: 'Jardines sin Fin', c: '#AE3EC9', theme: ['#DA77F2', '#FFD43B', '#FFF0F6'],
    intro: 'La fiesta terminó, pero las semillas no se acaban nunca. Jardines sin fin, con todas las reglas mezcladas, para quien quiera seguir plantando.',
    scene: () => rep(30, i => `<circle cx="${(i * 97) % 400}" cy="${(i * 53) % 110 + 6}" r="${1.5 + i % 3}" fill="${['#FF8FAB', '#FFD43B', '#74C0FC', '#69DB7C', '#fff'][i % 5]}"/>`) + prado('var(--t1)', 'color-mix(in srgb, var(--t1) 60%, #2b1b3b)'),
    decos: [FLOR('#FF8FAB'), FLOR('#74C0FC'), FLOR('#FFD43B'), GIRASOL], landmark: ['', ''] },
];
const sceneSVG = (w, extra = '') => `<svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice">${WORLD_DATA[w].scene()}${extra}</svg>`;
// Lunares, la mariquita (misma estructura que usan las animaciones del armazón: <g class="gust"><g>…</g></g>)
const MASCOT = away => `<g class="gust${away ? ' away' : ''}"><g>` +
  `<ellipse cx="-14" cy="-6" rx="9" ry="6" fill="#fff" opacity=".6" transform="rotate(-25 -14 -6)"/><ellipse cx="14" cy="-6" rx="9" ry="6" fill="#fff" opacity=".6" transform="rotate(25 14 -6)"/>` +
  `<circle cx="0" cy="-14" r="9" fill="#1B1F3B"/><path d="M-4 -22 q-4 -6 -8 -6 M4 -22 q4 -6 8 -6" stroke="#1B1F3B" stroke-width="2" fill="none" stroke-linecap="round"/>` +
  `<circle cx="0" cy="4" r="18" fill="#F03E3E" stroke="#fff" stroke-width="3"/><path d="M0 -14 V22" stroke="#1B1F3B" stroke-width="2"/>` +
  `<circle cx="-8" cy="-2" r="3.5" fill="#1B1F3B"/><circle cx="8" cy="-2" r="3.5" fill="#1B1F3B"/><circle cx="-9" cy="11" r="3" fill="#1B1F3B"/><circle cx="9" cy="11" r="3" fill="#1B1F3B"/>` +
  `<circle cx="-3.5" cy="-15" r="2.4" fill="#fff"/><circle cx="3.5" cy="-15" r="2.4" fill="#fff"/><circle cx="-3.5" cy="-14.5" r="1.2" fill="#1B1F3B"/><circle cx="3.5" cy="-14.5" r="1.2" fill="#1B1F3B"/>` +
  `<path d="M-3 -9 q3 3 6 0" stroke="#FF8FAB" stroke-width="1.6" fill="none" stroke-linecap="round"/></g></g>`;
if (typeof module !== 'undefined') module.exports = { WORLD_DATA, sceneSVG, MASCOT };
