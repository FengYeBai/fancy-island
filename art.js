'use strict';
/* 程序化繪製所有怪物（模仿參考圖：灰階噪點、黑長直髮、空洞眼窩、血痕） */
const Art = (() => {
  const R = Math.random;
  const TAU = Math.PI * 2;

  /* ---------- 基礎工具 ---------- */
  function fill(c, w, h, col) { c.fillStyle = col; c.fillRect(0, 0, w, h); }
  function lin(c, w, h, stops) {
    const g = c.createLinearGradient(0, 0, 0, h);
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  }
  function grain(c, w, h, dens = 0.04, col = '255,255,255', alpha = 0.35) {
    const n = (w * h * dens) | 0;
    for (let i = 0; i < n; i++) {
      c.fillStyle = `rgba(${col},${R() * alpha})`;
      c.fillRect(R() * w, R() * h, 1 + R(), 1 + R());
    }
  }
  function vignette(c, w, h, strength = 0.95, inner = 0.25) {
    const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * inner, w / 2, h / 2, Math.hypot(w, h) / 2);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(0,0,0,${strength})`);
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  }
  function glow(c, x, y, r, col) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function ell(c, x, y, rx, ry, col, rot = 0) {
    c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU);
    c.fillStyle = col; c.fill();
  }
  function face(c, x, y, rx, ry, light = '#e8e8e8', dark = '#6a6a6a') {
    const g = c.createRadialGradient(x - rx * 0.2, y - ry * 0.25, rx * 0.1, x, y, Math.max(rx, ry) * 1.05);
    g.addColorStop(0, light); g.addColorStop(1, dark);
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = g; c.fill();
  }
  function hairLong(c, cx, top, hw, len, col = '#050505') {
    c.fillStyle = col; c.beginPath();
    c.moveTo(cx - hw, top + len); c.lineTo(cx - hw, top + hw);
    c.arc(cx, top + hw, hw, Math.PI, 0); c.lineTo(cx + hw, top + len);
    const steps = 46;
    for (let i = 0; i <= steps; i++) c.lineTo(cx + hw - (2 * hw) * i / steps, top + len - R() * len * 0.07);
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(110,110,110,.22)'; c.lineWidth = 1;
    for (let i = 0; i < 70; i++) {
      const x = cx - hw + R() * 2 * hw;
      c.beginPath(); c.moveTo(x, top + hw * 0.3 + R() * hw);
      c.quadraticCurveTo(x + (R() - 0.5) * 10, top + len * 0.6, x + (R() - 0.5) * 6, top + len * (0.85 + R() * 0.12));
      c.stroke();
    }
  }
  function bangs(c, cx, top, bottom, hw, col = '#050505') {
    c.fillStyle = col; c.beginPath();
    c.moveTo(cx - hw, top); c.lineTo(cx + hw, top);
    const n = 30;
    for (let i = 0; i <= n; i++) c.lineTo(cx + hw - 2 * hw * i / n, bottom + (i % 2 ? R() * hw * 0.07 : -R() * hw * 0.04));
    c.closePath(); c.fill();
  }
  function strands(c, cx, top, hw, bottom, n = 30, col = 'rgba(0,0,0,.7)') {
    c.strokeStyle = col; c.lineWidth = 1.2;
    for (let i = 0; i < n; i++) {
      const x = cx - hw + R() * 2 * hw;
      c.beginPath(); c.moveTo(cx + (x - cx) * 0.3, top);
      c.bezierCurveTo(x, top + (bottom - top) * 0.3, x + (R() - 0.5) * 20, top + (bottom - top) * 0.7, x + (R() - 0.5) * 15, bottom);
      c.stroke();
    }
  }
  function hollow(c, x, y, rx, ry = rx * 0.75, col = '#000') {
    c.save(); c.shadowColor = col; c.shadowBlur = rx * 0.9; ell(c, x, y, rx, ry, col); c.restore();
  }
  function eye(c, x, y, rx, ry, pr = 0.38, white = '#eee', iris = '#000', opt = {}) {
    ell(c, x, y, rx, ry, white);
    if (opt.veins) {
      c.strokeStyle = 'rgba(170,0,0,.6)'; c.lineWidth = 1;
      for (let i = 0; i < 10; i++) {
        const a = R() * TAU;
        c.beginPath(); c.moveTo(x + Math.cos(a) * rx * 0.95, y + Math.sin(a) * ry * 0.95);
        c.lineTo(x + Math.cos(a + 0.3) * rx * 0.5, y + Math.sin(a + 0.3) * ry * 0.5); c.stroke();
      }
    }
    const ox = opt.lookX || 0, oy = opt.lookY || 0;
    ell(c, x + ox * rx, y + oy * ry, rx * pr, rx * pr, iris);
    if (opt.shine !== false) ell(c, x + ox * rx - rx * pr * 0.35, y + oy * ry - rx * pr * 0.35, rx * pr * 0.22, rx * pr * 0.22, 'rgba(255,255,255,.85)');
    c.strokeStyle = opt.rim || 'rgba(0,0,0,.65)'; c.lineWidth = Math.max(1, rx * 0.12);
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.stroke();
  }
  function drip(c, x, y, len, wd, col = '#7a0000') {
    c.fillStyle = col; c.beginPath();
    c.moveTo(x - wd / 2, y);
    c.quadraticCurveTo(x - wd * 0.2 + (R() - 0.5) * wd, y + len * 0.6, x - wd * 0.3, y + len);
    c.arc(x, y + len, wd * 0.3, Math.PI, 0, true);
    c.quadraticCurveTo(x + wd * 0.2 + (R() - 0.5) * wd, y + len * 0.6, x + wd / 2, y);
    c.closePath(); c.fill();
  }
  function mouth(c, x, y, w, h, opt = {}) {
    const { inner = '#050505', teeth = true, lip = null, toothCol = '#ddd' } = opt;
    c.save(); c.beginPath(); c.ellipse(x, y, w, h, opt.rot || 0, 0, TAU);
    if (lip) { c.lineWidth = Math.max(2, h * 0.28); c.strokeStyle = lip; c.stroke(); }
    c.fillStyle = inner; c.fill(); c.clip();
    if (teeth) {
      const n = Math.max(5, (w / 7) | 0), tw = 2 * w / n;
      c.fillStyle = toothCol;
      for (let i = 0; i < n; i++) {
        if (R() < 0.18) continue;
        c.fillRect(x - w + i * tw + 1, y - h, tw - 2, h * 0.34 * (0.7 + R() * 0.5));
        if (R() < 0.85) c.fillRect(x - w + i * tw + 1, y + h - h * 0.3, tw - 2, h * 0.3);
      }
    }
    c.restore();
  }
  function grin(c, x, y, w, h, opt = {}) {
    const { teeth = true, col = '#050505' } = opt;
    c.beginPath(); c.moveTo(x - w, y);
    c.quadraticCurveTo(x, y + h * 0.6, x + w, y);
    c.quadraticCurveTo(x, y + h * 1.7, x - w, y);
    c.fillStyle = col; c.fill();
    if (teeth) {
      c.save(); c.clip(); c.fillStyle = '#ddd';
      const n = 11;
      for (let i = 0; i < n; i++) c.fillRect(x - w * 0.85 + i * (1.7 * w / n), y + h * 0.28, 1.7 * w / n - 2, h * 0.32);
      c.restore();
    }
  }
  function tongue(c, x, y, w, len) {
    const g = c.createLinearGradient(x, y, x, y + len);
    g.addColorStop(0, '#8a3a3a'); g.addColorStop(1, '#4a1515');
    c.fillStyle = g; c.beginPath(); c.moveTo(x - w, y);
    c.quadraticCurveTo(x - w * 1.15, y + len * 0.8, x, y + len);
    c.quadraticCurveTo(x + w * 1.15, y + len * 0.8, x + w, y);
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(x, y + 4); c.lineTo(x, y + len * 0.85); c.stroke();
  }
  function nose(c, x, y, s, col = 'rgba(0,0,0,.45)') {
    c.strokeStyle = col; c.lineWidth = Math.max(1, s * 0.12); c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x - s * 0.15, y, x - s * 0.3, y + s * 0.2); c.stroke();
    ell(c, x - s * 0.2, y + s * 0.3, s * 0.14, s * 0.08, 'rgba(0,0,0,.6)');
    ell(c, x + s * 0.2, y + s * 0.3, s * 0.14, s * 0.08, 'rgba(0,0,0,.6)');
  }
  function hand(c, x, y, s, dir = 1, col = '#777') {
    c.save(); c.translate(x, y); c.scale(dir, 1);
    ell(c, 0, 0, s * 0.42, s * 0.38, col);
    c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = s * 0.19;
    [-1.0, -0.5, -0.05, 0.4, 1.3].forEach((a, i) => {
      const L = s * (i === 4 ? 0.55 : 0.85), dx = Math.sin(a), dy = -Math.cos(a);
      c.beginPath(); c.moveTo(dx * s * 0.2, dy * s * 0.2);
      c.lineTo(dx * L * 0.7, dy * L * 0.7);
      c.lineTo(dx * L + s * 0.08, dy * L + s * 0.14); c.stroke();
    });
    c.fillStyle = 'rgba(255,255,255,.12)'; ell(c, -s * 0.1, -s * 0.1, s * 0.2, s * 0.14, 'rgba(255,255,255,.1)');
    c.restore();
  }
  function splatter(c, x, y, w, h, n, col = '120,0,0') {
    const k = Math.min(1.2, Math.max(0.25, Math.min(c.canvas.width, c.canvas.height) / 600));
    for (let i = 0; i < n; i++) {
      const r = (R() < 0.85 ? 1 + R() * 4 : 4 + R() * 9) * k;
      ell(c, x + (R() - 0.5) * w, y + (R() - 0.5) * h, r, r * (0.7 + R() * 0.5), `rgba(${col},${0.5 + R() * 0.5})`);
    }
  }
  function ripples(c, w, h, col) {
    c.strokeStyle = col; c.lineWidth = 3;
    for (let i = 0; i < 45; i++) {
      c.globalAlpha = 0.2 + R() * 0.5;
      c.beginPath(); c.ellipse(R() * w, R() * h, 10 + R() * 50, 5 + R() * 25, R() * TAU, 0, TAU); c.stroke();
    }
    c.globalAlpha = 1;
  }

  /* ---------- 角色 ---------- */
  const D = {};

  D.ghostboy = (c, w, h) => {
    lin(c, w, h, ['#5a5a5a', '#262626']); grain(c, w, h, 0.06, '0,0,0', 0.4);
    const s = Math.min(w, h), cx = w / 2;
    c.fillStyle = '#1b1b21'; c.beginPath();
    c.moveTo(cx - s * 0.4, h); c.lineTo(cx - s * 0.34, h * 0.64);
    c.quadraticCurveTo(cx, h * 0.56, cx + s * 0.34, h * 0.64); c.lineTo(cx + s * 0.4, h); c.fill();
    c.strokeStyle = 'rgba(130,130,150,.22)'; c.lineWidth = 1;
    for (let x = cx - s * 0.4; x < cx + s * 0.4; x += 4) { c.beginPath(); c.moveTo(x, h * 0.62); c.lineTo(x, h); c.stroke(); }
    c.strokeStyle = '#070707'; c.lineWidth = s * 0.018;
    c.beginPath(); c.moveTo(cx - s * 0.09, h * 0.6); c.lineTo(cx + s * 0.05, h * 0.8); c.lineTo(cx + s * 0.11, h * 0.6); c.stroke();
    ell(c, cx, h * 0.575, s * 0.065, s * 0.05, '#c9c9be');
    const hy = h * 0.4, hr = s * 0.19;
    ell(c, cx - hr * 0.95, hy + hr * 0.1, hr * 0.15, hr * 0.25, '#d6d6cc');
    ell(c, cx + hr * 0.95, hy + hr * 0.1, hr * 0.15, hr * 0.25, '#d6d6cc');
    face(c, cx, hy, hr * 0.95, hr * 1.1, '#f2f1e8', '#9a9a90');
    c.fillStyle = '#0b0b0b'; c.beginPath(); c.ellipse(cx, hy - hr * 0.3, hr * 1.02, hr * 0.85, 0, Math.PI, 0); c.fill();
    bangs(c, cx, hy - hr * 0.6, hy - hr * 0.38, hr * 0.98, '#0b0b0b');
    [-1, 1].forEach(d => {
      hollow(c, cx + d * hr * 0.4, hy + hr * 0.05, hr * 0.22, hr * 0.2);
      for (let i = 0; i < 3; i++) drip(c, cx + d * hr * 0.4 + (i - 1) * hr * 0.12, hy + hr * 0.15, hr * (0.12 + R() * 0.18), hr * 0.07, 'rgba(20,20,20,.7)');
    });
    nose(c, cx, hy + hr * 0.3, hr * 0.15);
    grin(c, cx, hy + hr * 0.55, hr * 0.32, hr * 0.32);
    // 舉起食指
    c.strokeStyle = '#1b1b21'; c.lineWidth = s * 0.1; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx - s * 0.3, h * 0.72); c.lineTo(cx - s * 0.33, h * 0.6); c.stroke();
    c.strokeStyle = '#dcdcd2'; c.lineWidth = s * 0.06;
    c.beginPath(); c.moveTo(cx - s * 0.33, h * 0.6); c.lineTo(cx - s * 0.34, h * 0.5); c.stroke();
    ell(c, cx - s * 0.34, h * 0.48, s * 0.055, s * 0.05, '#e2e2d8');
    c.lineWidth = s * 0.03; c.beginPath(); c.moveTo(cx - s * 0.36, h * 0.46); c.lineTo(cx - s * 0.37, h * 0.33); c.stroke();
    vignette(c, w, h, 0.6);
  };

  D.ellis = (c, w, h) => {
    fill(c, w, h, '#f4f4f4');
    const s = Math.min(w, h), cx = w / 2;
    hairLong(c, cx, h * 0.05, s * 0.3, h * 0.93);
    face(c, cx, h * 0.48, s * 0.16, s * 0.24, '#dfe6f2', '#56607a');
    c.fillStyle = '#050505'; c.beginPath(); c.moveTo(cx - s * 0.17, h * 0.4); c.lineTo(cx, h * 0.18); c.lineTo(cx + s * 0.17, h * 0.4); c.lineTo(cx + s * 0.2, h * 0.2); c.lineTo(cx - s * 0.2, h * 0.2); c.fill();
    hollow(c, cx - s * 0.07, h * 0.44, s * 0.05, s * 0.02, 'rgba(0,0,0,.5)');
    hollow(c, cx + s * 0.07, h * 0.44, s * 0.05, s * 0.02, 'rgba(0,0,0,.5)');
    nose(c, cx, h * 0.53, s * 0.05, 'rgba(0,0,0,.6)');
    ell(c, cx, h * 0.63, s * 0.07, s * 0.035, '#0a0a0a');
    ell(c, cx - s * 0.02, h * 0.62, s * 0.025, s * 0.008, 'rgba(255,255,255,.35)');
    strands(c, cx, h * 0.22, s * 0.16, h * 0.78, 70, 'rgba(0,0,0,.55)');
    grain(c, w, h, 0.03, '0,0,0', 0.25);
  };

  D.petit = (c, w, h, col = ['#d6b0e8', '#4a1a5c']) => {
    fill(c, w, h, '#14120d'); grain(c, w, h, 0.08, '90,80,60', 0.5);
    const s = Math.min(w, h), cx = w / 2, cy = h * 0.52;
    face(c, cx, cy, s * 0.32, s * 0.38, col[0], col[1]);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(cx, cy - s * 0.2 - i * 9, s * 0.18, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); }
    c.strokeStyle = 'rgba(20,10,20,.7)'; c.lineWidth = 1;
    for (let i = 0; i < 80; i++) {
      const a = Math.PI * (1.1 + R() * 0.8), r0 = s * 0.33;
      c.beginPath(); c.moveTo(cx + Math.cos(a) * r0 * 0.4, cy - s * 0.3 + Math.sin(a) * r0 * 0.2);
      c.quadraticCurveTo(cx + Math.cos(a) * r0, cy - s * 0.25 + Math.sin(a) * r0 * 0.6, cx + Math.cos(a) * r0 * (1 + R() * 0.2), cy - s * 0.15 + Math.sin(a) * r0 * 0.5);
      c.stroke();
    }
    ell(c, cx - s * 0.13, cy - s * 0.02, s * 0.1, s * 0.07, 'rgba(0,0,0,.35)');
    ell(c, cx + s * 0.14, cy - s * 0.04, s * 0.11, s * 0.08, 'rgba(0,0,0,.35)');
    eye(c, cx - s * 0.13, cy - s * 0.03, s * 0.075, s * 0.05, 0.4, '#efe8d8', '#2a2a2a');
    eye(c, cx + s * 0.14, cy - s * 0.05, s * 0.085, s * 0.06, 0.38, '#efe8d8', '#2a2a2a');
    nose(c, cx, cy + s * 0.08, s * 0.07);
    mouth(c, cx + s * 0.02, cy + s * 0.22, s * 0.14, s * 0.08, { rot: -0.12, lip: 'rgba(40,20,40,.8)', toothCol: '#c8c0a8' });
    vignette(c, w, h, 0.8);
  };

  D.grandpa = (c, w, h) => {
    D.petit(c, w, h, ['#c8c6a0', '#3a3a2c']);
    const s = Math.min(w, h);
    glow(c, w / 2 - s * 0.13, h * 0.49, s * 0.05, 'rgba(255,40,0,.5)');
    glow(c, w / 2 + s * 0.14, h * 0.47, s * 0.05, 'rgba(255,40,0,.5)');
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, w, h);
  };

  D.mandlake = (c, w, h, red = true) => {
    fill(c, w, h, red ? '#e00000' : '#f2f2f2');
    const s = Math.min(w, h), cx = w / 2;
    c.save(); c.translate(w / 2, h / 2); c.rotate(Math.PI); c.translate(-w / 2, -h / 2);
    hairLong(c, cx, h * 0.02, s * 0.32, h * 1.0, '#000');
    face(c, cx, h * 0.4, s * 0.25, s * 0.3, red ? '#ff4040' : '#ffffff', red ? '#8a0000' : '#999');
    [-1, 1].forEach(d => {
      const ex = cx + d * s * 0.1, ey = h * 0.33;
      drip(c, ex, ey, s * 0.22, s * 0.025, '#000');
      ell(c, ex, ey, s * 0.045, s * 0.032, '#000');
      ell(c, ex, ey, s * 0.03, s * 0.02, '#fff');
      ell(c, ex, ey, s * 0.013, s * 0.013, '#000');
    });
    c.fillStyle = '#000'; c.beginPath(); c.ellipse(cx, h * 0.53, s * 0.17, s * 0.07, 0, 0, TAU); c.fill();
    c.fillStyle = red ? '#ff6060' : '#fff'; c.fillRect(cx - s * 0.13, h * 0.52, s * 0.26, s * 0.02);
    c.fillStyle = red ? '#300' : '#c00';
    c.textAlign = 'center'; c.font = `bold ${s * 0.07}px serif`;
    c.fillText('お　知　ら　せ', cx, h * 0.74);
    c.font = `${s * 0.04}px serif`;
    c.fillText('この警告信号は品質管理用の', cx, h * 0.82);
    c.fillText('信号であります。', cx, h * 0.87);
    c.fillText('（異常ではありません）', cx, h * 0.93);
    c.restore();
    grain(c, w, h, 0.05, '0,0,0', 0.3);
  };

  D.hanged = (c, w, h) => {
    lin(c, w, h, ['#3c3c3c', '#151515']); grain(c, w, h, 0.05, '0,0,0', 0.5);
    const s = Math.min(w, h), cx = w / 2;
    c.strokeStyle = '#8a7a5a'; c.lineWidth = s * 0.018;
    c.beginPath(); c.moveTo(cx + s * 0.02, 0); c.lineTo(cx + s * 0.04, h * 0.24); c.stroke();
    // 白衣
    const g = c.createLinearGradient(cx - s * 0.2, 0, cx + s * 0.2, 0);
    g.addColorStop(0, '#6e6e6e'); g.addColorStop(0.5, '#d8d8d8'); g.addColorStop(1, '#6e6e6e');
    c.fillStyle = g; c.beginPath();
    c.moveTo(cx - s * 0.12, h * 0.4); c.lineTo(cx + s * 0.12, h * 0.4);
    c.lineTo(cx + s * 0.17, h * 0.88); c.lineTo(cx - s * 0.17, h * 0.88); c.fill();
    c.strokeStyle = '#cfe0e0'; c.lineWidth = s * 0.035; c.lineCap = 'round';
    [[-0.13, -0.16], [0.13, 0.16]].forEach(([a, b]) => { c.beginPath(); c.moveTo(cx + s * a, h * 0.45); c.lineTo(cx + s * b, h * 0.72); c.stroke(); });
    c.strokeStyle = '#7a0000'; c.lineWidth = 2;
    [[-0.155, 0.6], [0.155, 0.62]].forEach(([a, y]) => { c.beginPath(); c.moveTo(cx + s * a, h * y); c.lineTo(cx + s * a * 1.02, h * (y + 0.1)); c.stroke(); });
    c.strokeStyle = '#bccbcb'; c.lineWidth = s * 0.03;
    [[-0.05, -0.06], [0.05, 0.04]].forEach(([a, b]) => { c.beginPath(); c.moveTo(cx + s * a, h * 0.88); c.lineTo(cx + s * b, h * 0.99); c.stroke(); });
    c.save(); c.translate(cx + s * 0.04, h * 0.3); c.rotate(0.28);
    hairLong(c, 0, -s * 0.19, s * 0.16, s * 0.62);
    face(c, 0, 0, s * 0.1, s * 0.14, '#cfe0e0', '#4a6262');
    hollow(c, -s * 0.04, -s * 0.01, s * 0.025, s * 0.02);
    hollow(c, s * 0.04, -s * 0.01, s * 0.025, s * 0.02);
    tongue(c, 0, s * 0.07, s * 0.025, s * 0.14);
    strands(c, 0, -s * 0.15, s * 0.1, s * 0.12, 25, 'rgba(0,0,0,.6)');
    c.restore();
    vignette(c, w, h, 0.7);
  };

  D.tamoru = (c, w, h) => {
    fill(c, w, h, '#0b0b0b');
    const s = Math.min(w, h), cx = w / 2, cy = h * 0.5;
    glow(c, cx, cy, s * 0.6, 'rgba(90,90,90,.35)');
    ell(c, cx, cy - s * 0.04, s * 0.37, s * 0.36, '#050505');
    face(c, cx, cy + s * 0.08, s * 0.24, s * 0.27, '#86cadb', '#163c48');
    bangs(c, cx, cy - s * 0.4, cy - s * 0.04, s * 0.3);
    eye(c, cx - s * 0.11, cy + s * 0.03, s * 0.075, s * 0.03, 0.45, '#cfe2e8', '#000', { lookX: -0.3, shine: false });
    eye(c, cx + s * 0.12, cy - s * 0.0, s * 0.085, s * 0.035, 0.45, '#cfe2e8', '#000', { lookX: 0.4, shine: false });
    // 沒有鼻子：只留平坦的陰影
    ell(c, cx, cy + s * 0.12, s * 0.03, s * 0.05, 'rgba(255,255,255,.08)');
    grin(c, cx, cy + s * 0.2, s * 0.12, s * 0.09);
    vignette(c, w, h, 0.85);
  };

  D.tomato = (c, w, h) => {
    fill(c, w, h, '#040000');
    const s = Math.min(w, h), cx = w / 2, cy = h * 0.5;
    c.strokeStyle = 'rgba(160,160,160,.6)'; c.lineWidth = 1;
    for (let i = 0; i < 30; i++) {
      const d = R() < 0.5 ? -1 : 1;
      c.beginPath(); c.moveTo(cx, cy - s * 0.42); c.quadraticCurveTo(cx + d * s * (0.35 + R() * 0.1), cy - s * 0.3, cx + d * s * (0.34 + R() * 0.08), cy + s * 0.2 + R() * s * 0.1); c.stroke();
    }
    face(c, cx, cy, s * 0.26, s * 0.33, '#a8b0a8', '#2c2f2c');
    c.save(); c.beginPath(); c.ellipse(cx, cy, s * 0.26, s * 0.33, 0, 0, TAU); c.clip();
    const g = c.createLinearGradient(0, cy - s * 0.33, 0, cy);
    g.addColorStop(0, 'rgba(120,0,0,.98)'); g.addColorStop(1, 'rgba(120,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) drip(c, cx - s * 0.24 + R() * s * 0.48, cy - s * 0.3, s * (0.15 + R() * 0.45), s * (0.015 + R() * 0.02), 'rgba(110,0,0,.85)');
    c.restore();
    [-1, 1].forEach(d => { glow(c, cx + d * s * 0.1, cy - s * 0.03, s * 0.08, 'rgba(255,255,255,.4)'); ell(c, cx + d * s * 0.1, cy - s * 0.03, s * 0.05, s * 0.02, '#f6f6f6'); });
    nose(c, cx, cy + s * 0.07, s * 0.06);
    grin(c, cx, cy + s * 0.16, s * 0.12, s * 0.07);
    c.fillStyle = '#5a0000';
    for (let i = 0; i < 20; i++) ell(c, cx - s * 0.2 + R() * s * 0.4, cy + s * 0.33 + R() * s * 0.04, s * 0.03, s * 0.02, '#6a0000');
  };

  D.jker = (c, w, h) => {
    lin(c, w, h, ['#666', '#3a3a3a', '#1e1e1e']); grain(c, w, h, 0.04, '0,0,0', 0.4);
    const u = h / 100, cx = w / 2;
    c.fillStyle = 'rgba(0,0,0,.4)'; ell(c, cx, 96 * u, 16 * u, 2.5 * u, 'rgba(0,0,0,.45)');
    c.fillStyle = '#d8d8d8'; c.fillRect(cx - 7 * u, 66 * u, 5 * u, 14 * u); c.fillRect(cx + 2 * u, 66 * u, 5 * u, 14 * u);
    c.fillStyle = '#0c0c0c'; c.fillRect(cx - 7.3 * u, 78 * u, 5.6 * u, 17 * u); c.fillRect(cx + 1.7 * u, 78 * u, 5.6 * u, 17 * u);
    c.fillStyle = '#232b55'; c.beginPath(); c.moveTo(cx - 10 * u, 50 * u); c.lineTo(cx + 10 * u, 50 * u); c.lineTo(cx + 15 * u, 68 * u); c.lineTo(cx - 15 * u, 68 * u); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1;
    for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(cx + i * 1.6 * u, 51 * u); c.lineTo(cx + i * 2.4 * u, 68 * u); c.stroke(); }
    c.strokeStyle = '#d8d8d0'; c.lineWidth = 5 * u; c.lineCap = 'round';
    [[-1], [1]].forEach(([d]) => { c.beginPath(); c.moveTo(cx + d * 11 * u, 30 * u); c.lineTo(cx + d * 14 * u, 50 * u); c.lineTo(cx + d * 15 * u, 60 * u); c.stroke(); });
    hand(c, cx - 15 * u, 63 * u, 4 * u, -1, '#c8c8c0'); hand(c, cx + 15 * u, 63 * u, 4 * u, 1, '#c8c8c0');
    c.fillStyle = '#e8e4d8'; c.beginPath(); c.moveTo(cx - 12 * u, 28 * u); c.lineTo(cx + 12 * u, 28 * u); c.lineTo(cx + 10 * u, 52 * u); c.lineTo(cx - 10 * u, 52 * u); c.fill();
    c.fillStyle = '#232b55'; c.beginPath(); c.moveTo(cx - 12 * u, 27 * u); c.lineTo(cx + 12 * u, 27 * u); c.lineTo(cx, 40 * u); c.fill();
    c.fillStyle = '#8a1010'; c.beginPath(); c.moveTo(cx - 2 * u, 38 * u); c.lineTo(cx + 2 * u, 38 * u); c.lineTo(cx + 1 * u, 48 * u); c.lineTo(cx - 1 * u, 48 * u); c.fill();
    hairLong(c, cx, 4 * u, 8 * u, 42 * u);
    face(c, cx, 15 * u, 5 * u, 7 * u, '#ece8e0', '#8a8a80');
    bangs(c, cx, 6 * u, 11 * u, 5.5 * u);
    eye(c, cx - 2 * u, 14 * u, 1.3 * u, 0.9 * u, 0.4, '#eee', '#000', { shine: false });
    eye(c, cx + 2 * u, 14 * u, 1.3 * u, 0.9 * u, 0.4, '#eee', '#000', { shine: false });
    mouth(c, cx, 19 * u, 2.4 * u, 1.3 * u, { inner: '#300' });
    tongue(c, cx, 19.5 * u, 1.1 * u, 9 * u);
    splatter(c, cx, 50 * u, 32 * u, 90 * u, 260);
    for (let i = 0; i < 8; i++) drip(c, cx - 4 * u + R() * 8 * u, 10 * u, 6 * u + R() * 8 * u, 0.8 * u);
  };

  D.shinshutsu = (c, w, h) => {
    fill(c, w, h, '#f2f2f2');
    const s = Math.min(w, h), cx = w / 2, cy = h * 0.48;
    hairLong(c, cx, h * 0.04, s * 0.27, h * 0.96);
    face(c, cx, cy, s * 0.16, s * 0.22, '#fafafa', '#6c6c6c');
    bangs(c, cx, h * 0.12, cy - s * 0.1, s * 0.2);
    ell(c, cx - s * 0.065, cy - s * 0.03, s * 0.045, s * 0.018, 'rgba(0,0,0,.08)');
    ell(c, cx + s * 0.065, cy - s * 0.03, s * 0.045, s * 0.018, 'rgba(0,0,0,.08)');
    nose(c, cx, cy + s * 0.05, s * 0.05);
    grin(c, cx, cy + s * 0.1, s * 0.11, s * 0.07);
    grain(c, w, h, 0.08, '0,0,0', 0.35);
  };

  function dollBody(c, w, h, o) {
    const s = Math.min(w, h), cx = w / 2, u = h / 100;
    c.fillStyle = o.kimono; c.beginPath();
    c.moveTo(cx - 8 * u, 33 * u); c.lineTo(cx + 8 * u, 33 * u);
    c.lineTo(cx + 26 * u, 52 * u); c.lineTo(cx + 22 * u, 66 * u); c.lineTo(cx + 13 * u, 62 * u);
    c.lineTo(cx + 13 * u, 98 * u); c.lineTo(cx - 13 * u, 98 * u);
    c.lineTo(cx - 13 * u, 62 * u); c.lineTo(cx - 22 * u, 66 * u); c.lineTo(cx - 26 * u, 52 * u); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(cx - 7 * u, 33 * u); c.lineTo(cx + 4 * u, 48 * u); c.moveTo(cx + 7 * u, 33 * u); c.lineTo(cx - 2 * u, 44 * u); c.moveTo(cx + 2 * u, 55 * u); c.lineTo(cx + 3 * u, 98 * u); c.stroke();
    if (o.flowers) for (let i = 0; i < 26; i++) {
      const fx = cx + (R() - 0.5) * 40 * u, fy = 40 * u + R() * 58 * u, r = (0.8 + R()) * u;
      if (Math.abs(fx - cx) > (fy < 62 * u ? 24 : 13) * u) continue;
      for (let p = 0; p < 5; p++) ell(c, fx + Math.cos(p * 1.256) * r, fy + Math.sin(p * 1.256) * r, r * 0.7, r * 0.7, R() < 0.5 ? '#f3e6e0' : '#e8a0b0');
      ell(c, fx, fy, r * 0.4, r * 0.4, '#d8b040');
    }
    c.fillStyle = o.obi; c.fillRect(cx - 12 * u, 46 * u, 24 * u, 8 * u);
    c.fillStyle = o.obi2 || '#7a1a1a'; c.fillRect(cx - 12 * u, 49 * u, 24 * u, 1.5 * u);
    c.fillStyle = '#050505';
    c.fillRect(cx - 10 * u, 12 * u, 20 * u, o.long ? 28 * u : 16 * u);
    face(c, cx, 21 * u, 7.5 * u, 9 * u, o.skin || '#f7f7f2', '#b8b8ac');
    c.beginPath(); c.ellipse(cx, 15 * u, 10 * u, 8 * u, 0, Math.PI, 0); c.fillStyle = '#050505'; c.fill();
    c.fillRect(cx - 10 * u, 15 * u, 20 * u, 2.5 * u);
    return { s, cx, u };
  }

  D.ichimatsu = (c, w, h) => {
    lin(c, w, h, ['#0a1830', '#1c3550', '#050a12']); ripples(c, w, h, '#8fb8d8');
    const { cx, u } = dollBody(c, w, h, { kimono: '#a41c14', obi: '#c8a040', flowers: true, long: true });
    ell(c, cx - 2.6 * u, 21 * u, 1.3 * u, 0.9 * u, '#050505'); ell(c, cx + 2.6 * u, 21 * u, 1.3 * u, 0.9 * u, '#050505');
    ell(c, cx, 26.5 * u, 1.2 * u, 0.7 * u, '#a01010');
    vignette(c, w, h, 0.6);
  };

  D.ichimatsuko_s = (c, w, h) => {
    fill(c, w, h, '#7a0000'); grain(c, w, h, 0.03, '0,0,0', 0.4);
    const { cx, u } = dollBody(c, w, h, { kimono: '#a8a8a8', obi: '#5a5a5a', obi2: '#333', long: true });
    ell(c, cx - 2.5 * u, 21 * u, 1 * u, 0.6 * u, '#111'); ell(c, cx + 2.5 * u, 21 * u, 1 * u, 0.6 * u, '#111');
    c.strokeStyle = '#555'; c.lineWidth = 1; c.beginPath(); c.arc(cx, 24 * u, 1.2 * u, 0.2, Math.PI - 0.2); c.stroke();
    ell(c, cx, 26 * u, 1 * u, 0.6 * u, '#6a2020');
    c.strokeStyle = '#050505'; c.lineWidth = 1.2;
    c.beginPath(); c.ellipse(cx - 3 * u, 6 * u, 3 * u, 2 * u, 0, 0, TAU); c.ellipse(cx + 3 * u, 6 * u, 3 * u, 2 * u, 0, 0, TAU); c.stroke();
  };

  D.ichimatsuko = (c, w, h) => {
    fill(c, w, h, '#0c0000');
    glow(c, w / 2, h * 0.45, Math.min(w, h) * 0.6, 'rgba(150,0,0,.45)');
    const s = Math.min(w, h), cx = w / 2, u = h / 100;
    c.fillStyle = '#7a5a50'; c.beginPath(); c.moveTo(cx - 10 * u, 50 * u); c.lineTo(cx + 10 * u, 50 * u); c.lineTo(cx + 32 * u, 95 * u); c.lineTo(cx - 32 * u, 95 * u); c.fill();
    c.fillStyle = '#e8e0d0'; c.fillRect(cx - 16 * u, 72 * u, 32 * u, 14 * u);
    c.fillStyle = '#c02040'; c.fillRect(cx - 16 * u, 77 * u, 32 * u, 1.5 * u);
    c.fillStyle = '#050505'; c.fillRect(cx - 17 * u, 14 * u, 34 * u, 36 * u);
    face(c, cx, 34 * u, 12 * u, 15 * u, '#f0f0f0', '#909090');
    c.beginPath(); c.ellipse(cx, 18 * u, 17 * u, 12 * u, 0, Math.PI, 0); c.fillStyle = '#050505'; c.fill();
    bangs(c, cx, 17 * u, 25 * u, 15 * u);
    [-1, 1].forEach(d => { ell(c, cx + d * 5.5 * u, 30 * u, 3.6 * u, 3 * u, '#b03a3a'); eye(c, cx + d * 5.5 * u, 30 * u, 3 * u, 2.6 * u, 0.62, '#e8e0e0', '#050505', { shine: false }); });
    ell(c, cx, 36 * u, 1.5 * u, 1.2 * u, '#ccc');
    grin(c, cx, 40 * u, 7 * u, 4 * u);
    hand(c, cx - 13 * u, 66 * u, 9 * u, -1, '#8a8a8a'); hand(c, cx + 13 * u, 66 * u, 9 * u, 1, '#8a8a8a');
    vignette(c, w, h, 0.7);
  };

  D.mk2 = (c, w, h) => {
    fill(c, w, h, '#000');
    const s = Math.min(w, h), cx = w / 2;
    face(c, cx, h * 0.68, s * 0.22, s * 0.26, '#d8d8d8', '#5a5a5a');
    c.strokeStyle = '#bdbdbd'; c.lineWidth = s * 0.08; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx - s * 0.18, h * 0.6); c.lineTo(cx - s * 0.36, h * 0.48); c.moveTo(cx + s * 0.18, h * 0.6); c.lineTo(cx + s * 0.36, h * 0.48); c.stroke();
    c.beginPath(); c.moveTo(cx - s * 0.1, h * 0.88); c.lineTo(cx - s * 0.1, h * 0.98); c.moveTo(cx + s * 0.1, h * 0.88); c.lineTo(cx + s * 0.1, h * 0.98); c.stroke();
    face(c, cx, h * 0.3, s * 0.25, s * 0.25, '#ececec', '#6a6a6a');
    ell(c, cx + s * 0.24, h * 0.32, s * 0.04, s * 0.06, '#bbb');
    hollow(c, cx - s * 0.08, h * 0.32, s * 0.05, s * 0.04);
    hollow(c, cx + s * 0.08, h * 0.32, s * 0.05, s * 0.04);
    ell(c, cx - s * 0.07, h * 0.31, s * 0.012, s * 0.012, 'rgba(255,255,255,.6)');
    ell(c, cx, h * 0.4, s * 0.02, s * 0.015, 'rgba(0,0,0,.3)');
  };

  D.kageboshi = (c, w, h) => {
    lin(c, w, h, ['#1a0d22', '#05000a']);
    const s = Math.min(w, h), cx = w / 2;
    for (let i = 0; i < 6; i++) {
      const a = -0.5 + i * 0.2, d = i % 2 ? 1 : -1;
      hand(c, cx + d * s * (0.3 + R() * 0.12), h * (0.3 + i * 0.1), s * 0.12, d, 'rgba(30,20,40,.95)');
    }
    c.fillStyle = '#000';
    c.beginPath(); c.ellipse(cx, h * 0.32, s * 0.15, s * 0.19, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(cx - s * 0.12, h * 0.45); c.quadraticCurveTo(cx - s * 0.35, h * 0.6, cx - s * 0.3, h); c.lineTo(cx + s * 0.3, h); c.quadraticCurveTo(cx + s * 0.35, h * 0.6, cx + s * 0.12, h * 0.45); c.fill();
    [-1, 1].forEach(d => { glow(c, cx + d * s * 0.06, h * 0.3, s * 0.06, 'rgba(255,255,255,.5)'); ell(c, cx + d * s * 0.06, h * 0.3, s * 0.03, s * 0.012, '#fff'); });
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(cx - s * 0.06, h * 0.38); c.quadraticCurveTo(cx, h * 0.42, cx + s * 0.07, h * 0.37); c.stroke();
    grain(c, w, h, 0.03, '120,60,160', 0.25);
  };

  D.karasu = (c, w, h) => {
    fill(c, w, h, '#000');
    const s = Math.min(w, h), cx = w / 2, cy = h * 0.42;
    c.save(); c.shadowColor = '#c00'; c.shadowBlur = 18;
    c.fillStyle = '#050505'; c.beginPath();
    c.moveTo(cx, cy - s * 0.32);
    c.bezierCurveTo(cx + s * 0.25, cy - s * 0.32, cx + s * 0.2, cy, cx + s * 0.32, cy + s * 0.05);
    c.lineTo(cx + s * 0.48, cy - s * 0.1); c.lineTo(cx + s * 0.46, cy + s * 0.15);
    c.bezierCurveTo(cx + s * 0.35, cy + s * 0.32, cx + s * 0.1, cy + s * 0.2, cx, cy + s * 0.25);
    c.bezierCurveTo(cx - s * 0.1, cy + s * 0.2, cx - s * 0.35, cy + s * 0.32, cx - s * 0.46, cy + s * 0.15);
    c.lineTo(cx - s * 0.48, cy - s * 0.1); c.lineTo(cx - s * 0.32, cy + s * 0.05);
    c.bezierCurveTo(cx - s * 0.2, cy, cx - s * 0.25, cy - s * 0.32, cx, cy - s * 0.32);
    c.fill(); c.strokeStyle = '#a00'; c.lineWidth = 2; c.stroke(); c.restore();
    c.strokeStyle = '#900'; c.lineWidth = 1;
    for (let i = 0; i < 14; i++) { const x = cx + s * (0.33 + i * 0.009); c.beginPath(); c.moveTo(x, cy + s * 0.02); c.lineTo(x + 2, cy + s * 0.07); c.stroke(); c.beginPath(); c.moveTo(2 * cx - x, cy + s * 0.02); c.lineTo(2 * cx - x - 2, cy + s * 0.07); c.stroke(); }
    face(c, cx, cy, s * 0.09, s * 0.15, '#ffffff', '#8a8a8a');
    hollow(c, cx - s * 0.04, cy - s * 0.02, s * 0.025, s * 0.01, '#300');
    hollow(c, cx + s * 0.04, cy - s * 0.02, s * 0.025, s * 0.01, '#300');
    nose(c, cx, cy + s * 0.04, s * 0.035);
    ell(c, cx, cy + s * 0.1, s * 0.035, s * 0.015, '#8a1010');
    tongue(c, cx, cy + s * 0.1, s * 0.025, s * 0.3);
    grain(c, w, h, 0.03, '255,255,255', 0.25);
  };

  D.lady404 = (c, w, h) => {
    fill(c, w, h, '#0c0c0c');
    const s = Math.min(w, h), cx = w / 2, cy = h * 0.45;
    hairLong(c, cx, h * 0.05, s * 0.3, h * 0.95, '#1a1a1a');
    face(c, cx, cy, s * 0.17, s * 0.24, '#5a6a80', '#1a1e26');
    c.fillStyle = '#060606'; c.beginPath(); c.moveTo(cx - s * 0.18, cy - s * 0.12); c.lineTo(cx, h * 0.12); c.lineTo(cx + s * 0.18, cy - s * 0.12); c.lineTo(cx + s * 0.2, h * 0.1); c.lineTo(cx - s * 0.2, h * 0.1); c.fill();
    c.strokeStyle = 'rgba(5,5,10,.8)'; c.lineWidth = Math.max(1, s * 0.008);
    for (let i = 0; i < 5; i++) {
      let x = cx - s * 0.1 + i * s * 0.05, y = cy - s * 0.2;
      c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 4; k++) { x += (R() - 0.5) * s * 0.03; y += s * 0.025; c.lineTo(x, y); }
      c.stroke();
    }
    [-1, 1].forEach(d => { eye(c, cx + d * s * 0.07, cy - s * 0.03, s * 0.055, s * 0.05, 0.6, '#c8c8c8', '#050505', { shine: false }); });
    c.fillStyle = '#2a2a2a'; c.beginPath();
    c.moveTo(cx - s * 0.17, cy + s * 0.03); c.lineTo(cx + s * 0.17, cy + s * 0.03);
    c.lineTo(cx + s * 0.15, cy + s * 0.22); c.quadraticCurveTo(cx, cy + s * 0.27, cx - s * 0.15, cy + s * 0.22); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1.5;
    for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(cx - s * 0.16, cy + s * (0.03 + i * 0.05)); c.lineTo(cx + s * 0.16, cy + s * (0.03 + i * 0.05)); c.stroke(); }
    c.save(); c.translate(cx + s * 0.32, h * 0.85); c.rotate(-0.08);
    const g = c.createLinearGradient(-6, 0, 6, 0); g.addColorStop(0, '#444'); g.addColorStop(0.5, '#ddd'); g.addColorStop(1, '#555');
    c.fillStyle = g; c.beginPath(); c.moveTo(-s * 0.015, 0); c.lineTo(0, -s * 0.38); c.lineTo(s * 0.015, 0); c.fill();
    ell(c, 0, -s * 0.05, 3, 3, '#222');
    c.restore();
    vignette(c, w, h, 0.85);
  };

  D.nini = (c, w, h) => {
    fill(c, w, h, '#020202');
    const s = Math.min(w, h), cx = w / 2, cy = h * 0.48;
    face(c, cx, cy, s * 0.36, s * 0.44, '#c0c8d0', '#3a4048');
    c.save(); c.beginPath(); c.ellipse(cx, cy, s * 0.36, s * 0.44, 0, 0, TAU); c.clip();
    c.fillStyle = '#4a0505'; c.beginPath();
    c.moveTo(cx + s * 0.05, cy - s * 0.5); c.lineTo(cx + s * 0.12, cy - s * 0.1); c.lineTo(cx - s * 0.05, cy + s * 0.12); c.lineTo(cx - s * 0.4, cy + s * 0.18); c.lineTo(cx - s * 0.4, cy + s * 0.5); c.lineTo(cx + s * 0.5, cy + s * 0.5); c.lineTo(cx + s * 0.5, cy - s * 0.5); c.fill();
    splatter(c, cx + s * 0.2, cy + s * 0.1, s * 0.4, s * 0.7, 140, '150,20,20');
    c.restore();
    eye(c, cx - s * 0.15, cy - s * 0.12, s * 0.09, s * 0.05, 0.42, '#e8e8e8', '#050505', { shine: false });
    c.strokeStyle = '#5a0000'; c.lineWidth = s * 0.02; c.beginPath(); c.moveTo(cx + s * 0.18, cy - s * 0.05); c.quadraticCurveTo(cx + s * 0.24, cy - s * 0.12, cx + s * 0.26, cy - s * 0.18); c.stroke();
    eye(c, cx + s * 0.27, cy - s * 0.24, s * 0.1, s * 0.1, 0.25, '#f2f2f2', '#050505', { veins: true, lookX: 0.4, lookY: 0.3, shine: false });
    nose(c, cx - s * 0.03, cy + s * 0.05, s * 0.09);
    mouth(c, cx, cy + s * 0.3, s * 0.1, s * 0.08, { inner: '#200', lip: '#3a0000' });
    strands(c, cx, cy - s * 0.48, s * 0.35, cy + s * 0.4, 30, 'rgba(0,0,0,.8)');
  };

  D.eyedaddy = (c, w, h) => {
    fill(c, w, h, '#140404'); glow(c, w / 2, h / 2, Math.min(w, h) * 0.6, 'rgba(120,20,20,.4)');
    const s = Math.min(w, h), cx = w / 2, cy = h * 0.45;
    c.lineCap = 'round';
    [-1, 1].forEach(d => {
      for (let i = 0; i < 4; i++) {
        const y0 = cy + s * (i * 0.07 - 0.05);
        c.strokeStyle = '#111'; c.lineWidth = s * 0.045;
        c.beginPath(); c.moveTo(cx + d * s * 0.15, y0);
        c.quadraticCurveTo(cx + d * s * (0.4 + i * 0.03), y0 - s * 0.2, cx + d * s * (0.45 + i * 0.01), y0 + s * (0.25 + i * 0.03)); c.stroke();
        c.strokeStyle = '#3a3a3a'; c.lineWidth = 1;
        for (let k = 0; k < 18; k++) { const t = k / 18, x = cx + d * s * (0.15 + t * 0.3), y = y0 - s * 0.12 * Math.sin(t * 3); c.beginPath(); c.moveTo(x, y); c.lineTo(x + d * 6, y - 7); c.stroke(); }
      }
    });
    ell(c, cx, cy - s * 0.08, s * 0.22, s * 0.25, '#060606');
    face(c, cx, cy + s * 0.05, s * 0.18, s * 0.25, '#d0d0d0', '#555');
    const r = s * 0.032;
    for (let row = 0; row < 5; row++) for (let col = 0; col < 5 - Math.abs(row - 2) % 3 + (row === 2 ? 0 : 0); col++) {
      const n = row === 2 ? 5 : row === 1 || row === 3 ? 4 : 3;
      if (col >= n) continue;
      const ex = cx + (col - (n - 1) / 2) * r * 2.05, ey = cy - s * 0.07 + row * r * 1.8;
      if (R() < 0.3) { ell(c, ex, ey, r, r, '#bfb39a'); for (let k = 0; k < 8; k++) ell(c, ex + (R() - 0.5) * r, ey + (R() - 0.5) * r, r * 0.12, r * 0.12, '#4a3a2a'); }
      else eye(c, ex, ey, r, r, 0.3, '#e8e2d2', '#3a2a1a', { rim: '#8a7a6a' });
    }
    mouth(c, cx, cy + s * 0.24, s * 0.07, s * 0.07, { inner: '#000', toothCol: '#ccc' });
    grain(c, w, h, 0.02, '0,0,0', 0.4);
  };

  D.pieyama = (c, w, h) => {
    fill(c, w, h, '#000');
    const s = Math.min(w, h), cx = w / 2, cy = h * 0.4;
    const g = c.createRadialGradient(cx, h * 0.8, s * 0.05, cx, h * 0.8, s * 0.6);
    g.addColorStop(0, '#9a9a9a'); g.addColorStop(1, '#1a1a1a');
    c.fillStyle = g; c.beginPath(); c.ellipse(cx, h * 0.95, s * 0.48, s * 0.4, 0, Math.PI, 0); c.fill();
    hand(c, cx - s * 0.38, cy, s * 0.16, -1, '#5a5a5a'); hand(c, cx + s * 0.38, cy, s * 0.16, 1, '#5a5a5a');
    face(c, cx, cy, s * 0.17, s * 0.22, '#f4f4f4', '#8a8a8a');
    c.strokeStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(cx, cy - s * 0.12 - i * 4, s * 0.1, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); }
    [-1, 1].forEach(d => {
      const ex = cx + d * s * 0.07, ey = cy - s * 0.02;
      c.fillStyle = 'rgba(20,150,200,.85)'; c.beginPath();
      c.moveTo(ex, ey - s * 0.09); c.lineTo(ex + d * s * 0.05, ey); c.lineTo(ex, ey + s * 0.1); c.lineTo(ex - d * s * 0.04, ey); c.fill();
      eye(c, ex, ey, s * 0.03, s * 0.022, 0.4, '#f4f4f4', '#111');
      c.strokeStyle = '#000'; c.lineWidth = s * 0.012; c.beginPath(); c.arc(ex, ey - s * 0.08, s * 0.04, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    });
    nose(c, cx, cy + s * 0.05, s * 0.04);
    mouth(c, cx, cy + s * 0.13, s * 0.08, s * 0.05, { inner: '#200', lip: '#b01010', toothCol: '#ddd' });
    tongue(c, cx, cy + s * 0.14, s * 0.035, s * 0.32);
    grain(c, w, h, 0.02, '255,255,255', 0.15);
  };

  D.mimi = (c, w, h) => {
    fill(c, w, h, '#fff');
    const s = Math.min(w, h), cx = w / 2;
    const cols = ['#f8a0a0', '#a0d0f8', '#c0f0a0', '#f8e0a0', '#e0b0f8'];
    for (let i = 0; i < 18; i++) {
      const x = R() * w, y = R() * h, col = cols[i % 5];
      ell(c, x, y, 9, 8, col); [-1, -0.35, 0.35, 1].forEach(a => ell(c, x + a * 9, y - 11 + Math.abs(a) * 4, 3.5, 4, col));
    }
    c.fillStyle = '#5a4a8a'; c.beginPath(); c.moveTo(cx - s * 0.2, h * 0.22); c.quadraticCurveTo(cx - s * 0.35, h * 0.55, cx - s * 0.12, h * 0.6); c.lineTo(cx + s * 0.15, h * 0.5); c.quadraticCurveTo(cx + s * 0.25, h * 0.3, cx + s * 0.2, h * 0.22); c.fill();
    c.fillStyle = '#fff'; c.strokeStyle = '#aaa'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(cx - s * 0.11, h * 0.48); c.lineTo(cx + s * 0.11, h * 0.48); c.lineTo(cx + s * 0.14, h * 0.7); c.lineTo(cx - s * 0.14, h * 0.7); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#f6f6f6'; c.fillRect(cx - s * 0.09, h * 0.7, s * 0.06, s * 0.2); c.fillRect(cx + s * 0.03, h * 0.7, s * 0.06, s * 0.2);
    c.strokeStyle = '#ddd'; c.lineWidth = s * 0.03; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx + s * 0.12, h * 0.65); c.quadraticCurveTo(cx + s * 0.3, h * 0.7, cx + s * 0.25, h * 0.55); c.stroke();
    ell(c, cx, h * 0.33, s * 0.16, s * 0.15, '#ffe8dc');
    c.fillStyle = '#5a4a8a'; c.beginPath(); c.ellipse(cx, h * 0.27, s * 0.17, s * 0.1, 0, Math.PI, 0); c.fill();
    bangs(c, cx, h * 0.25, h * 0.28, s * 0.16, '#5a4a8a');
    [-1, 1].forEach(d => {
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(cx + d * s * 0.06, h * 0.2); c.lineTo(cx + d * s * 0.15, h * 0.1); c.lineTo(cx + d * s * 0.16, h * 0.23); c.fill();
      c.fillStyle = '#f8c0c8'; c.beginPath(); c.moveTo(cx + d * s * 0.09, h * 0.2); c.lineTo(cx + d * s * 0.14, h * 0.14); c.lineTo(cx + d * s * 0.145, h * 0.21); c.fill();
      ell(c, cx + d * s * 0.065, h * 0.34, s * 0.04, s * 0.05, '#2a8a3a');
      ell(c, cx + d * s * 0.065, h * 0.345, s * 0.02, s * 0.025, '#0a3a10');
      ell(c, cx + d * s * 0.055, h * 0.325, s * 0.012, s * 0.012, '#fff');
      ell(c, cx + d * s * 0.1, h * 0.38, s * 0.025, s * 0.012, 'rgba(255,120,140,.4)');
    });
    c.fillStyle = '#c02030'; c.beginPath(); c.arc(cx, h * 0.39, s * 0.02, 0, Math.PI); c.fill();
    ell(c, cx, h * 0.47, s * 0.02, s * 0.02, '#e8c030');
  };

  D.yukihito = (c, w, h) => {
    fill(c, w, h, '#000');
    const u = h / 100, cx = w / 2;
    c.fillStyle = '#e8e2d2'; c.beginPath();
    c.moveTo(cx - 6 * u, 4 * u); c.lineTo(cx + 6 * u, 4 * u); c.lineTo(cx + 16 * u, 10 * u); c.lineTo(cx + 18 * u, 48 * u); c.lineTo(cx - 18 * u, 48 * u); c.lineTo(cx - 16 * u, 10 * u); c.closePath(); c.fill();
    c.fillStyle = '#0a0a0a'; c.fillRect(cx - 14 * u, 46 * u, 13 * u, 50 * u); c.fillRect(cx + 1 * u, 46 * u, 13 * u, 50 * u);
    splatter(c, cx, 25 * u, 34 * u, 40 * u, 220, '130,0,0');
    for (let i = 0; i < 20; i++) ell(c, cx + (R() - 0.5) * 28 * u, 10 * u + R() * 35 * u, u + R() * 1.5 * u, u + R() * 1.5 * u, 'rgba(60,0,0,.8)');
    ell(c, cx - 7 * u, 97 * u, 4 * u, 1.5 * u, '#ccc'); ell(c, cx + 7 * u, 97 * u, 4 * u, 1.5 * u, '#ccc');
  };

  D.doll = (c, w, h) => {
    fill(c, w, h, '#5a2440');
    const s = Math.min(w, h), cx = w / 2, cy = h / 2;
    const parts = [[0.02, -0.28, 0.16, 0.16], [0, 0, 0.2, 0.22], [-0.2, 0.02, 0.06, 0.18], [0.2, 0.02, 0.06, 0.18], [-0.15, 0.3, 0.07, 0.17], [0.12, 0.32, 0.07, 0.17]];
    parts.forEach(([x, y, rx, ry]) => {
      ell(c, cx + x * s, cy + y * s, rx * s, ry * s, '#2a0a18');
      c.strokeStyle = 'rgba(200,170,220,.35)'; c.lineWidth = 1;
      for (let i = 0; i < 70; i++) {
        const a = R() * TAU, b = a + 0.6 + R() * 0.4;
        c.beginPath(); c.moveTo(cx + x * s + Math.cos(a) * rx * s * R(), cy + y * s + Math.sin(a) * ry * s * R());
        c.lineTo(cx + x * s + Math.cos(b) * rx * s * R(), cy + y * s + Math.sin(b) * ry * s * R()); c.stroke();
      }
    });
    ell(c, cx + 0.04 * s, cy - 0.34 * s, 0.13 * s, 0.09 * s, 'rgba(120,80,120,.7)');
  };

  D.eyeball = (c, w, h) => {
    const s = Math.min(w, h), cx = w / 2;
    c.clearRect(0, 0, w, h);
    c.strokeStyle = '#3a0a4a'; c.lineWidth = s * 0.1; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx, h * 0.45); c.bezierCurveTo(cx + s * 0.25, h * 0.6, cx - s * 0.25, h * 0.75, cx, h * 0.95); c.stroke();
    ell(c, cx, h * 0.3, s * 0.28, s * 0.28, '#5a1a6a');
    eye(c, cx, h * 0.3, s * 0.26, s * 0.14, 0.35, '#f4f4f4', '#111');
  };

  D.heart = (c, w, h) => {
    fill(c, w, h, '#000');
    const s = Math.min(w, h), cx = w / 2, cy = h / 2;
    c.save(); c.translate(cx, cy);
    c.fillStyle = '#8a1a1a'; c.beginPath();
    c.moveTo(0, s * 0.35); c.bezierCurveTo(-s * 0.5, 0, -s * 0.3, -s * 0.38, 0, -s * 0.15);
    c.bezierCurveTo(s * 0.3, -s * 0.38, s * 0.5, 0, 0, s * 0.35); c.fill();
    c.strokeStyle = 'rgba(255,140,140,.35)';
    for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((R() - 0.5) * s * 0.4, (R() - 0.4) * s * 0.4, 5 + R() * 20, R() * 6, R() * 6 + 2); c.stroke(); }
    c.restore();
    eye(c, cx - s * 0.1, cy - s * 0.06, s * 0.05, s * 0.04, 0.4, '#eee', '#111');
    eye(c, cx + s * 0.1, cy - s * 0.06, s * 0.05, s * 0.04, 0.4, '#eee', '#111');
    mouth(c, cx, cy + s * 0.1, s * 0.12, s * 0.07, { inner: '#300', toothCol: '#eee' });
  };

  D.ruins = (c, w, h) => {
    lin(c, w, h, ['#3a3a40', '#8a8a90', '#2a2a2a']);
    const cx = w * 0.62, cy = h * 0.42, r = Math.min(w, h) * 0.3;
    c.strokeStyle = 'rgba(20,20,20,.85)'; c.lineWidth = 3;
    c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke();
    c.beginPath(); c.arc(cx, cy, r * 0.15, 0, TAU); c.stroke();
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU; if (i === 5 || i === 11) continue;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.stroke();
      c.fillStyle = 'rgba(20,20,20,.85)'; c.fillRect(cx + Math.cos(a) * r - 7, cy + Math.sin(a) * r, 14, 12);
    }
    c.lineWidth = 6; c.beginPath(); c.moveTo(cx - r * 0.6, h * 0.8); c.lineTo(cx, cy); c.lineTo(cx + r * 0.6, h * 0.8); c.stroke();
    c.fillStyle = '#151515'; c.fillRect(0, h * 0.8, w, h * 0.2);
    for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(30,40,20,.8)'; c.fillRect(R() * w, h * 0.78 + R() * 10, 2, -R() * 25); }
    c.fillStyle = 'rgba(15,15,15,.9)'; c.fillRect(w * 0.08, h * 0.45, w * 0.22, h * 0.35);
    c.beginPath(); c.moveTo(w * 0.06, h * 0.45); c.lineTo(w * 0.19, h * 0.33); c.lineTo(w * 0.32, h * 0.45); c.fill();
    grain(c, w, h, 0.06, '0,0,0', 0.5);
    vignette(c, w, h, 0.7);
  };

  return { draw: D, util: { grain, vignette } };
})();
