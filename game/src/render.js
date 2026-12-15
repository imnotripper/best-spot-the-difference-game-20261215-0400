// All art for The Night Market of Two Moons: one painter per element kind,
// drawn with plain canvas paths — no images, no fonts to load, no network.
// drawPanel(ctx, level, variant) renders a whole picture; variant 'changed'
// applies the level's seven differences, 'original' does not. Everything else
// (markers, crosshair, hint pulse) is drawn by main.js on top.

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
}
function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke();
}

const painters = {
  moon(ctx, e) {
    const glow = ctx.createRadialGradient(e.x, e.y, e.s * 0.4, e.x, e.y, e.s * 2.1);
    glow.addColorStop(0, 'rgba(244,241,222,0.35)');
    glow.addColorStop(1, 'rgba(244,241,222,0)');
    circle(ctx, e.x, e.y, e.s * 2.1, glow);
    circle(ctx, e.x, e.y, e.s, e.c);
    circle(ctx, e.x - e.s * 0.32, e.y - e.s * 0.18, e.s * 0.16, 'rgba(0,0,0,0.08)');
    circle(ctx, e.x + e.s * 0.28, e.y + e.s * 0.3, e.s * 0.12, 'rgba(0,0,0,0.08)');
    circle(ctx, e.x + e.s * 0.1, e.y - e.s * 0.42, e.s * 0.09, 'rgba(0,0,0,0.07)');
  },
  star(ctx, e) {
    ctx.save(); ctx.translate(e.x, e.y); ctx.fillStyle = e.c;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? e.s * 0.38 : e.s;
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  },
  spark(ctx, e) { circle(ctx, e.x, e.y, e.s, e.c); },
  lantern(ctx, e) {
    line(ctx, e.x, e.y - e.s - 16, e.x, e.y - e.s * 0.8, 'rgba(232,228,255,0.55)', 1.5);
    const glow = ctx.createRadialGradient(e.x, e.y, 2, e.x, e.y, e.s * 2.4);
    glow.addColorStop(0, e.c + 'cc'); glow.addColorStop(1, 'rgba(0,0,0,0)');
    circle(ctx, e.x, e.y, e.s * 2.4, glow);
    ctx.beginPath(); ctx.ellipse(e.x, e.y, e.s * 0.82, e.s, 0, 0, Math.PI * 2);
    ctx.fillStyle = e.c; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 1.4;
    for (const k of [-0.45, 0, 0.45]) {
      ctx.beginPath(); ctx.ellipse(e.x, e.y, Math.max(2, e.s * 0.82 * Math.abs(k) + 2), e.s, 0, 0, Math.PI * 2); ctx.stroke();
    }
    rect(ctx, e.x - e.s * 0.4, e.y - e.s - 4, e.s * 0.8, 5, '#3a2c14');
    rect(ctx, e.x - e.s * 0.4, e.y + e.s - 1, e.s * 0.8, 5, '#3a2c14');
    line(ctx, e.x, e.y + e.s + 4, e.x, e.y + e.s + 14, e.c, 2.5);
  },
  stall(ctx, e) {
    const w = e.s, h = e.s * 0.92, x = e.x - w / 2, y = e.y - h / 2;
    rect(ctx, x, y + h * 0.32, w, h * 0.68, e.c);
    // striped awning
    for (let i = 0; i < 6; i++) {
      poly(ctx, [
        [x - 8 + (w + 16) * (i / 6), y + h * 0.34],
        [x - 8 + (w + 16) * ((i + 1) / 6), y + h * 0.34],
        [e.x + (w * 0.3) * ((i + 1) / 3 - 1), y],
        [e.x + (w * 0.3) * (i / 3 - 1), y],
      ], i % 2 ? e.c2 : '#f4f1de');
    }
    rect(ctx, x + 6, y + h * 0.62, w - 12, 8, 'rgba(0,0,0,0.3)');
    for (let i = 0; i < 5; i++) circle(ctx, x + w * (0.16 + i * 0.17), y + h * 0.56, w * 0.055, ['#ffd166', '#ff8fa3', '#90e0a8', '#8ecae6', '#f2cc8f'][i]);
    rect(ctx, x, y + h - 6, w, 6, 'rgba(0,0,0,0.35)');
  },
  sign(ctx, e) {
    rect(ctx, e.x - e.s * 1.5, e.y - e.s * 0.55, e.s * 3, e.s * 1.1, '#241a4a');
    ctx.strokeStyle = e.c; ctx.lineWidth = 3;
    ctx.strokeRect(e.x - e.s * 1.5, e.y - e.s * 0.55, e.s * 3, e.s * 1.1);
    ctx.fillStyle = e.c;
    ctx.font = `bold ${Math.round(e.s * 0.52)}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(e.c2, e.x, e.y + 1);
  },
  jar(ctx, e) {
    ctx.beginPath();
    ctx.moveTo(e.x - e.s * 0.42, e.y - e.s);
    ctx.bezierCurveTo(e.x - e.s, e.y - e.s * 0.2, e.x - e.s * 0.8, e.y + e.s, e.x - e.s * 0.45, e.y + e.s);
    ctx.lineTo(e.x + e.s * 0.45, e.y + e.s);
    ctx.bezierCurveTo(e.x + e.s * 0.8, e.y + e.s, e.x + e.s, e.y - e.s * 0.2, e.x + e.s * 0.42, e.y - e.s);
    ctx.closePath(); ctx.fillStyle = e.c; ctx.fill();
    rect(ctx, e.x - e.s * 0.5, e.y - e.s - 6, e.s, 7, 'rgba(0,0,0,0.3)');
    circle(ctx, e.x - e.s * 0.3, e.y - e.s * 0.1, e.s * 0.16, 'rgba(255,255,255,0.35)');
  },
  crate(ctx, e) {
    rect(ctx, e.x - e.s / 2, e.y - e.s / 2, e.s, e.s, e.c);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2.5;
    ctx.strokeRect(e.x - e.s / 2, e.y - e.s / 2, e.s, e.s);
    line(ctx, e.x - e.s / 2, e.y - e.s / 2, e.x + e.s / 2, e.y + e.s / 2, 'rgba(0,0,0,0.3)', 2.5);
    line(ctx, e.x + e.s / 2, e.y - e.s / 2, e.x - e.s / 2, e.y + e.s / 2, 'rgba(0,0,0,0.3)', 2.5);
  },
  barrel(ctx, e) {
    ctx.beginPath(); ctx.ellipse(e.x, e.y, e.s * 0.78, e.s, 0, 0, Math.PI * 2);
    ctx.fillStyle = e.c; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 3;
    for (const k of [-0.55, 0, 0.55]) {
      ctx.beginPath(); ctx.ellipse(e.x, e.y + k * e.s, e.s * (0.78 - Math.abs(k) * 0.18), e.s * 0.16, 0, 0, Math.PI); ctx.stroke();
    }
  },
  cat(ctx, e) {
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.ellipse(e.x, e.y + e.s * 0.35, e.s * 0.95, e.s * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, e.x - e.s * 0.72, e.y - e.s * 0.28, e.s * 0.52, e.c);
    poly(ctx, [[e.x - e.s * 1.12, e.y - e.s * 0.55], [e.x - e.s * 0.95, e.y - e.s * 1.15], [e.x - e.s * 0.62, e.y - e.s * 0.72]], e.c);
    poly(ctx, [[e.x - e.s * 0.55, e.y - e.s * 0.75], [e.x - e.s * 0.32, e.y - e.s * 1.12], [e.x - e.s * 0.22, e.y - e.s * 0.5]], e.c);
    ctx.beginPath();
    ctx.moveTo(e.x + e.s * 0.85, e.y + e.s * 0.5);
    ctx.quadraticCurveTo(e.x + e.s * 1.7, e.y + e.s * 0.2, e.x + e.s * 1.45, e.y - e.s * 0.75);
    ctx.strokeStyle = e.c; ctx.lineWidth = e.s * 0.3; ctx.lineCap = 'round'; ctx.stroke();
    circle(ctx, e.x - e.s * 0.88, e.y - e.s * 0.32, e.s * 0.09, '#241a4a');
    circle(ctx, e.x - e.s * 0.52, e.y - e.s * 0.32, e.s * 0.09, '#241a4a');
  },
  rug(ctx, e) {
    ctx.beginPath(); ctx.ellipse(e.x, e.y, e.s, e.s * 0.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = e.c; ctx.fill();
    ctx.beginPath(); ctx.ellipse(e.x, e.y, e.s * 0.72, e.s * 0.13, 0, 0, Math.PI * 2);
    ctx.fillStyle = e.c2; ctx.fill();
    ctx.beginPath(); ctx.ellipse(e.x, e.y, e.s * 0.42, e.s * 0.07, 0, 0, Math.PI * 2);
    ctx.fillStyle = e.c; ctx.fill();
  },
  bunting(ctx, e) {
    const cols = ['#ff8fa3', '#ffd166', '#90e0a8', '#8ecae6', '#cdb4f6'];
    ctx.beginPath(); ctx.moveTo(e.x - e.s, e.y - 30);
    ctx.quadraticCurveTo(e.x, e.y + 34, e.x + e.s, e.y - 30);
    ctx.strokeStyle = 'rgba(232,228,255,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    for (let i = 0; i < 11; i++) {
      const t = (i + 0.5) / 11;
      const x = e.x - e.s + 2 * e.s * t;
      const y = (1 - t) * (1 - t) * (e.y - 30) + 2 * (1 - t) * t * (e.y + 34) + t * t * (e.y - 30);
      poly(ctx, [[x - 11, y], [x + 11, y], [x, y + 24]], cols[i % cols.length]);
    }
  },
  window(ctx, e) {
    rect(ctx, e.x - e.s / 2, e.y - e.s * 0.7, e.s, e.s * 1.4, e.c);
    ctx.strokeStyle = 'rgba(36,26,74,0.8)'; ctx.lineWidth = 3;
    ctx.strokeRect(e.x - e.s / 2, e.y - e.s * 0.7, e.s, e.s * 1.4);
    line(ctx, e.x, e.y - e.s * 0.7, e.x, e.y + e.s * 0.7, 'rgba(36,26,74,0.8)', 2.5);
    line(ctx, e.x - e.s / 2, e.y, e.x + e.s / 2, e.y, 'rgba(36,26,74,0.8)', 2.5);
  },
  bird(ctx, e) {
    ctx.beginPath();
    ctx.moveTo(e.x - e.s, e.y);
    ctx.quadraticCurveTo(e.x - e.s * 0.45, e.y - e.s * 0.75, e.x, e.y);
    ctx.quadraticCurveTo(e.x + e.s * 0.45, e.y - e.s * 0.75, e.x + e.s, e.y);
    ctx.strokeStyle = e.c; ctx.lineWidth = Math.max(2.5, e.s * 0.22); ctx.lineCap = 'round'; ctx.stroke();
  },
  kite(ctx, e) {
    poly(ctx, [[e.x, e.y - e.s], [e.x + e.s * 0.72, e.y], [e.x, e.y + e.s * 1.25], [e.x - e.s * 0.72, e.y]], e.c);
    poly(ctx, [[e.x, e.y - e.s], [e.x + e.s * 0.72, e.y], [e.x, e.y]], e.c2);
    ctx.beginPath(); ctx.moveTo(e.x, e.y + e.s * 1.25);
    ctx.quadraticCurveTo(e.x - 14, e.y + e.s * 2.2, e.x + 6, e.y + e.s * 3.1);
    ctx.strokeStyle = 'rgba(232,228,255,0.8)'; ctx.lineWidth = 2; ctx.stroke();
    for (let i = 1; i <= 3; i++) circle(ctx, e.x - 6 + i * 4, e.y + e.s * (1.25 + i * 0.55), 4, i % 2 ? e.c2 : e.c);
  },
  lighthouse(ctx, e) {
    const w = e.s * 0.42, top = e.y - e.s, bot = e.y + e.s * 0.72;
    for (let i = 0; i < 5; i++) {
      const y1 = top + (bot - top) * (i / 5), y2 = top + (bot - top) * ((i + 1) / 5);
      const w1 = w * (0.62 + 0.38 * (i / 5)), w2 = w * (0.62 + 0.38 * ((i + 1) / 5));
      poly(ctx, [[e.x - w1 / 2, y1], [e.x + w1 / 2, y1], [e.x + w2 / 2, y2], [e.x - w2 / 2, y2]], i % 2 ? e.c2 : e.c);
    }
    rect(ctx, e.x - w * 0.42, top - 26, w * 0.84, 26, '#241a4a');
    circle(ctx, e.x, top - 13, 9, '#ffe9a8');
    poly(ctx, [[e.x - w * 0.55, top - 26], [e.x + w * 0.55, top - 26], [e.x, top - 52]], e.c2);
  },
  beam(ctx, e) {
    const grad = ctx.createLinearGradient(e.x + e.s, e.y, e.x - e.s, e.y + 60);
    grad.addColorStop(0, 'rgba(255,233,168,0.5)');
    grad.addColorStop(1, 'rgba(255,233,168,0)');
    poly(ctx, [[e.x + e.s * 0.92, e.y - 8], [e.x - e.s, e.y + 34], [e.x - e.s, e.y + 104], [e.x + e.s * 0.92, e.y + 10]], grad);
  },
  boat(ctx, e) {
    poly(ctx, [[e.x - e.s * 0.72, e.y], [e.x + e.s * 0.72, e.y], [e.x + e.s * 0.42, e.y + e.s * 0.34], [e.x - e.s * 0.42, e.y + e.s * 0.34]], e.c);
    poly(ctx, [[e.x, e.y - e.s * 0.95], [e.x, e.y - 2], [e.x + e.s * 0.55, e.y - 2]], e.c2);
    poly(ctx, [[e.x - 3, e.y - e.s * 0.8], [e.x - 3, e.y - 2], [e.x - e.s * 0.44, e.y - 2]], '#f4f1de');
    line(ctx, e.x, e.y - e.s, e.x, e.y + 2, '#5b4632', 3);
    poly(ctx, [[e.x, e.y - e.s], [e.x + e.s * 0.3, e.y - e.s * 0.88], [e.x, e.y - e.s * 0.76]], '#ff8fa3');
    ctx.beginPath(); ctx.ellipse(e.x, e.y + e.s * 0.44, e.s * 0.66, e.s * 0.1, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(191,227,255,0.55)'; ctx.lineWidth = 2.5; ctx.stroke();
  },
  wave(ctx, e) {
    ctx.beginPath();
    ctx.moveTo(e.x - e.s, e.y);
    ctx.quadraticCurveTo(e.x - e.s * 0.5, e.y - e.s * 0.42, e.x, e.y);
    ctx.quadraticCurveTo(e.x + e.s * 0.5, e.y + e.s * 0.42, e.x + e.s, e.y);
    ctx.strokeStyle = e.c; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.stroke();
  },
  buoy(ctx, e) {
    poly(ctx, [[e.x, e.y - e.s], [e.x + e.s * 0.7, e.y + e.s * 0.7], [e.x - e.s * 0.7, e.y + e.s * 0.7]], e.c);
    rect(ctx, e.x - e.s * 0.48, e.y - e.s * 0.12, e.s * 0.96, e.s * 0.34, '#f4f1de');
    circle(ctx, e.x, e.y - e.s - 5, 5, '#ffe9a8');
  },
  dock(ctx, e) {
    rect(ctx, e.x - e.s / 2, e.y, e.s, 12, e.c);
    for (let i = 0; i < 7; i++) rect(ctx, e.x - e.s / 2 + 8 + i * (e.s / 7), e.y + 12, 9, 34, '#5b4632');
    for (let i = 0; i < 9; i++) line(ctx, e.x - e.s / 2 + i * (e.s / 8), e.y, e.x - e.s / 2 + i * (e.s / 8), e.y + 12, 'rgba(0,0,0,0.3)', 2);
  },
  flag(ctx, e) {
    line(ctx, e.x, e.y - e.s, e.x, e.y + e.s * 1.4, '#e8e4ff', 3);
    poly(ctx, [[e.x, e.y - e.s], [e.x + e.s * 1.5, e.y - e.s * 0.62], [e.x, e.y - e.s * 0.24]], e.c);
  },
  reflection(ctx, e) {
    for (let i = 0; i < 5; i++) {
      const w = e.s * (1 - i * 0.14);
      rect(ctx, e.x - w / 2 + (i % 2 ? 6 : -6), e.y + i * 9, w, 4, 'rgba(244,241,222,0.4)');
    }
  },
  rope(ctx, e) {
    ctx.beginPath(); ctx.moveTo(e.x - e.s / 2, e.y);
    ctx.quadraticCurveTo(e.x, e.y + 30, e.x + e.s / 2, e.y - 6);
    ctx.strokeStyle = e.c; ctx.lineWidth = 3.5; ctx.stroke();
  },
  dome(ctx, e) {
    rect(ctx, e.x - e.s / 2, e.y, e.s, e.s * 0.72, '#3d2f6e');
    ctx.beginPath(); ctx.arc(e.x, e.y, e.s / 2, Math.PI, 0);
    ctx.fillStyle = e.c; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2.5;
    for (const k of [-0.6, -0.3, 0, 0.3, 0.6]) {
      ctx.beginPath(); ctx.ellipse(e.x, e.y, Math.max(4, Math.abs(k) * e.s / 2), e.s / 2, 0, Math.PI, 0); ctx.stroke();
    }
    rect(ctx, e.x + e.s * 0.08, e.y - e.s / 2 - 4, e.s * 0.3, 12, e.c2);
    circle(ctx, e.x, e.y - e.s / 2 - 12, 6, '#ffd166');
  },
  telescope(ctx, e) {
    ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(-0.62);
    rect(ctx, -e.s / 2, -11, e.s, 22, e.c2);
    rect(ctx, e.s / 2 - 14, -15, 16, 30, e.c);
    rect(ctx, -e.s / 2 - 10, -7, 12, 14, e.c);
    ctx.restore();
    line(ctx, e.x - 6, e.y + 8, e.x - 34, e.y + 74, '#5b4632', 6);
    line(ctx, e.x + 2, e.y + 8, e.x + 30, e.y + 74, '#5b4632', 6);
    line(ctx, e.x - 2, e.y + 8, e.x - 2, e.y + 78, '#5b4632', 6);
    circle(ctx, e.x, e.y + 4, 10, e.c);
  },
  tower(ctx, e) {
    rect(ctx, e.x - e.s * 0.34, e.y - e.s * 0.72, e.s * 0.68, e.s * 1.44, e.c);
    poly(ctx, [[e.x - e.s * 0.44, e.y - e.s * 0.72], [e.x + e.s * 0.44, e.y - e.s * 0.72], [e.x, e.y - e.s * 1.28]], e.c2);
    circle(ctx, e.x, e.y - e.s * 1.34, 6, '#ffd166');
    rect(ctx, e.x - e.s * 0.34, e.y + e.s * 0.6, e.s * 0.68, 8, 'rgba(0,0,0,0.35)');
  },
  clock(ctx, e) {
    circle(ctx, e.x, e.y, e.s, e.c);
    ctx.strokeStyle = e.c2; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(e.x, e.y, e.s, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      line(ctx, e.x + Math.cos(a) * e.s * 0.8, e.y + Math.sin(a) * e.s * 0.8,
        e.x + Math.cos(a) * e.s * 0.92, e.y + Math.sin(a) * e.s * 0.92, e.c2, 2.5);
    }
    const flip = e.flip ? -1 : 1;
    line(ctx, e.x, e.y, e.x + flip * e.s * 0.52, e.y - e.s * 0.3, e.c2, 5);
    line(ctx, e.x, e.y, e.x - flip * e.s * 0.2, e.y - e.s * 0.72, e.c2, 3.5);
    circle(ctx, e.x, e.y, 4, e.c2);
  },
  door(ctx, e) {
    ctx.beginPath();
    ctx.moveTo(e.x - e.s / 2, e.y + e.s);
    ctx.lineTo(e.x - e.s / 2, e.y - e.s * 0.3);
    ctx.arc(e.x, e.y - e.s * 0.3, e.s / 2, Math.PI, 0);
    ctx.lineTo(e.x + e.s / 2, e.y + e.s);
    ctx.closePath(); ctx.fillStyle = e.c; ctx.fill();
    circle(ctx, e.x + e.s * 0.28, e.y + e.s * 0.25, 4, '#ffd166');
  },
  books(ctx, e) {
    const cols = [e.c, '#81b29a', '#f2cc8f', '#8ecae6'];
    cols.forEach((c, i) => rect(ctx, e.x - e.s / 2 + i * 4, e.y - i * 11, e.s - i * 8, 10, c));
  },
  globe(ctx, e) {
    circle(ctx, e.x, e.y, e.s, e.c);
    ctx.fillStyle = e.c2;
    ctx.beginPath(); ctx.ellipse(e.x - e.s * 0.35, e.y - e.s * 0.3, e.s * 0.42, e.s * 0.3, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(e.x + e.s * 0.4, e.y + e.s * 0.35, e.s * 0.36, e.s * 0.26, -0.4, 0, Math.PI * 2); ctx.fill();
    line(ctx, e.x, e.y + e.s, e.x, e.y + e.s + 14, '#5b4632', 5);
    rect(ctx, e.x - e.s * 0.6, e.y + e.s + 14, e.s * 1.2, 6, '#5b4632');
  },
  chart(ctx, e) {
    rect(ctx, e.x - e.s * 0.8, e.y - e.s, e.s * 1.6, e.s * 2, e.c);
    ctx.strokeStyle = e.c2; ctx.lineWidth = 3;
    ctx.strokeRect(e.x - e.s * 0.8, e.y - e.s, e.s * 1.6, e.s * 2);
    const pts = [[-0.45, -0.6], [-0.1, -0.25], [0.3, -0.5], [0.45, 0.05], [0.05, 0.4], [-0.35, 0.65]];
    ctx.beginPath();
    pts.forEach(([px, py], i) => ctx[i ? 'lineTo' : 'moveTo'](e.x + px * e.s, e.y + py * e.s));
    ctx.strokeStyle = e.c2; ctx.lineWidth = 2; ctx.stroke();
    for (const [px, py] of pts) circle(ctx, e.x + px * e.s, e.y + py * e.s, 4, '#e07a5f');
  },
  comet(ctx, e) {
    const grad = ctx.createLinearGradient(e.x, e.y, e.x - e.s * 2.2, e.y - e.s * 0.9);
    grad.addColorStop(0, 'rgba(191,227,255,0.85)');
    grad.addColorStop(1, 'rgba(191,227,255,0)');
    poly(ctx, [[e.x, e.y - 7], [e.x - e.s * 2.2, e.y - e.s * 0.9], [e.x - e.s * 1.7, e.y - e.s * 0.35], [e.x, e.y + 7]], grad);
    circle(ctx, e.x, e.y, 9, '#ffffff');
    circle(ctx, e.x, e.y, 15, 'rgba(191,227,255,0.35)');
  },
  constellation(ctx, e) {
    const pts = [[-0.9, 0.4], [-0.45, -0.3], [0, 0.15], [0.4, -0.55], [0.85, -0.1], [0.55, 0.55]];
    ctx.beginPath();
    pts.forEach(([px, py], i) => ctx[i ? 'lineTo' : 'moveTo'](e.x + px * e.s, e.y + py * e.s));
    ctx.strokeStyle = 'rgba(255,246,216,0.55)'; ctx.lineWidth = 2; ctx.stroke();
    for (const [px, py] of pts) painters.star(ctx, { x: e.x + px * e.s, y: e.y + py * e.s, s: 7, c: e.c });
  },
};

// The changed panel: start from the same elements, apply each difference.
export function changedElements(level) {
  const byId = new Map(level.elements.map((e) => [e.id, { ...e }]));
  for (const d of level.differences) {
    if (d.type === 'extra') { byId.set(d.element.id, { ...d.element }); continue; }
    const e = byId.get(d.el);
    if (!e) continue;
    if (d.type === 'missing') byId.delete(d.el);
    else if (d.type === 'color') e.c = d.to;
    else if (d.type === 'resize') e.s = d.to;
    else if (d.type === 'move') { e.x += d.dx; e.y += d.dy; }
    else if (d.type === 'flip') e.flip = true;
  }
  return [...byId.values()];
}

export function drawPanel(ctx, level, variant, ox, oy) {
  ctx.save();
  ctx.beginPath(); ctx.rect(ox, oy, 560, 470); ctx.clip();
  ctx.translate(ox, oy);
  const sky = ctx.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, level.sky[0]);
  sky.addColorStop(0.62, level.sky[1]);
  sky.addColorStop(1, level.sky[2]);
  rect(ctx, 0, 0, 560, 470, sky);
  // distant rooftops / hills silhouette
  ctx.fillStyle = 'rgba(18,14,51,0.55)';
  ctx.beginPath(); ctx.moveTo(0, 470);
  const ridge = [330, 292, 344, 268, 318, 356, 300, 338, 282, 330];
  ridge.forEach((y, i) => ctx.lineTo((i / (ridge.length - 1)) * 560, y));
  ctx.lineTo(560, 470); ctx.closePath(); ctx.fill();
  rect(ctx, 0, 404, 560, 66, level.ground);
  rect(ctx, 0, 404, 560, 5, 'rgba(255,209,102,0.35)');
  const elements = variant === 'changed' ? changedElements(level) : level.elements;
  // paint order: rugs and reflections lie on the ground first, then the
  // authored element order (sky things first, furniture last)
  const groundFirst = [...elements].sort((a, b) =>
    (a.kind === 'rug' || a.kind === 'reflection' ? 0 : 1) - (b.kind === 'rug' || b.kind === 'reflection' ? 0 : 1));
  for (const e of groundFirst) {
    const paint = painters[e.kind];
    if (paint) paint(ctx, e);
  }
  ctx.restore();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
  ctx.strokeRect(ox, oy, 560, 470);
}

export function drawMarker(ctx, x, y, r, colour, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = colour; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r + 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(20,16,46,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
