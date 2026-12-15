// Level definitions for Twin Lanterns. Each difference is a circle in panel
// coordinates (588 x 470); the scene painters in scenes.js draw the right-hand
// panel with every difference id applied, the left-hand panel with none.

export const PANEL_W = 588;
export const PANEL_H = 470;

export const LEVELS = [
  {
    id: 'harbor',
    name: 'Harbor Dawn',
    subtitle: 'Seven quiet changes on the water',
    time: 150,
    hints: 3,
    diffs: [
      { id: 'sail',   x: 334, y: 228, r: 34, label: 'the sail stripe' },
      { id: 'lamp',   x: 512, y: 112,  r: 30, label: 'the lighthouse lamp' },
      { id: 'birds',  x: 150, y: 74,  r: 34, label: 'the extra gull' },
      { id: 'window', x: 84,  y: 252, r: 28, label: 'the lit window' },
      { id: 'flag',   x: 196, y: 300, r: 28, label: 'the little flag' },
      { id: 'buoy',   x: 452, y: 368, r: 30, label: 'the buoy stripes' },
      { id: 'cat',    x: 128, y: 404, r: 32, label: 'the cat\u2019s fish' },
    ],
  },
  {
    id: 'market',
    name: 'Night Market',
    subtitle: 'Nine changes among the lanterns',
    time: 180,
    hints: 3,
    diffs: [
      { id: 'lantern',  x: 118, y: 96,  r: 32, label: 'the teal lantern' },
      { id: 'moon',     x: 502, y: 76,  r: 32, label: 'the moon and star' },
      { id: 'sign',     x: 300, y: 150, r: 30, label: 'the stall sign' },
      { id: 'steam',    x: 104, y: 250, r: 30, label: 'the steam curls' },
      { id: 'jars',     x: 483, y: 314, r: 32, label: 'the missing jar' },
      { id: 'umbrella', x: 392, y: 196, r: 34, label: 'the umbrella stripes' },
      { id: 'bulb',     x: 238, y: 66,  r: 28, label: 'the string-light bulb' },
      { id: 'dumpling', x: 150, y: 356, r: 30, label: 'the dumplings' },
      { id: 'cat',      x: 494, y: 420, r: 30, label: 'the sleeping cat' },
    ],
  },
  {
    id: 'garden',
    name: 'Observatory Garden',
    subtitle: 'Eleven changes under the stars',
    time: 210,
    hints: 3,
    diffs: [
      { id: 'planet',    x: 470, y: 84,  r: 36, label: 'the ringed planet' },
      { id: 'moon',      x: 84,  y: 70,  r: 32, label: 'the moon phase' },
      { id: 'telescope', x: 330, y: 250, r: 38, label: 'the telescope tilt' },
      { id: 'owl',       x: 140, y: 200, r: 30, label: 'the owl\u2019s eyes' },
      { id: 'flowers',   x: 96,  y: 404, r: 34, label: 'the flower colours' },
      { id: 'picket',    x: 489, y: 398, r: 30, label: 'the fence picket' },
      { id: 'can',       x: 238, y: 398, r: 30, label: 'the watering can' },
      { id: 'fireflies', x: 520, y: 220, r: 32, label: 'the fireflies' },
      { id: 'pane',      x: 215, y: 367, r: 30, label: 'the greenhouse pane' },
      { id: 'mushroom',  x: 392, y: 420, r: 28, label: 'the mushroom spots' },
      { id: 'comet',     x: 262, y: 72,  r: 34, label: 'the comet tail' },
    ],
  },
];
