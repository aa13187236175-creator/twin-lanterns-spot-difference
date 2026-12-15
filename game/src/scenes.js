// Scene painters for Twin Lanterns. Each painter draws one picture in panel
// coordinates (588 x 470). `changed` is the set of difference ids to apply:
// empty for the left picture, every id for the right one, so the two pictures
// differ in exactly the listed spots. A seeded generator keeps the scattered
// detail (stars, waves, flowers) identical in both pictures, and the shared
// clock `t` keeps the gentle animation in step.

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ellipse(c, x, y, rx, ry, fill) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function rect(c, x, y, w, h, fill) {
  if (fill) c.fillStyle = fill;
  c.fillRect(x, y, w, h);
}
function rrect(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function stroke(c, pts, color, width) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round';
  c.stroke();
}
function grad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}
function cloud(c, x, y, s, color) {
  ellipse(c, x, y, 34 * s, 15 * s, color);
  ellipse(c, x - 24 * s, y + 5 * s, 24 * s, 11 * s, color);
  ellipse(c, x + 26 * s, y + 5 * s, 26 * s, 12 * s, color);
  ellipse(c, x + 2 * s, y - 9 * s, 24 * s, 13 * s, color);
}
function gull(c, x, y, s, color) {
  stroke(c, [[x - 13 * s, y], [x - 4 * s, y - 6 * s], [x, y]], color, 2.4 * s);
  stroke(c, [[x, y], [x + 4 * s, y - 6 * s], [x + 13 * s, y]], color, 2.4 * s);
}
function star(c, x, y, r, color) {
  poly(c, [[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28],
           [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]], color);
}
function cat(c, x, y, s, body, opts = {}) {
  ellipse(c, x, y, 20 * s, 13 * s, body);                       // body
  circle(c, x + 16 * s, y - 10 * s, 10 * s, body);              // head
  poly(c, [[x + 8 * s, y - 17 * s], [x + 11 * s, y - 26 * s], [x + 15 * s, y - 18 * s]], body);
  poly(c, [[x + 18 * s, y - 18 * s], [x + 23 * s, y - 26 * s], [x + 25 * s, y - 16 * s]], body);
  stroke(c, [[x - 18 * s, y - 2 * s], [x - 30 * s, y - 12 * s], [x - 28 * s, y - 24 * s]], body, 5 * s); // tail
  if (opts.eyes === 'closed') {
    stroke(c, [[x + 11 * s, y - 10 * s], [x + 15 * s, y - 8 * s]], '#2b2135', 1.8 * s);
    stroke(c, [[x + 19 * s, y - 10 * s], [x + 23 * s, y - 8 * s]], '#2b2135', 1.8 * s);
  } else {
    circle(c, x + 13 * s, y - 11 * s, 1.8 * s, '#2b2135');
    circle(c, x + 21 * s, y - 11 * s, 1.8 * s, '#2b2135');
  }
  if (opts.fish) {
    ellipse(c, x + 34 * s, y + 6 * s, 11 * s, 5 * s, '#9fd8e8');
    poly(c, [[x + 44 * s, y + 6 * s], [x + 52 * s, y], [x + 52 * s, y + 12 * s]], '#6fb7cc');
    circle(c, x + 28 * s, y + 4 * s, 1.6 * s, '#20404d');
  }
}

/* ---------------- Level 1: Harbor Dawn ---------------- */

function drawHarbor(c, changed, t) {
  rect(c, 0, 0, 588, 470, grad(c, 0, 470, [[0, '#2e3a67'], [0.42, '#7a5a8c'], [0.62, '#e8907c'], [0.66, '#f7c873']]));
  // sun low on the horizon, with a soft halo
  circle(c, 330, 292, 74, 'rgba(255,214,140,0.25)');
  circle(c, 330, 292, 46, '#ffd98c');
  circle(c, 330, 292, 38, '#ffe9b0');
  cloud(c, 96, 128, 1.0, 'rgba(255,205,190,0.75)');
  cloud(c, 430, 66, 0.8, 'rgba(240,190,205,0.7)');
  cloud(c, 250, 44, 0.62, 'rgba(220,180,215,0.6)');
  // gulls (difference: one extra)
  gull(c, 116, 66, 1, '#f4e3d8'); gull(c, 158, 86, 0.8, '#f4e3d8'); gull(c, 196, 58, 0.9, '#e8d5e0');
  if (changed.has('birds')) gull(c, 146, 52, 0.85, '#fff2e2');
  gull(c, 452, 128, 0.75, '#e8d5e0');

  // distant headland
  poly(c, [[0, 300], [90, 262], [190, 292], [260, 306], [0, 306]], '#4a4470');
  // harbour houses on the left shore
  const houses = [[18, 238, 52, 62, '#8c5a6b'], [76, 252, 46, 48, '#6b5a8c'], [128, 262, 40, 38, '#7c6a5a']];
  for (const [x, y, w, h, col] of houses) {
    rect(c, x, y, w, h, col);
    poly(c, [[x - 4, y], [x + w / 2, y - 20], [x + w + 4, y]], '#3d3358');
  }
  // windows; one of them is a difference (lit / dark)
  const wins = [[30, 254], [52, 254], [30, 276], [88, 266], [140, 274], [152, 274]];
  for (const [x, y] of wins) rect(c, x, y, 9, 12, '#ffd98c');
  rect(c, 74, 246, 13, 16, changed.has('window') ? '#3a3350' : '#ffe9a8');
  stroke(c, [[80.5, 246], [80.5, 262]], '#3d3358', 2);

  // sea
  rect(c, 0, 306, 588, 164, grad(c, 306, 470, [[0, '#e8a37c'], [0.25, '#7a6a9c'], [1, '#33406e']]));
  const rnd = seeded(41);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * 588, y = 314 + rnd() * 148, w = 8 + rnd() * 26;
    const shimmer = 0.25 + 0.2 * Math.sin(t * 1.6 + i * 1.7);
    rect(c, x, y, w, 2.4, `rgba(255,220,170,${shimmer.toFixed(3)})`);
  }
  // sun path on the water
  for (let i = 0; i < 14; i++) {
    const y = 312 + i * 11, w = 26 + i * 7 + 8 * Math.sin(t * 2 + i);
    rect(c, 330 - w / 2, y, w, 3.4, 'rgba(255,214,140,0.5)');
  }

  // big sailing boat (difference: sail stripe)
  const bx = 318, by = 318;
  stroke(c, [[bx, by - 168], [bx, by]], '#4a3428', 5);
  poly(c, [[bx + 4, by - 162], [bx + 4, by - 26], [bx + 74, by - 26]], '#fdf3e0');
  poly(c, [[bx - 4, by - 150], [bx - 4, by - 26], [bx - 58, by - 26]], '#f6e3c8');
  if (!changed.has('sail')) {
    poly(c, [[bx + 4, by - 104], [bx + 4, by - 78], [bx + 44, by - 78]], '#2a9d8f');
  } else {
    poly(c, [[bx + 4, by - 104], [bx + 4, by - 78], [bx + 44, by - 78]], '#e76f51');
  }
  poly(c, [[bx - 72, by], [bx + 84, by], [bx + 62, by + 30], [bx - 48, by + 30]], '#7c4a3a');
  rect(c, bx - 72, by - 6, 156, 8, '#96604a');
  circle(c, bx - 30, by + 14, 6, '#ffd98c'); circle(c, bx, by + 14, 6, '#ffd98c'); circle(c, bx + 30, by + 14, 6, '#ffd98c');
  ellipse(c, bx, by + 44, 84, 7, 'rgba(255,220,180,0.35)');

  // small fishing boat (difference: flag colour)
  const sx = 196, sy = 356;
  stroke(c, [[sx, sy - 62], [sx, sy]], '#4a3428', 4);
  poly(c, [[sx, sy - 62], [sx + 26, sy - 52], [sx, sy - 42]],
       changed.has('flag') ? '#2a9d8f' : '#e63950');
  poly(c, [[sx - 44, sy], [sx + 48, sy], [sx + 34, sy + 20], [sx - 30, sy + 20]], '#3f6d8e');
  rect(c, sx - 44, sy - 5, 92, 7, '#5a8cae');
  ellipse(c, sx, sy + 30, 52, 5, 'rgba(255,220,180,0.3)');

  // lighthouse on its rock (difference: lamp colour and beam)
  poly(c, [[462, 470], [486, 372], [540, 372], [572, 470]], '#3d3358');
  poly(c, [[492, 372], [500, 150], [528, 150], [536, 372]], '#f2ead8');
  poly(c, [[497, 300], [499, 252], [529, 252], [531, 300]], '#d64550');
  poly(c, [[500, 212], [501, 176], [527, 176], [528, 212]], '#d64550');
  rect(c, 494, 138, 40, 12, '#3d3358');
  rect(c, 500, 108, 28, 32, '#2b2440');
  if (changed.has('lamp')) {
    circle(c, 514, 124, 10, '#7fe0d4');
    poly(c, [[500, 116], [392, 78], [392, 140], [500, 134]], 'rgba(127,224,212,0.20)');
  } else {
    circle(c, 514, 124, 10, '#ffd166');
    poly(c, [[500, 116], [392, 78], [392, 140], [500, 134]], 'rgba(255,209,102,0.22)');
  }
  poly(c, [[496, 108], [514, 84], [532, 108]], '#d64550');
  rect(c, 507, 322, 14, 24, '#3d3358');

  // buoy (difference: stripes)
  const bob = Math.sin(t * 1.8) * 3;
  poly(c, [[436, 392 + bob], [468, 392 + bob], [460, 352 + bob], [444, 352 + bob]], '#e63950');
  if (!changed.has('buoy')) {
    rect(c, 441, 366 + bob, 22, 9, '#fdf3e0');
    rect(c, 438, 380 + bob, 28, 8, '#fdf3e0');
  }
  circle(c, 452, 344 + bob, 6, '#ffd166');
  stroke(c, [[452, 350 + bob], [452, 356 + bob]], '#7c4a3a', 4);
  ellipse(c, 452, 398 + bob, 30, 5, 'rgba(255,220,180,0.35)');

  // wooden dock with crates, rope and the cat (difference: its fish)
  rect(c, 0, 424, 250, 12, '#6b4a35');
  for (let x = 6; x < 250; x += 30) rect(c, x, 424, 3, 46, '#573b2a');
  rect(c, 176, 392, 34, 32, '#96604a'); rect(c, 182, 364, 28, 28, '#a9714f');
  stroke(c, [[176, 392], [210, 424]], '#7c4a3a', 3); stroke(c, [[210, 392], [176, 424]], '#7c4a3a', 3);
  ellipse(c, 44, 418, 20, 6, '#c9a876'); ellipse(c, 44, 418, 12, 3.6, '#a98a5c');
  cat(c, 116, 408, 1, '#e8e3da', { fish: !changed.has('cat') });
}

/* ---------------- Level 2: Night Market ---------------- */

function lantern(c, x, y, r, color, glow) {
  circle(c, x, y, r * 2.1, glow);
  ellipse(c, x, y, r * 0.82, r, color);
  stroke(c, [[x - r * 0.45, y - r * 0.88], [x - r * 0.45, y + r * 0.88]], 'rgba(60,30,40,0.35)', 2);
  stroke(c, [[x + r * 0.45, y - r * 0.88], [x + r * 0.45, y + r * 0.88]], 'rgba(60,30,40,0.35)', 2);
  rect(c, x - r * 0.4, y - r - 5, r * 0.8, 6, '#8c6a2f');
  stroke(c, [[x, y + r], [x, y + r + 14]], '#e8b64c', 3);
}
function stall(c, x, y, w, awning, body) {
  rect(c, x, y, w, 150, body);
  for (let i = 0; i < 6; i++) {
    poly(c, [[x - 8 + i * (w + 16) / 6, y - 34], [x - 8 + (i + 1) * (w + 16) / 6, y - 34],
             [x - 2 + (i + 1) * (w + 16) / 6, y], [x - 2 + i * (w + 16) / 6, y]],
         i % 2 ? awning : '#fdf3e0');
  }
  rect(c, x - 6, y + 96, w + 12, 12, '#6b4a35');
}

function drawMarket(c, changed, t) {
  rect(c, 0, 0, 588, 470, grad(c, 0, 470, [[0, '#1d1b3d'], [0.55, '#3d2a5c'], [1, '#5c3358']]));
  const rnd = seeded(97);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * 588, y = rnd() * 210;
    circle(c, x, y, 1 + rnd() * 1.6, `rgba(255,244,214,${(0.35 + rnd() * 0.6).toFixed(2)})`);
  }
  // moon (difference: an extra star beside it)
  circle(c, 516, 62, 30, '#f7e8b8');
  circle(c, 500, 52, 26, '#241f47');
  if (changed.has('moon')) star(c, 486, 96, 11, '#ffe9a8');
  star(c, 452, 40, 7, '#ffe9a8'); star(c, 60, 44, 6, '#ffe9a8');

  // rooftops behind the stalls
  poly(c, [[0, 210], [70, 158], [150, 210]], '#2b2448');
  poly(c, [[120, 216], [220, 150], [330, 216]], '#332a52');
  poly(c, [[400, 214], [490, 156], [588, 214]], '#2b2448');
  for (const [x, y] of [[52, 196], [196, 196], [250, 206], [468, 198], [528, 206]]) {
    rect(c, x, y, 12, 15, '#ffd98c');
  }

  // string lights across the top (difference: one bulb dark)
  const bulbs = [];
  for (let i = 0; i <= 10; i++) {
    const x = 24 + i * 54, y = 34 + Math.sin(i / 10 * Math.PI) * 34;
    bulbs.push([x, y]);
  }
  stroke(c, bulbs, 'rgba(20,16,40,0.8)', 2.4);
  const bulbCols = ['#ffd166', '#ff8fa3', '#7fe0d4', '#ffb36b'];
  bulbs.forEach(([x, y], i) => {
    const dark = changed.has('bulb') && i === 4;
    if (!dark) circle(c, x, y + 8, 13, 'rgba(255,209,102,0.22)');
    circle(c, x, y + 8, 5.5, dark ? '#4a4468' : bulbCols[i % 4]);
  });

  // hanging lanterns (difference: one changes colour)
  const sway = Math.sin(t * 1.3) * 3;
  stroke(c, [[118, 40], [118 + sway, 74]], '#171230', 2.4);
  lantern(c, 118 + sway, 100, 24,
          changed.has('lantern') ? '#ff8fa3' : '#2ec4b6',
          changed.has('lantern') ? 'rgba(255,143,163,0.20)' : 'rgba(46,196,182,0.20)');
  stroke(c, [[330, 30], [330 - sway, 58]], '#171230', 2.4);
  lantern(c, 330 - sway, 82, 20, '#ffb36b', 'rgba(255,179,107,0.20)');
  stroke(c, [[470, 96], [470 + sway, 122]], '#171230', 2.4);
  lantern(c, 470 + sway, 144, 18, '#ff6b7a', 'rgba(255,107,122,0.20)');

  // three stalls
  stall(c, 26, 238, 168, '#d64550', '#4a3560');
  stall(c, 222, 226, 168, '#2a9d8f', '#42305c');
  stall(c, 418, 238, 152, '#e8a13c', '#4a3560');

  // centre stall sign (difference: circle glyph becomes a diamond)
  rrect(c, 272, 128, 68, 46, 8, '#fdf3e0');
  stroke(c, [[306, 128], [306, 110]], '#171230', 3);
  if (changed.has('sign')) {
    poly(c, [[306, 136], [322, 151], [306, 166], [290, 151]], '#d64550');
  } else {
    circle(c, 306, 151, 14, '#d64550');
    circle(c, 306, 151, 6, '#fdf3e0');
  }

  // left stall: steamer baskets and steam (difference: steam curls)
  for (let i = 0; i < 3; i++) {
    ellipse(c, 104, 322 - i * 20, 44, 13, '#c9a876');
    rect(c, 60, 322 - i * 20, 88, 12, '#b8935c');
  }
  ellipse(c, 104, 282, 44, 12, '#dcbc8a');
  const curls = changed.has('steam') ? [82] : [80, 104, 128];
  for (const x of curls) {
    const wob = Math.sin(t * 2 + x) * 4;
    stroke(c, [[x, 268], [x + 9 + wob, 254], [x - 7 + wob, 242], [x + 3, 232]],
           'rgba(255,248,235,0.75)', 4);
  }
  // dumplings on a plate (difference: one fewer)
  ellipse(c, 150, 372, 40, 10, '#e8e3da');
  const dumplings = changed.has('dumpling') ? [[132, 360], [152, 356]] : [[128, 360], [148, 355], [168, 360]];
  for (const [x, y] of dumplings) {
    ellipse(c, x, y, 13, 9, '#fdf6e3');
    stroke(c, [[x - 8, y - 5], [x, y - 9], [x + 8, y - 5]], '#e3cfa3', 2.4);
  }
  circle(c, 52, 356, 15, '#ff8fa3'); circle(c, 52, 356, 9, '#ffb3c1'); // a sweet bun stack
  circle(c, 52, 336, 12, '#ffd6a5');

  // centre stall: jars and bottles
  for (const [x, col] of [[248, '#7fe0d4'], [282, '#ffb36b'], [316, '#ff8fa3'], [350, '#a8e063']]) {
    rrect(c, x, 288, 24, 40, 6, col);
    rect(c, x + 6, 278, 12, 12, '#6b4a35');
  }
  // umbrella over the right stall (difference: stripe colour)
  stroke(c, [[392, 268], [392, 196]], '#4a3428', 4);
  for (let i = 0; i < 5; i++) {
    const a0 = Math.PI + i * Math.PI / 5, a1 = Math.PI + (i + 1) * Math.PI / 5;
    poly(c, [[392, 196], [392 + Math.cos(a0) * 72, 196 + Math.sin(a0) * 40],
             [392 + Math.cos(a1) * 72, 196 + Math.sin(a1) * 40]],
         i % 2 ? '#fdf3e0' : (changed.has('umbrella') ? '#2a9d8f' : '#d64550'));
  }
  circle(c, 392, 192, 5, '#e8b64c');

  // right stall: spice jars (difference: one jar missing)
  const jarCols = ['#e76f51', '#e8a13c', '#a8e063'];
  jarCols.forEach((col, i) => {
    if (changed.has('jars') && i === 1) return;
    const x = 428 + i * 40;
    rrect(c, x, 296, 30, 42, 7, '#e8e3da');
    ellipse(c, x + 15, 300, 15, 7, col);
    rect(c, x + 4, 318, 22, 12, col);
  });
  // hanging dried peppers
  for (let i = 0; i < 4; i++) {
    ellipse(c, 540, 262 + i * 18, 6, 11, '#d64550');
  }
  stroke(c, [[540, 246], [540, 330]], '#3f6d4e', 2.4);

  // ground, rug, stools and the cat (difference: eyes open / shut)
  rect(c, 0, 392, 588, 78, '#2e2350');
  poly(c, [[60, 470], [150, 404], [440, 404], [530, 470]], '#7c3a5c');
  poly(c, [[110, 470], [185, 420], [405, 420], [480, 470]], '#96604a');
  for (const x of [206, 386]) {
    rect(c, x, 404, 34, 10, '#96604a'); rect(c, x + 4, 414, 6, 26, '#6b4a35'); rect(c, x + 24, 414, 6, 26, '#6b4a35');
  }
  cat(c, 492, 424, 0.95, '#6b5f8f', { eyes: changed.has('cat') ? 'open' : 'closed' });
  circle(c, 492, 424, 0.1, '#000'); // keep the cat's silhouette anchored
}

/* ---------------- Level 3: Observatory Garden ---------------- */

function drawGarden(c, changed, t) {
  rect(c, 0, 0, 588, 470, grad(c, 0, 470, [[0, '#141a3d'], [0.6, '#2c2a5c'], [1, '#3d3568']]));
  const rnd = seeded(1234);
  for (let i = 0; i < 130; i++) {
    const x = rnd() * 588, y = rnd() * 300, r = 0.8 + rnd() * 1.8;
    const tw = 0.45 + 0.4 * Math.sin(t * 2 + i * 2.3);
    circle(c, x, y, r, `rgba(255,246,220,${tw.toFixed(2)})`);
  }
  // moon (difference: phase)
  circle(c, 84, 70, 34, '#f7e8b8');
  if (changed.has('moon')) {
    circle(c, 68, 60, 30, '#1a1f47');
  } else {
    circle(c, 96, 62, 6, 'rgba(220,200,150,0.7)');
    circle(c, 74, 84, 4.5, 'rgba(220,200,150,0.7)');
  }
  // ringed planet (difference: ring gone)
  circle(c, 470, 84, 26, '#e8a37c');
  stroke(c, [[448, 74], [492, 74]], 'rgba(180,110,80,0.6)', 5);
  stroke(c, [[446, 92], [494, 92]], 'rgba(180,110,80,0.45)', 4);
  if (!changed.has('planet')) {
    c.beginPath(); c.ellipse(470, 86, 52, 13, -0.28, 0, Math.PI * 2);
    c.strokeStyle = '#ffd98c'; c.lineWidth = 6; c.stroke();
    c.beginPath(); c.ellipse(470, 86, 52, 13, -0.28, Math.PI * 0.95, Math.PI * 1.95);
    c.strokeStyle = '#ffe9b0'; c.lineWidth = 6; c.stroke();
  }
  // comet (difference: tail length)
  circle(c, 292, 78, 7, '#cfe8ff');
  const tail = changed.has('comet') ? 34 : 78;
  poly(c, [[288, 72], [292 - tail, 44], [296, 84]], 'rgba(160,210,255,0.55)');
  poly(c, [[290, 74], [292 - tail * 0.7, 58], [294, 82]], 'rgba(220,240,255,0.6)');
  // constellation
  const cons = [[170, 60], [206, 88], [238, 66], [262, 104], [300, 128]];
  stroke(c, cons, 'rgba(180,200,255,0.4)', 1.6);
  for (const [x, y] of cons) star(c, x, y, 6, '#e8f0ff');

  // rolling hill and observatory dome
  poly(c, [[0, 470], [0, 356], [180, 322], [400, 330], [588, 368], [588, 470]], '#274a3d');
  poly(c, [[0, 470], [0, 404], [240, 378], [470, 392], [588, 420], [588, 470]], '#1e3d31');
  rect(c, 268, 268, 128, 84, '#5c5478');
  c.beginPath(); c.arc(332, 268, 66, Math.PI, 0); c.closePath();
  c.fillStyle = '#8c84ad'; c.fill();
  rect(c, 322, 196, 20, 42, '#2b2448'); // dome slit
  // telescope (difference: tilt)
  const tilt = changed.has('telescope') ? -0.32 : -0.62;
  c.save(); c.translate(332, 262); c.rotate(tilt);
  rrect(c, -14, -86, 28, 92, 10, '#c9a876');
  rect(c, -17, -96, 34, 16, '#96604a');
  circle(c, 0, -88, 9, '#7fe0d4');
  c.restore();
  stroke(c, [[332, 300], [306, 352]], '#4a4468', 6);
  stroke(c, [[332, 300], [358, 352]], '#4a4468', 6);
  rect(c, 316, 306, 32, 46, '#3d3358');
  circle(c, 332, 322, 7, '#ffd98c');
  rect(c, 282, 296, 18, 22, '#ffd98c'); rect(c, 366, 296, 18, 22, '#ffd98c');

  // tree with the owl (difference: eyes)
  stroke(c, [[140, 392], [140, 268]], '#4a3428', 16);
  stroke(c, [[140, 300], [98, 252]], '#4a3428', 9);
  stroke(c, [[140, 286], [188, 240]], '#4a3428', 9);
  for (const [x, y, r] of [[104, 224, 46], [160, 200, 52], [196, 238, 40], [140, 168, 42]]) {
    circle(c, x, y, r, '#2e5c46');
  }
  for (const [x, y, r] of [[118, 210, 34], [168, 188, 36], [146, 158, 28]]) {
    circle(c, x, y, r, '#3a7052');
  }
  ellipse(c, 140, 212, 17, 21, '#96604a');
  circle(c, 140, 196, 14, '#a9714f');
  poly(c, [[128, 188], [131, 176], [137, 186]], '#96604a');
  poly(c, [[152, 188], [149, 176], [143, 186]], '#96604a');
  if (changed.has('owl')) {
    stroke(c, [[130, 196], [137, 199]], '#2b2135', 2.6);
    stroke(c, [[143, 199], [150, 196]], '#2b2135', 2.6);
  } else {
    circle(c, 134, 196, 5.5, '#fdf3e0'); circle(c, 146, 196, 5.5, '#fdf3e0');
    circle(c, 134, 196, 2.8, '#2b2135'); circle(c, 146, 196, 2.8, '#2b2135');
  }
  poly(c, [[136, 202], [144, 202], [140, 208]], '#e8a13c');
  ellipse(c, 140, 220, 10, 12, '#dcbc8a');

  // greenhouse (difference: one pane lit)
  poly(c, [[150, 356], [196, 306], [242, 356]], 'rgba(160,220,220,0.30)');
  rect(c, 158, 356, 76, 44, 'rgba(140,200,205,0.28)');
  stroke(c, [[150, 356], [196, 306], [242, 356]], '#7fa8a0', 4);
  stroke(c, [[196, 306], [196, 400]], '#7fa8a0', 3);
  stroke(c, [[158, 378], [234, 378]], '#7fa8a0', 3);
  if (!changed.has('pane')) rect(c, 198, 358, 34, 18, 'rgba(255,217,140,0.85)');
  for (const x of [172, 196, 220]) {
    stroke(c, [[x, 400], [x, 384]], '#3a7052', 3.4);
    circle(c, x, 380, 6, '#5c9a6e');
  }

  // fence (difference: a missing picket)
  for (let i = 0; i < 7; i++) {
    if (changed.has('picket') && i === 3) continue;
    const x = 404 + i * 26;
    poly(c, [[x, 392], [x + 7, 378], [x + 14, 392], [x + 14, 420], [x, 420]], '#c9b8a3');
  }
  rect(c, 400, 396, 182, 6, '#b3a08a');
  rect(c, 400, 410, 182, 6, '#b3a08a');

  // fireflies (difference: fewer of them)
  const flies = [[492, 196], [528, 232], [500, 258], [548, 206], [470, 238]];
  flies.forEach(([x, y], i) => {
    if (changed.has('fireflies') && i >= 2) return;
    const glow = 0.5 + 0.4 * Math.sin(t * 3 + i * 1.9);
    circle(c, x, y, 9, `rgba(255,233,140,${(glow * 0.35).toFixed(2)})`);
    circle(c, x, y, 3, '#ffe98c');
  });

  // flower bed (difference: colours of one cluster)
  const frnd = seeded(77);
  for (let i = 0; i < 46; i++) {
    const x = 24 + frnd() * 190, y = 404 + frnd() * 52;
    const cols = ['#ff8fa3', '#ffd166', '#c3a6ff', '#fdf3e0'];
    circle(c, x, y, 3.4, cols[i % 4]);
    circle(c, x, y, 1.4, '#e8a13c');
  }
  const cluster = changed.has('flowers') ? '#7fe0d4' : '#ff6b7a';
  for (const [x, y] of [[78, 398], [96, 390], [114, 398], [87, 410], [105, 410]]) {
    for (let p = 0; p < 5; p++) {
      const a = p / 5 * Math.PI * 2;
      circle(c, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, cluster);
    }
    circle(c, x, y, 3.6, '#ffe98c');
  }
  // watering can (difference: colour)
  const canCol = changed.has('can') ? '#e76f51' : '#2a9d8f';
  rrect(c, 222, 392, 34, 26, 6, canCol);
  poly(c, [[222, 400], [202, 388], [206, 382], [224, 392]], canCol);
  circle(c, 204, 385, 6, canCol);
  c.beginPath(); c.arc(262, 402, 11, -1.2, 1.2); c.strokeStyle = canCol; c.lineWidth = 5; c.stroke();

  // mushrooms (difference: spots)
  for (const [x, y, s] of [[392, 428, 1], [424, 438, 0.7], [366, 442, 0.55]]) {
    rect(c, x - 5 * s, y, 10 * s, 16 * s, '#f2ead8');
    c.beginPath(); c.arc(x, y, 17 * s, Math.PI, 0); c.closePath();
    c.fillStyle = '#d64550'; c.fill();
    if (!changed.has('mushroom') || s !== 1) {
      circle(c, x - 7 * s, y - 8 * s, 3 * s, '#fdf3e0');
      circle(c, x + 6 * s, y - 11 * s, 2.4 * s, '#fdf3e0');
      circle(c, x + 1 * s, y - 4 * s, 2 * s, '#fdf3e0');
    }
  }
  // stepping stones and a small pond
  ellipse(c, 520, 438, 58, 16, '#3d5a8c');
  ellipse(c, 520, 434, 48, 12, '#4a6da3');
  circle(c, 502, 432, 3, '#ffe9b0'); circle(c, 536, 438, 2.4, '#ffe9b0');
  for (const [x, y] of [[300, 438], [336, 452], [272, 456]]) {
    ellipse(c, x, y, 18, 7, '#8c84ad');
  }
}

const PAINTERS = { harbor: drawHarbor, market: drawMarket, garden: drawGarden };

export function drawScene(c, levelId, changed, t) {
  PAINTERS[levelId](c, changed, t);
}
