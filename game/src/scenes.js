// The three scenes of The Night Market of Two Moons, as data.
//
// Every picture is a list of elements ({ id, kind, x, y, s, c, c2 }) drawn by
// render.js into a 560x470 panel. A difference names one element and how the
// right-hand panel changes it: a new colour, a missing piece, an extra piece
// that only exists on the right, a nudge, a resize, or a flip. Because the
// differences are data, logic.js can test a click against them exactly, the
// hint can point at the nearest unfound one, and tools/sim-test.mjs can prove
// every level is fair: seven differences, all inside the panel, none stacked
// on top of another.
//
// Difficulty rises by design, not by shrinking the art: level 1 changes big
// colours and whole objects, level 2 hides changes inside crowds of similar
// shapes, level 3 makes the two moons themselves part of the puzzle.

const el = (id, kind, x, y, s, c, c2) => ({ id, kind, x, y, s, c, c2 });

// A deterministic scatter so both panels agree star for star, jar for jar.
function scatter(prefix, kind, count, seed, box, sizes, colours) {
  let state = seed >>> 0;
  const rand = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push(el(
      `${prefix}${i}`, kind,
      Math.round(box.x + rand() * box.w),
      Math.round(box.y + rand() * box.h),
      sizes[i % sizes.length],
      colours[i % colours.length],
    ));
  }
  return out;
}

function lanternString(prefix, y, sag, colours) {
  const out = [];
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    out.push(el(`${prefix}${i}`, 'lantern', Math.round(36 + t * 488),
      Math.round(y + Math.sin(t * Math.PI) * sag), 15 - Math.abs(i - 4), colours[i % colours.length]));
  }
  return out;
}

// ---------------------------------------------------------------- level 1
const market = {
  name: 'Level 1 · Lantern Market',
  blurb: 'The market under the big moon. Seven things changed while you blinked.',
  sky: ['#241a52', '#3b2a72', '#6b4a8f'],
  ground: '#2e2150',
  elements: [
    el('moonBig', 'moon', 478, 74, 40, '#f4f1de'),
    el('moonSmall', 'moon', 70, 52, 17, '#ffd9c0'),
    ...scatter('star', 'star', 46, 1101, { x: 14, y: 12, w: 532, h: 150 }, [2, 3, 2, 4], ['#fff6d8', '#cfd8ff', '#ffd9ec']),
    ...lanternString('lampA', 118, 34, ['#ff8fa3', '#ffd166', '#90e0a8', '#8ecae6']),
    ...lanternString('lampB', 168, 26, ['#ffd166', '#cdb4f6', '#ff8fa3', '#90e0a8']),
    el('stallLeft', 'stall', 118, 356, 150, '#7b2d5b', '#ff8fa3'),
    el('stallRight', 'stall', 428, 356, 160, '#315c7a', '#ffd166'),
    el('stallMid', 'stall', 276, 380, 118, '#5b4a8a', '#90e0a8'),
    el('signLeft', 'sign', 118, 300, 34, '#ffd166', 'TEA'),
    el('signRight', 'sign', 428, 296, 34, '#8ecae6', 'SILK'),
    el('signMid', 'sign', 276, 332, 28, '#ff8fa3', 'MOON CAKE'),
    el('jar1', 'jar', 66, 428, 20, '#e07a5f'),
    el('jar2', 'jar', 102, 434, 15, '#81b29a'),
    el('jar3', 'jar', 140, 428, 22, '#f2cc8f'),
    el('crate1', 'crate', 196, 434, 30, '#9c6644'),
    el('crate2', 'crate', 232, 440, 24, '#b08968'),
    el('cat', 'cat', 330, 426, 26, '#f4f1de'),
    el('barrel1', 'barrel', 486, 432, 24, '#7f5539'),
    el('barrel2', 'barrel', 520, 438, 19, '#9c6644'),
    el('rug', 'rug', 276, 452, 120, '#c44569', '#ffd166'),
    el('bunting', 'bunting', 276, 238, 200, '#ffd166'),
    el('windowGlow', 'window', 428, 386, 30, '#ffe9a8'),
    el('windowLeft', 'window', 92, 392, 24, '#ffe9a8'),
    el('bird1', 'bird', 210, 84, 13, '#e8e4ff'),
    el('bird2', 'bird', 248, 66, 10, '#e8e4ff'),
    el('kite', 'kite', 356, 96, 20, '#ff8fa3', '#ffd166'),
    ...scatter('spark', 'spark', 26, 2202, { x: 20, y: 300, w: 520, h: 140 }, [2, 3], ['#ffd166', '#fff3c4']),
  ],
  differences: [
    { id: 'd1', el: 'lampA0', type: 'color', to: '#90e0a8', note: 'The first lantern on the top string turned green.' },
    { id: 'd2', el: 'cat', type: 'missing', note: 'The market cat wandered off.' },
    { id: 'd3', el: 'signRight', type: 'color', to: '#ff8fa3', note: 'The SILK sign changed colour.' },
    { id: 'd4', el: 'moonSmall', type: 'resize', to: 24, note: 'The little moon grew.' },
    { id: 'd5', el: 'jar3', type: 'color', to: '#8ecae6', note: 'The tall jar by the tea stall turned blue.' },
    { id: 'd6', el: 'kite', type: 'move', dx: 44, dy: -18, note: 'The kite drifted toward the big moon.' },
    { id: 'd7', el: 'extraLantern', type: 'extra', element: el('extraLantern', 'lantern', 276, 286, 17, '#ffd166'), note: 'A lantern appeared over the moon-cake stall.' },
  ],
};

// ---------------------------------------------------------------- level 2
const harbour = {
  name: 'Level 2 · Harbour of Paper Boats',
  blurb: 'Paper boats, gulls and one very patient lighthouse keeper.',
  sky: ['#16264d', '#274b73', '#7a6a9b'],
  ground: '#1d3a5f',
  elements: [
    el('moonBig', 'moon', 92, 76, 36, '#f4f1de'),
    el('moonSmall', 'moon', 492, 54, 15, '#ffd9c0'),
    ...scatter('star', 'star', 52, 3303, { x: 14, y: 10, w: 532, h: 140 }, [2, 3, 2], ['#fff6d8', '#cfd8ff']),
    el('lighthouse', 'lighthouse', 492, 300, 150, '#e8e4ff', '#e07a5f'),
    el('beam', 'beam', 430, 196, 120, '#ffe9a8'),
    el('boat1', 'boat', 120, 392, 74, '#ffd166', '#ff8fa3'),
    el('boat2', 'boat', 262, 420, 58, '#8ecae6', '#e8e4ff'),
    el('boat3', 'boat', 392, 398, 66, '#90e0a8', '#ffd166'),
    el('boat4', 'boat', 188, 448, 44, '#cdb4f6', '#ff8fa3'),
    el('boat5', 'boat', 336, 426, 40, '#ffb4a2', '#8ecae6'),
    ...scatter('wave', 'wave', 34, 4404, { x: 16, y: 372, w: 528, h: 86 }, [16, 22, 13], ['#3d6e9e', '#4d84b8', '#2f5a85']),
    el('gull1', 'bird', 200, 110, 14, '#ffffff'),
    el('gull2', 'bird', 246, 92, 11, '#ffffff'),
    el('gull3', 'bird', 330, 128, 12, '#e8e4ff'),
    el('gull4', 'bird', 150, 150, 10, '#e8e4ff'),
    el('buoy1', 'buoy', 70, 428, 16, '#e07a5f'),
    el('buoy2', 'buoy', 452, 448, 14, '#ffd166'),
    el('dock', 'dock', 150, 352, 190, '#7f5539'),
    el('crate1', 'crate', 86, 330, 28, '#9c6644'),
    el('crate2', 'crate', 122, 336, 22, '#b08968'),
    el('barrel1', 'barrel', 196, 332, 22, '#7f5539'),
    el('lanternDock', 'lantern', 238, 306, 16, '#ffd166'),
    el('flag', 'flag', 492, 214, 22, '#ff8fa3'),
    el('windowLight', 'window', 492, 300, 18, '#ffe9a8'),
    el('reflection', 'reflection', 92, 430, 60, '#f4f1de'),
    el('rope', 'rope', 262, 366, 90, '#d9c7a7'),
    ...scatter('spark', 'spark', 20, 5505, { x: 20, y: 380, w: 520, h: 80 }, [2, 3], ['#ffe9a8', '#bfe3ff']),
  ],
  differences: [
    { id: 'd1', el: 'boat2', type: 'color', to: '#ff8fa3', note: 'The middle paper boat turned pink.' },
    { id: 'd2', el: 'gull3', type: 'missing', note: 'One gull flew away.' },
    { id: 'd3', el: 'flag', type: 'color', to: '#90e0a8', note: 'The lighthouse flag turned green.' },
    { id: 'd4', el: 'buoy1', type: 'move', dx: 38, dy: 6, note: 'The red buoy drifted right.' },
    { id: 'd5', el: 'windowLight', type: 'color', to: '#8ecae6', note: 'The lighthouse window went blue.' },
    { id: 'd6', el: 'boat5', type: 'resize', to: 56, note: 'The smallest boat grew.' },
    { id: 'd7', el: 'extraBoat', type: 'extra', element: el('extraBoat', 'boat', 470, 428, 36, '#ffd166', '#90e0a8'), note: 'A new paper boat launched by the lighthouse.' },
  ],
};

// ---------------------------------------------------------------- level 3
const observatory = {
  name: 'Level 3 · Observatory Roof',
  blurb: 'Both moons are up. The astronomer swears nothing moved. She is wrong seven times.',
  sky: ['#120e33', '#2a1e5c', '#4a3577'],
  ground: '#241a4a',
  elements: [
    el('moonBig', 'moon', 452, 84, 44, '#f4f1de'),
    el('moonSmall', 'moon', 120, 66, 20, '#ffd9c0'),
    ...scatter('star', 'star', 74, 6606, { x: 12, y: 10, w: 536, h: 210 }, [2, 3, 2, 4], ['#fff6d8', '#cfd8ff', '#ffd9ec']),
    el('comet', 'comet', 300, 74, 46, '#bfe3ff'),
    el('dome', 'dome', 170, 330, 190, '#5b4a8a', '#8ecae6'),
    el('telescope', 'telescope', 196, 268, 92, '#d9c7a7', '#315c7a'),
    el('tower', 'tower', 452, 356, 130, '#3d2f6e', '#ffd166'),
    el('clock', 'clock', 452, 300, 34, '#f4f1de', '#241a4a'),
    el('window1', 'window', 420, 392, 22, '#ffe9a8'),
    el('window2', 'window', 484, 392, 22, '#ffe9a8'),
    el('window3', 'window', 452, 438, 22, '#ffe9a8'),
    el('door', 'door', 170, 424, 44, '#7b2d5b'),
    el('lamp1', 'lantern', 84, 402, 15, '#ffd166'),
    el('lamp2', 'lantern', 258, 402, 15, '#ff8fa3'),
    el('cat', 'cat', 330, 434, 24, '#2b2440'),
    el('books', 'books', 356, 432, 30, '#e07a5f'),
    el('globe', 'globe', 300, 420, 26, '#8ecae6', '#90e0a8'),
    el('chart', 'chart', 86, 300, 40, '#f4f1de', '#315c7a'),
    el('bird1', 'bird', 356, 150, 12, '#e8e4ff'),
    el('bird2', 'bird', 392, 132, 10, '#e8e4ff'),
    el('constellation', 'constellation', 250, 160, 70, '#fff6d8'),
    el('rug', 'rug', 280, 456, 150, '#315c7a', '#ffd166'),
    el('crate1', 'crate', 512, 446, 26, '#9c6644'),
    el('jar1', 'jar', 44, 446, 18, '#81b29a'),
    ...lanternString('lampRoof', 226, 20, ['#cdb4f6', '#ffd166', '#8ecae6', '#ff8fa3']),
    ...scatter('spark', 'spark', 18, 7707, { x: 20, y: 360, w: 520, h: 100 }, [2, 3], ['#ffd166', '#fff3c4']),
  ],
  differences: [
    { id: 'd1', el: 'moonSmall', type: 'color', to: '#bfe3ff', note: 'The little moon turned ice blue.' },
    { id: 'd2', el: 'clock', type: 'flip', note: 'The tower clock hands swapped sides.' },
    { id: 'd3', el: 'window2', type: 'color', to: '#315c7a', note: 'One tower window went dark.' },
    { id: 'd4', el: 'cat', type: 'move', dx: -52, dy: 0, note: 'The observatory cat moved left.' },
    { id: 'd5', el: 'comet', type: 'missing', note: 'The comet vanished.' },
    { id: 'd6', el: 'door', type: 'color', to: '#315c7a', note: 'The observatory door turned harbour blue.' },
    { id: 'd7', el: 'extraStar', type: 'extra', element: el('extraStar', 'star', 452, 84, 9, '#ffd166'), note: 'A gold star appeared on the big moon.' },
  ],
};

export const LEVELS = [market, harbour, observatory];
export const PANEL = { w: 560, h: 470 };
export const DIFFS_PER_LEVEL = 7;

// Where a difference can be clicked, in panel coordinates. Extra elements
// carry their own position; everything else sits on its element (moved
// elements accept a click on either the old or the new spot).
export function differenceSpots(level) {
  const byId = new Map(level.elements.map((e) => [e.id, e]));
  return level.differences.map((d) => {
    if (d.type === 'extra') return { id: d.id, spots: [{ x: d.element.x, y: d.element.y }], note: d.note };
    const e = byId.get(d.el);
    const spots = [{ x: e.x, y: e.y }];
    if (d.type === 'move') spots.push({ x: e.x + d.dx, y: e.y + d.dy });
    return { id: d.id, spots, note: d.note };
  });
}
