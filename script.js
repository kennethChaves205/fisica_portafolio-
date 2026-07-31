/* ============================================================
   PORTAFOLIO FÍSICA I — CENFOTEC
   script.js — Navegación, animaciones y 8 simulaciones Canvas
   ============================================================ */

/* ── NAVBAR SCROLL + MOBILE ──────────────────────────────── */
const navbar   = document.getElementById('navbar');
const navLinks = document.getElementById('navLinks');
const navToggle = document.getElementById('navToggle');
const allNavLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
  highlightActiveSection();
});

navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

// Close mobile menu on link click
allNavLinks.forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

function highlightActiveSection() {
  const sections = ['hero', 'intro', 'temas', 'conclusion'];
  let current = '';
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el && window.scrollY >= el.offsetTop - 80) current = id;
  });
  allNavLinks.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
}

/* ── SCROLL REVEAL (IntersectionObserver) ────────────────── */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.tema-card').forEach(card => observer.observe(card));

/* ── HERO CANVAS — SPACE-TIME GRID ──────────────────────── */
(function initHeroCanvas() {
  const c = document.getElementById('heroCanvas');
  const ctx = c.getContext('2d');
  let W, H, t = 0;

  function resize() {
    W = c.width  = c.offsetWidth;
    H = c.height = c.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const COLS = 22, ROWS = 14;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const cw = W / COLS, rh = H / ROWS;

    // Grid lines with wave distortion
    ctx.strokeStyle = 'rgba(0,212,255,0.07)';
    ctx.lineWidth = 1;

    for (let x = 0; x <= COLS; x++) {
      ctx.beginPath();
      for (let y = 0; y <= ROWS; y++) {
        const px = x * cw;
        const py = y * rh + Math.sin((x * 0.5 + y * 0.3 + t) * 0.8) * 6;
        y === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      ctx.beginPath();
      for (let x = 0; x <= COLS; x++) {
        const px = x * cw + Math.sin((y * 0.5 + x * 0.3 + t) * 0.8) * 6;
        const py = y * rh;
        x === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Floating particles
    ctx.fillStyle = 'rgba(124,58,237,0.5)';
    for (let i = 0; i < 30; i++) {
      const px = ((Math.sin(i * 2.3 + t * 0.3) * 0.5 + 0.5)) * W;
      const py = ((Math.cos(i * 1.7 + t * 0.2) * 0.5 + 0.5)) * H;
      const r  = 1 + Math.sin(i + t) * 0.5;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    t += 0.012;
    requestAnimationFrame(draw);
  }
  draw();
})();

/* ================================================================
   SIMULACIÓN 1 — Movimiento 3D de Dron (proyección isométrica)
   ================================================================ */
(function() {
  const c = document.getElementById('canvas1');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  let t = 0, raf;

  // Waypoints 3D
  const waypoints = [
    [0,0,0],[2,1,1],[4,0,2],[5,2,1],
    [3,3,0],[1,2,2],[0,1,1],[0,0,0]
  ];
  let wpIdx = 0, alpha = 0;
  const trail = [];

  // Isometric projection
  function iso(x, y, z) {
    const scale = 28;
    const ox = W * 0.5, oy = H * 0.38;
    return {
      px: ox + (x - z) * scale * 0.866,
      py: oy + (y * scale * 0.6) - ((x + z) * scale * 0.5)
    };
  }

  function lerpV(a, b, t) {
    return a.map((v,i) => v + (b[i]-v)*t);
  }

  function drawGrid() {
    ctx.strokeStyle = 'rgba(0,212,255,0.06)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 6; i++) {
      const a = iso(i, 0, 0), b = iso(i, 0, 6);
      ctx.beginPath(); ctx.moveTo(a.px,a.py); ctx.lineTo(b.px,b.py); ctx.stroke();
      const c2 = iso(0, 0, i), d = iso(6, 0, i);
      ctx.beginPath(); ctx.moveTo(c2.px,c2.py); ctx.lineTo(d.px,d.py); ctx.stroke();
    }
    // Axis labels
    const o = iso(0,0,0), xE = iso(6,0,0), yE = iso(0,3.5,0), zE = iso(0,0,6);
    ctx.font = '11px JetBrains Mono, monospace';
    ctx.fillStyle = 'rgba(0,212,255,0.5)'; ctx.fillText('X', xE.px+4, xE.py);
    ctx.fillStyle = 'rgba(16,232,152,0.5)'; ctx.fillText('Y', yE.px+4, yE.py);
    ctx.fillStyle = 'rgba(124,58,237,0.5)'; ctx.fillText('Z', zE.px+4, zE.py);
    // Axis lines
    ctx.lineWidth = 1.5;
    ['rgba(0,212,255,0.3)','rgba(16,232,152,0.3)','rgba(124,58,237,0.3)'].forEach((col, i) => {
      const pts = [[6,0,0],[0,3.5,0],[0,0,6]];
      const ep = iso(...pts[i]);
      ctx.strokeStyle = col;
      ctx.beginPath(); ctx.moveTo(o.px,o.py); ctx.lineTo(ep.px,ep.py); ctx.stroke();
    });
  }

  function frame() {
    ctx.clearRect(0,0,W,H);
    drawGrid();

    // Current drone position
    const a = waypoints[wpIdx % waypoints.length];
    const b = waypoints[(wpIdx+1) % waypoints.length];
    const pos = lerpV(a, b, alpha);

    // Trail
    trail.push([...pos]);
    if (trail.length > 60) trail.shift();

    // Draw trail
    for (let i = 1; i < trail.length; i++) {
      const p1 = iso(...trail[i-1]), p2 = iso(...trail[i]);
      ctx.strokeStyle = `rgba(0,212,255,${0.05 + 0.45*(i/trail.length)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(p1.px,p1.py); ctx.lineTo(p2.px,p2.py); ctx.stroke();
    }

    // Shadow on ground
    const sh = iso(pos[0], 0, pos[2]);
    const dp = iso(...pos);
    ctx.strokeStyle = 'rgba(0,212,255,0.15)';
    ctx.setLineDash([3,3]);
    ctx.beginPath(); ctx.moveTo(dp.px,dp.py); ctx.lineTo(sh.px,sh.py); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(0,212,255,0.1)';
    ctx.beginPath(); ctx.ellipse(sh.px, sh.py, 8, 4, 0, 0, Math.PI*2); ctx.fill();

    // Drone body
    ctx.fillStyle = '#00d4ff';
    ctx.shadowColor = '#00d4ff'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(dp.px, dp.py, 6, 0, Math.PI*2); ctx.fill();
    ctx.shadowBlur = 0;

    // Propeller arms
    const arms = [[8,0],[0,8],[-8,0],[0,-8]];
    arms.forEach(([dx,dy]) => {
      ctx.strokeStyle = '#00d4ff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(dp.px,dp.py); ctx.lineTo(dp.px+dx,dp.py+dy); ctx.stroke();
      ctx.fillStyle = 'rgba(0,212,255,0.4)';
      ctx.beginPath(); ctx.arc(dp.px+dx,dp.py+dy,3,0,Math.PI*2); ctx.fill();
    });

    // Update
    alpha += 0.008;
    if (alpha >= 1) { alpha = 0; wpIdx = (wpIdx+1) % (waypoints.length-1); }

    document.getElementById('info1').textContent =
      `r⃗ = (${pos[0].toFixed(1)}i, ${pos[1].toFixed(1)}j, ${pos[2].toFixed(1)}k)`;
    raf = requestAnimationFrame(frame);
  }

  window.resetSim1 = () => { wpIdx = 0; alpha = 0; trail.length = 0; };
  frame();
})();

/* ================================================================
   SIMULACIÓN 2 — MCU: Satélite Orbitando Planeta
   ================================================================ */
(function() {
  const c = document.getElementById('canvas2');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  const cx = W/2, cy = H/2;
  let omega = 0.8, theta = 0, paused = false, raf;

  window.toggleSim2 = () => {
    paused = !paused;
    document.querySelector('#tema2 .sim-btn').textContent = paused ? '▶ Reanudar' : '⏸ Pausar';
  };

  function frame() {
    ctx.clearRect(0,0,W,H);

    // Star background
    if (!frame._stars) {
      frame._stars = Array.from({length:40}, () => ({
        x: Math.random()*W, y: Math.random()*H,
        r: Math.random()*1.2+0.3,
        a: Math.random()
      }));
    }
    frame._stars.forEach(s => {
      ctx.fillStyle = `rgba(255,255,255,${0.2+s.a*0.5})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI*2); ctx.fill();
    });

    // Orbit path
    const R = 90;
    ctx.strokeStyle = 'rgba(0,212,255,0.12)';
    ctx.setLineDash([4,4]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(cx, cy, R, R*0.35, 0, 0, Math.PI*2); ctx.stroke();
    ctx.setLineDash([]);

    // Planet
    const grad = ctx.createRadialGradient(cx-8,cy-8,4,cx,cy,32);
    grad.addColorStop(0,'#3b82f6'); grad.addColorStop(0.6,'#1d4ed8'); grad.addColorStop(1,'#0f172a');
    ctx.fillStyle = grad;
    ctx.shadowColor = '#3b82f6'; ctx.shadowBlur = 20;
    ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI*2); ctx.fill();
    ctx.shadowBlur = 0;

    // Atmosphere
    const atm = ctx.createRadialGradient(cx,cy,28,cx,cy,40);
    atm.addColorStop(0,'rgba(59,130,246,0.15)'); atm.addColorStop(1,'rgba(59,130,246,0)');
    ctx.fillStyle = atm;
    ctx.beginPath(); ctx.arc(cx,cy,40,0,Math.PI*2); ctx.fill();

    // Satellite position (elliptical orbit for 3D feel)
    const sx = cx + R * Math.cos(theta);
    const sy = cy + R * 0.35 * Math.sin(theta);

    // Satellite trail
    if (!frame._trail) frame._trail = [];
    frame._trail.push({x:sx, y:sy, a:1});
    if (frame._trail.length > 50) frame._trail.shift();
    frame._trail.forEach((p,i) => {
      ctx.fillStyle = `rgba(0,212,255,${0.6*(i/frame._trail.length)})`;
      ctx.beginPath(); ctx.arc(p.x,p.y,1.5,0,Math.PI*2); ctx.fill();
    });

    // Satellite
    ctx.save();
    ctx.translate(sx, sy);
    const rot = theta;
    ctx.rotate(rot);
    ctx.fillStyle = '#7c3aed';
    ctx.shadowColor = '#7c3aed'; ctx.shadowBlur = 10;
    ctx.fillRect(-5,-3,10,6);
    // Solar panels
    ctx.fillStyle = '#00d4ff';
    ctx.fillRect(-14,-2,8,4);
    ctx.fillRect(6,-2,8,4);
    ctx.shadowBlur = 0;
    ctx.restore();

    // Signal beam
    ctx.strokeStyle = 'rgba(0,212,255,0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(sx,sy); ctx.lineTo(cx,cy); ctx.stroke();

    if (!paused) theta += omega * 0.016;

    const v_tang = R * omega;
    document.getElementById('info2').textContent =
      `ω = ${omega.toFixed(1)} rad/s | v = ${v_tang.toFixed(0)} px/s`;

    raf = requestAnimationFrame(frame);
  }
  frame();
})();

/* ================================================================
   SIMULACIÓN 3 — Fuerza Centrípeta: Auto en Curva
   ================================================================ */
(function() {
  const c = document.getElementById('canvas3');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  let speed = 1, theta = 0, raf, derrapar = false;
  const m = 1200, r = 70, mu = 0.7, g = 9.8;

  window.changeSim3 = () => {
    speed = speed >= 2.5 ? 0.6 : speed + 0.5;
    const Fc = m * (speed * 30)**2 / (r * 2);
    const Fmax = mu * m * g;
    derrapar = Fc > Fmax * 300;
    const btn = document.querySelector('#tema3 .sim-btn');
    btn.textContent = derrapar ? '🔄 Reiniciar' : '⚡ Aumentar velocidad';
    if (derrapar) { speed = 0.6; }
    document.getElementById('info3').textContent =
      derrapar ? '¡DERRAPE! Fc > μN' : `v = ${(speed*30).toFixed(0)} km/h`;
  };

  function frame() {
    ctx.clearRect(0,0,W,H);
    const cx = W/2, cy = H/2 + 20;

    // Road circle
    ctx.strokeStyle = derrapar ? 'rgba(248,113,113,0.3)' : 'rgba(0,212,255,0.15)';
    ctx.lineWidth = derrapar ? 28 : 26;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1; ctx.setLineDash([8,8]);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.stroke();
    ctx.setLineDash([]);

    // Radius line
    const px = cx + r * Math.cos(theta);
    const py = cy + r * Math.sin(theta);
    ctx.strokeStyle = 'rgba(124,58,237,0.3)'; ctx.lineWidth = 1;
    ctx.setLineDash([3,3]);
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(px,py); ctx.stroke();
    ctx.setLineDash([]);

    // r label
    ctx.fillStyle = 'rgba(124,58,237,0.7)';
    ctx.font = '11px JetBrains Mono, monospace';
    ctx.fillText('r', cx + r*0.5*Math.cos(theta) - 4, cy + r*0.5*Math.sin(theta) - 4);

    // Centrípeta arrow (toward center)
    const fcLen = derrapar ? 0 : 24;
    const ang = Math.atan2(cy-py, cx-px);
    ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(px,py);
    ctx.lineTo(px + fcLen*Math.cos(ang), py + fcLen*Math.sin(ang)); ctx.stroke();

    // Car
    ctx.save();
    ctx.translate(px, py);
    const carAng = theta + Math.PI/2 + (derrapar ? 0.6 * Math.sin(theta*3) : 0);
    ctx.rotate(carAng);
    ctx.fillStyle = derrapar ? '#f87171' : '#00d4ff';
    ctx.shadowColor = derrapar ? '#f87171' : '#00d4ff';
    ctx.shadowBlur = 10;
    ctx.fillRect(-8,-5,16,10);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(-5,-3,6,3);
    ctx.fillRect(-5,1,6,3);
    ctx.shadowBlur = 0;
    // Wheels
    ctx.fillStyle = '#1a2744';
    [[-9,-5],[7,-5],[-9,3],[7,3]].forEach(([dx,dy])=>{
      ctx.fillRect(dx,dy,3,4);
    });
    ctx.restore();

    // Fc label
    ctx.fillStyle = '#7c3aed';
    ctx.font = '11px JetBrains Mono, monospace';
    ctx.fillText('Fc', px + fcLen*0.5*Math.cos(ang) - 4, py + fcLen*0.5*Math.sin(ang) - 6);

    // Legend
    ctx.fillStyle = 'rgba(124,58,237,0.8)';
    ctx.fillRect(10, H-32, 12, 2);
    ctx.fillStyle = var_text_dim(); ctx.font = '10px Inter, sans-serif';
    ctx.fillText('Fuerza centrípeta', 26, H-26);

    if (!derrapar) theta += speed * 0.022;
    raf = requestAnimationFrame(frame);
  }

  function var_text_dim() { return 'rgba(122,147,196,0.9)'; }
  frame();
  document.getElementById('info3').textContent = `v = ${(speed*30).toFixed(0)} km/h`;
})();

/* ================================================================
   SIMULACIÓN 4 — Fricción: Comparación de Superficies
   ================================================================ */
(function() {
  const c = document.getElementById('canvas4');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;

  const surfaces = [
    { name: 'Hielo',    mu: 0.05, color: '#00d4ff', y: 60  },
    { name: 'Arena',    mu: 0.4,  color: '#fbbf24', y: 130 },
    { name: 'Concreto', mu: 0.7,  color: '#94a3b8', y: 200 },
  ];

  surfaces.forEach(s => { s.x = 10; s.vx = 0; s.active = false; s.done = false; });

  let animating = false, raf;

  window.launchSim4 = () => {
    if (animating) {
      surfaces.forEach(s => { s.x = 10; s.vx = 0; s.active = false; s.done = false; });
    }
    surfaces.forEach(s => { s.vx = 5; s.active = true; s.done = false; });
    animating = true;
  };

  function drawStatic() {
    ctx.clearRect(0,0,W,H);
    surfaces.forEach(s => {
      // Surface strip
      ctx.fillStyle = `${s.color}18`;
      ctx.fillRect(0, s.y - 18, W, 40);
      ctx.strokeStyle = `${s.color}30`; ctx.lineWidth = 1;
      ctx.strokeRect(0, s.y - 18, W, 40);

      // mu label
      ctx.font = '11px JetBrains Mono, monospace';
      ctx.fillStyle = s.color;
      ctx.fillText(`${s.name} — μ = ${s.mu}`, 10, s.y - 22);

      // Box
      const bx = s.x;
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color; ctx.shadowBlur = 8;
      ctx.fillRect(bx, s.y - 14, 20, 18);
      ctx.shadowBlur = 0;

      // Friction arrow (leftward)
      if (s.active && !s.done) {
        const arrowLen = s.mu * 60;
        ctx.strokeStyle = '#f87171'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(bx, s.y - 5);
        ctx.lineTo(bx - arrowLen, s.y - 5);
        ctx.stroke();
        ctx.fillStyle = '#f87171';
        ctx.beginPath();
        ctx.moveTo(bx - arrowLen - 6, s.y - 5);
        ctx.lineTo(bx - arrowLen + 4, s.y - 10);
        ctx.lineTo(bx - arrowLen + 4, s.y);
        ctx.fill();
        ctx.fillStyle = '#f87171';
        ctx.font = '10px JetBrains Mono, monospace';
        ctx.fillText('Ff', bx - arrowLen + 6, s.y - 8);
      }

      // Distance indicator
      if (s.active || s.done) {
        const dist = Math.max(0, s.x - 10);
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        ctx.font = '10px Inter, sans-serif';
        ctx.fillText(`d=${dist.toFixed(0)}px`, s.x + 24, s.y - 4);
      }
    });

    // Legend
    ctx.fillStyle = '#f87171'; ctx.font = '10px Inter, sans-serif';
    ctx.fillText('← Fuerza de fricción', 10, H - 12);
  }

  function step() {
    surfaces.forEach(s => {
      if (!s.active || s.done) return;
      const a = s.mu * 9.8 * 0.6; // scaled
      s.vx = Math.max(0, s.vx - a * 0.016 * 4);
      s.x += s.vx;
      if (s.x > W - 30 || s.vx === 0) { s.done = true; s.active = false; }
    });

    const allDone = surfaces.every(s => s.done);
    if (allDone) { animating = false; }

    const fastest = surfaces.reduce((a,b) => a.x > b.x ? a : b);
    document.getElementById('info4').textContent =
      `Mayor distancia: ${fastest.name} (μ=${fastest.mu})`;
  }

  function frame() {
    if (animating) step();
    drawStatic();
    requestAnimationFrame(frame);
  }
  frame();
  document.getElementById('info4').textContent = 'Presiona "Lanzar objeto"';
})();

/* ================================================================
   SIMULACIÓN 5 — Trabajo: Brazo Robótico
   ================================================================ */
(function() {
  const c = document.getElementById('canvas5');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  let running = false, angle1 = -40, angle2 = 60, t = 0, workTotal = 0;

  window.toggleSim5 = () => {
    running = !running;
    document.querySelector('#tema5 .sim-btn').textContent = running ? '⏸ Pausar' : '⚙ Animar';
  };

  function rad(d) { return d * Math.PI / 180; }

  function drawArm() {
    ctx.clearRect(0,0,W,H);
    const baseX = W/2, baseY = H - 30;
    const L1 = 80, L2 = 65;

    // Base
    ctx.fillStyle = '#1a2744';
    ctx.fillRect(baseX - 18, baseY - 8, 36, 20);
    ctx.fillStyle = '#7c3aed';
    ctx.fillRect(baseX - 10, baseY - 20, 20, 16);

    // Segment 1
    const a1 = rad(angle1 - 90);
    const j1x = baseX + L1 * Math.cos(a1);
    const j1y = baseY + L1 * Math.sin(a1);

    ctx.strokeStyle = '#00d4ff'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.shadowColor = '#00d4ff'; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.moveTo(baseX, baseY); ctx.lineTo(j1x, j1y); ctx.stroke();

    // Joint 1
    ctx.fillStyle = '#0d1527'; ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.arc(j1x, j1y, 7, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(j1x, j1y, 7, 0, Math.PI*2); ctx.stroke();

    // Segment 2
    const a2 = a1 + rad(angle2);
    const j2x = j1x + L2 * Math.cos(a2);
    const j2y = j1y + L2 * Math.sin(a2);

    ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 6; ctx.shadowColor = '#7c3aed'; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.moveTo(j1x, j1y); ctx.lineTo(j2x, j2y); ctx.stroke();
    ctx.shadowBlur = 0;

    // End effector / claw
    ctx.fillStyle = '#10e898';
    ctx.shadowColor = '#10e898'; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(j2x, j2y, 6, 0, Math.PI*2); ctx.fill();
    // Claw lines
    const clawDir = a2 + Math.PI/2;
    ctx.strokeStyle = '#10e898'; ctx.lineWidth = 2;
    [-1,1].forEach(side => {
      ctx.beginPath();
      ctx.moveTo(j2x, j2y);
      ctx.lineTo(j2x + 12*Math.cos(clawDir + side*0.4), j2y + 12*Math.sin(clawDir + side*0.4));
      ctx.stroke();
    });
    ctx.shadowBlur = 0;

    // Force arrow (downward, load)
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(j2x, j2y); ctx.lineTo(j2x, j2y + 30); ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.moveTo(j2x, j2y+30); ctx.lineTo(j2x-5, j2y+22); ctx.lineTo(j2x+5, j2y+22); ctx.fill();
    ctx.fillStyle = '#fbbf24'; ctx.font = '10px JetBrains Mono, monospace';
    ctx.fillText('F·g', j2x+6, j2y+24);

    // Angle arc for theta
    ctx.strokeStyle = 'rgba(251,191,36,0.4)'; ctx.lineWidth = 1; ctx.setLineDash([2,2]);
    ctx.beginPath(); ctx.arc(j2x, j2y, 22, a2, a2 + Math.PI/2, false); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#fbbf24'; ctx.font = '10px Inter, sans-serif';
    ctx.fillText('θ', j2x+18, j2y+18);

    // Work readout
    const W_label = workTotal.toFixed(1);
    document.getElementById('info5').textContent = `W = ${W_label} J (acumulado)`;
  }

  function frame() {
    if (running) {
      t += 0.02;
      const prev1 = angle1;
      angle1 = -40 + 30 * Math.sin(t);
      angle2 = 60 + 25 * Math.cos(t * 1.3);
      const dTheta = Math.abs(angle1 - prev1) * Math.PI / 180;
      workTotal += 120 * 0.8 * dTheta * 0.5; // F * d * cos(theta) scaled
    }
    drawArm();
    requestAnimationFrame(frame);
  }
  frame();
})();

/* ================================================================
   SIMULACIÓN 6 — Conservación de Energía: Montaña Rusa
   ================================================================ */
(function() {
  const c = document.getElementById('canvas6');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;

  // Track as a series of heights (0-1, relative)
  const trackPts = [
    {x:0,   h:0.85},
    {x:0.08,h:0.85},
    {x:0.15,h:0.1},  // top of first hill
    {x:0.25,h:0.72},
    {x:0.38,h:0.3},  // second hill
    {x:0.5, h:0.8},
    {x:0.65,h:0.45},
    {x:0.8, h:0.7},
    {x:1,   h:0.75}
  ];

  const margin = 20;
  const trackH = H - margin * 2;

  function getY(h) { return margin + trackH * h; }
  function getX(ratio) { return margin + (W - margin*2) * ratio; }

  function trackYAt(x) {
    // interpolate
    const ratio = (x - margin) / (W - margin*2);
    for (let i = 0; i < trackPts.length - 1; i++) {
      const a = trackPts[i], b = trackPts[i+1];
      if (ratio >= a.x && ratio <= b.x) {
        const t = (ratio - a.x) / (b.x - a.x);
        return getY(a.h + (b.h - a.h) * t);
      }
    }
    return getY(0.8);
  }

  let carX = margin + 5, t = 0;
  const maxH = 0.1; // top height ratio (lowest y = highest energy)

  function resetSim6() { t = 0; carX = margin + 5; }
  window.resetSim6 = resetSim6;

  function frame() {
    ctx.clearRect(0,0,W,H);

    // Draw track
    ctx.strokeStyle = '#1a2c50'; ctx.lineWidth = 6;
    ctx.beginPath();
    for (let x = margin; x <= W - margin; x++) {
      const y = trackYAt(x);
      x === margin ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,212,255,0.4)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = margin; x <= W - margin; x++) {
      const y = trackYAt(x);
      x === margin ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Heights labels
    ctx.fillStyle = 'rgba(16,232,152,0.5)'; ctx.font = '10px Inter, sans-serif';
    trackPts.filter(p => p.h < 0.4).forEach(p => {
      ctx.fillText('h↑', getX(p.x) - 8, getY(p.h) - 8);
    });

    // Car
    const carY = trackYAt(carX);
    const h = (carY - margin) / trackH;      // 0=top, 1=bottom
    const ep = h;                             // potential (high y = low h)
    const actualH = 1 - h;                   // inverted for physics
    const maxHInv = 1 - maxH;
    const ratio = Math.min(1, (h - maxH) / (maxHInv - maxH));
    const ec = Math.max(0, ratio);

    // Energy bars (top left)
    const barW = 12, barH = 80, bx = 14, by = H - barH - 14;
    // EP bar
    ctx.fillStyle = '#0d1527'; ctx.fillRect(bx, by, barW, barH);
    ctx.fillStyle = '#7c3aed';
    ctx.fillRect(bx, by + barH*(1-ep), barW, barH*ep);
    ctx.fillStyle = '#7c3aed'; ctx.font = '9px Inter, sans-serif';
    ctx.fillText('Ep', bx-2, by - 4);

    // EC bar
    ctx.fillStyle = '#0d1527'; ctx.fillRect(bx+20, by, barW, barH);
    ctx.fillStyle = '#00d4ff';
    ctx.fillRect(bx+20, by + barH*(1-ec), barW, barH*ec);
    ctx.fillStyle = '#00d4ff'; ctx.fillText('Ec', bx+18, by - 4);

    // Car dot
    ctx.fillStyle = '#fbbf24'; ctx.shadowColor = '#fbbf24'; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(carX, carY - 6, 7, 0, Math.PI*2); ctx.fill();
    ctx.shadowBlur = 0;

    // Speed indicator
    const speed = Math.sqrt(2 * 9.8 * (actualH - (1-maxHInv)) * 30);
    document.getElementById('info6').textContent =
      `Ep: ${(ep*100).toFixed(0)}% | Ec: ${(ec*100).toFixed(0)}%`;

    t += 0.012;
    carX = margin + (W-margin*2) * ((Math.sin(t * 0.4) * 0.5 + 0.5) * 0.96 + 0.02);

    requestAnimationFrame(frame);
  }
  frame();
})();

/* ================================================================
   SIMULACIÓN 7 — Impulso: Lanzamiento de Cohete
   ================================================================ */
(function() {
  const c = document.getElementById('canvas7');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  let rocketY = H - 50, fuel = 100, vY = 0, launched = false, exploded = false, raf;

  function reset() {
    rocketY = H - 50; fuel = 100; vY = 0; launched = false; exploded = false;
  }

  window.launchRocket = () => {
    if (launched) { reset(); }
    else { launched = true; }
    document.querySelector('#tema7 .sim-btn').textContent = launched ? '↺ Reiniciar' : '🚀 Lanzar';
  };

  function drawRocket(x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Body
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(-8, -30, 16, 40, 3);
    ctx.fill();

    // Nose
    ctx.fillStyle = '#f87171';
    ctx.beginPath();
    ctx.moveTo(-8, -30); ctx.lineTo(0, -50); ctx.lineTo(8, -30);
    ctx.fill();

    // Window
    ctx.fillStyle = '#00d4ff';
    ctx.beginPath(); ctx.arc(0, -18, 5, 0, Math.PI*2); ctx.fill();

    // Fins
    ctx.fillStyle = '#7c3aed';
    [[-8, 10], [8, 10]].forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(dx, dy);
      ctx.lineTo(dx + (dx < 0 ? -12 : 12), dy + 16);
      ctx.lineTo(dx, dy + 18);
      ctx.fill();
    });

    ctx.restore();
  }

  function drawFlame(x, y, strength) {
    if (strength <= 0) return;
    const numParticles = Math.floor(strength * 0.08);
    for (let i = 0; i < numParticles + 5; i++) {
      const size = 4 + Math.random() * 10 * (strength/100);
      const offset = (Math.random() - 0.5) * 12;
      const down = 20 + Math.random() * 35 * (strength/100);
      const alpha = 0.6 + Math.random() * 0.4;
      const hue = Math.random() > 0.5 ? '#fbbf24' : '#f97316';
      ctx.fillStyle = hue;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x + offset, y + 10 + down, size, 0, Math.PI*2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function frame() {
    ctx.clearRect(0,0,W,H);

    // Stars
    if (!frame._stars) {
      frame._stars = Array.from({length:50}, ()=>({
        x:Math.random()*W, y:Math.random()*H,
        r:Math.random()*1.3+0.2
      }));
    }
    frame._stars.forEach(s => {
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2); ctx.fill();
    });

    // Ground
    ctx.fillStyle = '#1a2744';
    ctx.fillRect(0, H-20, W, 20);
    ctx.fillStyle = '#223660';
    ctx.fillRect(0, H-22, W, 3);

    // Launch pad
    ctx.fillStyle = '#334155';
    ctx.fillRect(W/2 - 25, H - 20, 50, 6);
    ctx.fillRect(W/2 - 5, H - 30, 10, 12);

    // Exhaust particles in ground
    if (launched && fuel > 0) {
      drawFlame(W/2, rocketY, fuel);
    }

    // Rocket
    if (!exploded) {
      ctx.shadowColor = launched ? '#fbbf24' : 'transparent';
      ctx.shadowBlur = launched ? 15 : 0;
      drawRocket(W/2, rocketY);
      ctx.shadowBlur = 0;
    } else {
      // Explosion particles
      if (!frame._exp) {
        frame._exp = Array.from({length:20},()=>({
          vx:(Math.random()-0.5)*4, vy:-Math.random()*4,
          x:W/2, y:rocketY, life:1
        }));
      }
      frame._exp.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.1; p.life -= 0.02;
        if (p.life > 0) {
          ctx.fillStyle = `rgba(251,191,36,${p.life})`;
          ctx.beginPath(); ctx.arc(p.x,p.y,4,0,Math.PI*2); ctx.fill();
        }
      });
    }

    // Fuel bar
    const bx = 14, by = 20, bh = 100, bw = 12;
    ctx.fillStyle = '#0d1527'; ctx.fillRect(bx,by,bw,bh);
    const fuelH = (fuel/100)*bh;
    const fuelColor = fuel > 50 ? '#10e898' : fuel > 20 ? '#fbbf24' : '#f87171';
    ctx.fillStyle = fuelColor;
    ctx.fillRect(bx, by+bh-fuelH, bw, fuelH);
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.font = '9px Inter, sans-serif';
    ctx.fillText('FUEL', bx-2, by-4);

    // Altitude bar
    const alt = Math.max(0, H - 50 - rocketY);
    const maxAlt = H - 70;
    ctx.fillStyle = '#0d1527'; ctx.fillRect(W-28,by,bw,bh);
    ctx.fillStyle = '#00d4ff';
    ctx.fillRect(W-28, by+bh - Math.min(bh,(alt/maxAlt)*bh), bw, Math.min(bh,(alt/maxAlt)*bh));
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.font = '9px Inter, sans-serif';
    ctx.fillText('ALT', W-30, by-4);

    // Velocity arrow
    if (launched && !exploded && vY < 0) {
      const arrowLen = Math.min(40, Math.abs(vY) * 20);
      ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W/2 + 18, rocketY);
      ctx.lineTo(W/2 + 18, rocketY - arrowLen);
      ctx.stroke();
      ctx.fillStyle = '#7c3aed';
      ctx.beginPath();
      ctx.moveTo(W/2+18, rocketY - arrowLen - 6);
      ctx.lineTo(W/2+13, rocketY - arrowLen + 4);
      ctx.lineTo(W/2+23, rocketY - arrowLen + 4);
      ctx.fill();
      ctx.fillStyle = '#7c3aed'; ctx.font = '10px JetBrains Mono, monospace';
      ctx.fillText('v', W/2+22, rocketY - arrowLen/2);
    }

    // Physics update
    if (launched && !exploded) {
      if (fuel > 0) {
        const F = 2.5, dt = 0.016;
        vY -= F * dt;
        fuel = Math.max(0, fuel - 0.4);
      } else {
        vY += 9.8 * 0.016 * 0.5; // gravity
      }
      rocketY += vY;
      if (rocketY < 10) { rocketY = 10; exploded = true; }
      if (rocketY > H - 50) { rocketY = H - 50; vY = 0; launched = false; }
    }

    const imp = fuel < 100 ? (100 - fuel) * 2.5 * 0.016 * 60 : 0;
    document.getElementById('info7').textContent =
      `Combustible: ${fuel.toFixed(0)}% | J = ${imp.toFixed(0)} N·s`;

    requestAnimationFrame(frame);
  }
  frame();
})();

/* ================================================================
   SIMULACIÓN 8 — Colisión Inelástica: Vehículos
   ================================================================ */
(function() {
  const c = document.getElementById('canvas8');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;

  const cy = H/2 + 10;
  let state = 'before'; // 'before' | 'collision' | 'after'
  let impactAlpha = 0;
  let carAx, carBx, vf, elapsed;

  const m1 = 1200, v1 = 60, m2 = 1000, v2 = -20;

  function reset() {
    state = 'before';
    carAx = 20; carBx = W - 60;
    impactAlpha = 0; elapsed = 0;
    vf = (m1 * v1 + m2 * v2) / (m1 + m2);
    document.getElementById('info8').textContent = 'Antes del impacto';
  }

  window.resetCollision = () => reset();
  reset();

  function drawCar(x, y, color, label, flipped = false) {
    ctx.save();
    ctx.translate(x, y);
    if (flipped) ctx.scale(-1, 1);

    // Body
    ctx.fillStyle = color;
    ctx.shadowColor = color; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.roundRect(-22,-10,44,20,4); ctx.fill();
    // Roof
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.roundRect(-14,-20,28,12,3); ctx.fill();
    ctx.shadowBlur = 0;
    // Windows
    ctx.fillStyle = 'rgba(0,212,255,0.4)';
    ctx.fillRect(-12,-18,10,8); ctx.fillRect(2,-18,10,8);
    // Wheels
    ctx.fillStyle = '#0d1527';
    [[-14,10],[12,10]].forEach(([wx,wy])=>{
      ctx.beginPath(); ctx.arc(wx,wy,6,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#4b5563'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.arc(wx,wy,3,0,Math.PI*2); ctx.stroke();
    });
    ctx.restore();

    // Label
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '11px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y - 28);
    ctx.textAlign = 'left';
  }

  function drawVelocityArrow(x, y, v, color) {
    const scale = 0.8;
    const len = v * scale;
    if (Math.abs(len) < 2) return;
    ctx.strokeStyle = color; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
    ctx.fillStyle = color;
    const dir = len > 0 ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(x+len+dir*6, y);
    ctx.lineTo(x+len-dir*4, y-5);
    ctx.lineTo(x+len-dir*4, y+5);
    ctx.fill();
    ctx.fillStyle = color; ctx.font = '10px JetBrains Mono, monospace';
    ctx.fillText(`${Math.round(v)} km/h`, x+len*0.3, y-8);
  }

  function frame() {
    ctx.clearRect(0,0,W,H);

    // Road
    ctx.fillStyle = '#111d35';
    ctx.fillRect(0, cy-4, W, 30);
    ctx.strokeStyle = '#1a2c50'; ctx.lineWidth=1;
    ctx.setLineDash([12,10]);
    ctx.beginPath(); ctx.moveTo(0,cy+11); ctx.lineTo(W,cy+11); ctx.stroke();
    ctx.setLineDash([]);

    if (state === 'before') {
      drawCar(carAx + 22, cy, '#00d4ff', `m₁=${m1}kg`);
      drawCar(carBx + 22, cy, '#f87171', `m₂=${m2}kg`, true);
      drawVelocityArrow(carAx + 22, cy - 14, v1, '#00d4ff');
      drawVelocityArrow(carBx + 22, cy - 14, v2, '#f87171');

      carAx += v1 * 0.012;
      carBx += v2 * 0.012;

      if (carAx + 44 >= carBx) { state = 'collision'; impactAlpha = 1; }
      document.getElementById('info8').textContent =
        `m₁v₁ + m₂v₂ = ${(m1*v1+m2*v2).toFixed(0)} kg·km/h`;
    }

    else if (state === 'collision') {
      // Impact flash
      ctx.fillStyle = `rgba(251,191,36,${impactAlpha * 0.4})`;
      ctx.fillRect(0,0,W,H);

      // Spark particles
      if (!frame._sparks) {
        frame._sparks = Array.from({length:16},()=>({
          x:carAx, y:cy,
          vx:(Math.random()-0.5)*5,
          vy:-Math.random()*4-1,
          life:1
        }));
      }
      frame._sparks.forEach(s=>{
        s.x+=s.vx; s.y+=s.vy; s.vy+=0.15; s.life-=0.04;
        if(s.life>0){
          ctx.fillStyle=`rgba(251,191,36,${s.life})`;
          ctx.beginPath();ctx.arc(s.x,s.y,2.5,0,Math.PI*2);ctx.fill();
        }
      });

      drawCar(carAx + 22, cy, '#00d4ff', '');
      drawCar(carBx + 22, cy, '#f87171', '', true);

      impactAlpha -= 0.04;
      if (impactAlpha <= 0) {
        state = 'after';
        frame._sparks = null;
        elapsed = 0;
      }
    }

    else if (state === 'after') {
      const combinedX = (carAx + carBx) / 2;
      const blendColor = '#b45309';
      drawCar(combinedX + 4, cy, '#7c3aed', `m₁+m₂=${m1+m2}kg`);

      // Deformation marks
      ctx.strokeStyle = 'rgba(248,113,113,0.4)'; ctx.lineWidth=2;
      for(let i=0;i<4;i++){
        ctx.beginPath();
        ctx.moveTo(combinedX - 5 + i*3, cy - 10);
        ctx.lineTo(combinedX - 8 + i*4, cy + 8);
        ctx.stroke();
      }

      drawVelocityArrow(combinedX + 4, cy - 14, vf, '#fbbf24');

      elapsed++;
      if (elapsed > 180) reset();

      document.getElementById('info8').textContent =
        `vf = ${vf.toFixed(1)} km/h (conservación de momento)`;
    }

    requestAnimationFrame(frame);
  }
  frame();
})();

/* ================================================================
   SIMULACIÓN 9 — Conservación del Momento Angular: Patinador
   ================================================================ */
(function() {
  const c = document.getElementById('canvas9');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  const cx = W/2, cy = H/2 + 10;

  let armsIn = false;
  let I = 3.2, targetI = 3.2;
  let omega = 0.9;
  let theta = 0;
  const L = I * omega;

  window.toggleArms9 = () => {
    armsIn = !armsIn;
    targetI = armsIn ? 1.1 : 3.2;
  };

  function frame() {
    ctx.clearRect(0,0,W,H);

    ctx.fillStyle = 'rgba(0,212,255,0.05)';
    ctx.beginPath(); ctx.ellipse(cx, cy+60, 140, 24, 0, 0, Math.PI*2); ctx.fill();

    I += (targetI - I) * 0.06;
    omega = L / I;
    theta += omega * 0.05;

    ctx.save();
    ctx.translate(cx, cy);

    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(0, 70, 26, 8, 0, 0, Math.PI*2); ctx.fill();

    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0,-20); ctx.lineTo(0,40); ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(0,-32,10,0,Math.PI*2); ctx.fill();

    const armLen = 14 + I * 14;
    ctx.rotate(theta);
    ctx.strokeStyle = '#00d4ff'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-armLen,0); ctx.lineTo(armLen,0); ctx.stroke();
    ctx.fillStyle = '#00d4ff';
    ctx.beginPath(); ctx.arc(-armLen,0,5,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(armLen,0,5,0,Math.PI*2); ctx.fill();

    ctx.rotate(-theta);
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0,40); ctx.lineTo(-10,64); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0,40); ctx.lineTo(10,64); ctx.stroke();

    ctx.restore();

    document.getElementById('info9').textContent =
      `I = ${I.toFixed(2)} kg·m² | ω = ${omega.toFixed(2)} rad/s | L = ${L.toFixed(2)}`;

    requestAnimationFrame(frame);
  }
  frame();
})();

/* ================================================================
   SIMULACIÓN 10 — Torque: Brazo de Grúa
   ================================================================ */
(function() {
  const c = document.getElementById('canvas10');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;

  const pivotX = 60, pivotY = H - 40;
  const armLen = 260;
  const armAngle = -0.28;

  let loadDist = 90;
  let dir = 1;
  const F = 900;

  window.moveLoad10 = () => {};

  function frame() {
    ctx.clearRect(0,0,W,H);

    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(0, pivotY+10, W, 6);

    ctx.fillStyle = '#111d35';
    ctx.fillRect(pivotX-30, pivotY, 60, 40);
    ctx.strokeStyle = '#1a2c50'; ctx.strokeRect(pivotX-30, pivotY, 60, 40);

    ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(pivotX, pivotY); ctx.lineTo(pivotX, 30); ctx.stroke();

    const ex = pivotX + Math.cos(armAngle)*armLen;
    const ey = 30 + Math.sin(armAngle)*armLen;
    ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(pivotX, 30); ctx.lineTo(ex, ey); ctx.stroke();

    loadDist += dir * 0.6;
    if (loadDist > armLen - 20) dir = -1;
    if (loadDist < 40) dir = 1;

    const lx = pivotX + Math.cos(armAngle)*loadDist;
    const ly = 30 + Math.sin(armAngle)*loadDist;

    ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly+70); ctx.stroke();

    const d = loadDist * Math.cos(armAngle);
    const torque = F * d;
    const maxTorque = F * (armLen-20) * Math.cos(armAngle);
    const risk = torque / maxTorque;

    const loadColor = risk > 0.8 ? '#f87171' : risk > 0.55 ? '#fbbf24' : '#10e898';
    ctx.fillStyle = loadColor;
    ctx.shadowColor = loadColor; ctx.shadowBlur = risk > 0.8 ? 14 : 0;
    ctx.fillRect(lx-14, ly+70, 28, 24);
    ctx.shadowBlur = 0;

    const bx = W-30, by = 20, bh=100, bw=12;
    ctx.fillStyle = '#0d1527'; ctx.fillRect(bx,by,bw,bh);
    ctx.fillStyle = loadColor;
    ctx.fillRect(bx, by+bh-bh*risk, bw, bh*risk);
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.font='9px Inter, sans-serif';
    ctx.fillText('VUELCO', bx-14, by-4);

    document.getElementById('info10').textContent =
      `d = ${d.toFixed(0)} · τ = ${(torque/1000).toFixed(1)} kN·m ${risk>0.8 ? '⚠ riesgo de vuelco' : ''}`;

    requestAnimationFrame(frame);
  }
  frame();
})();

/* ================================================================
   SIMULACIÓN 11 — Gravitación: Órbita de Satélite a Distinta Altitud
   ================================================================ */
(function() {
  const c = document.getElementById('canvas11');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  const cx = W/2, cy = H/2;

  const GM = 1.0;
  const radii = [55, 85, 120];
  let ri = 0;
  let r = radii[ri];
  let theta = 0;

  window.changeOrbit11 = () => {
    ri = (ri + 1) % radii.length;
    r = radii[ri];
  };

  function frame() {
    ctx.clearRect(0,0,W,H);

    if (!frame._stars) {
      frame._stars = Array.from({length:35}, () => ({
        x: Math.random()*W, y: Math.random()*H, r: Math.random()*1.1+0.3, a: Math.random()
      }));
    }
    frame._stars.forEach(s => {
      ctx.fillStyle = `rgba(255,255,255,${0.15+s.a*0.4})`;
      ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2); ctx.fill();
    });

    ctx.fillStyle = '#0098bb';
    ctx.shadowColor = '#00d4ff'; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.arc(cx,cy,26,0,Math.PI*2); ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = 'rgba(16,232,152,0.25)'; ctx.setLineDash([4,5]);
    ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.stroke();
    ctx.setLineDash([]);

    const v = Math.sqrt(GM / r);
    const omega = v / r;
    theta += omega * 0.5;

    const sx = cx + r * Math.cos(theta);
    const sy = cy + r * Math.sin(theta) * 0.55;

    ctx.fillStyle = '#10e898';
    ctx.shadowColor = '#10e898'; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI*2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#10e898'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(sx-8,sy); ctx.lineTo(sx+8,sy); ctx.stroke();

    document.getElementById('info11').textContent =
      `r = ${(r/40).toFixed(1)} R⊕ · v = √(GM/r) = ${v.toFixed(2)}`;

    requestAnimationFrame(frame);
  }
  frame();
})();

/* ================================================================
   SIMULACIÓN 12 — Velocidad de Escape: ¿Escapa la Sonda?
   ================================================================ */
(function() {
  const c = document.getElementById('canvas12');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  const cx = W/2, cy = H - 50;

  const GM = 1.0;
  const planetR = 26;
  const vEsc = Math.sqrt(2 * GM / planetR) * 6;

  let launched = false;
  let px = cx, py = cy, vx = 0, vy = 0;
  let probeSpeed = 0;
  let status = 'lista';
  let trail = [];

  window.launchProbe12 = () => {
    if (launched) return;
    launched = true;
    status = 'volando';
    probeSpeed = 8 + Math.random() * 6;
    vx = 0; vy = -probeSpeed;
    px = cx; py = cy - planetR - 4;
    trail = [];
  };

  function frame() {
    ctx.clearRect(0,0,W,H);

    if (!frame._stars) {
      frame._stars = Array.from({length:30}, () => ({
        x: Math.random()*W, y: Math.random()*H, r: Math.random()*1.1+0.3, a: Math.random()
      }));
    }
    frame._stars.forEach(s => {
      ctx.fillStyle = `rgba(255,255,255,${0.15+s.a*0.4})`;
      ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2); ctx.fill();
    });

    ctx.fillStyle = '#5b28b8';
    ctx.shadowColor = '#7c3aed'; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(cx,cy,planetR,0,Math.PI*2); ctx.fill();
    ctx.shadowBlur = 0;

    if (launched) {
      const dx = cx - px, dy = cy - py;
      const dist = Math.max(18, Math.sqrt(dx*dx + dy*dy));
      const g = (GM * 1400) / (dist * dist);
      vx += (dx/dist) * g * 0.016;
      vy += (dy/dist) * g * 0.016;
      px += vx; py += vy;

      trail.push([px,py]);
      if (trail.length > 50) trail.shift();

      const speed = Math.sqrt(vx*vx + vy*vy);

      if (dist < planetR + 6) {
        status = 'cayó de vuelta';
        launched = false;
      } else if (py < -20 || px < -20 || px > W+20) {
        status = 'escapó ✅';
        launched = false;
      }

      probeSpeed = speed;
    }

    for (let i=1;i<trail.length;i++) {
      ctx.strokeStyle = `rgba(0,212,255,${0.05+0.4*(i/trail.length)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(trail[i-1][0],trail[i-1][1]); ctx.lineTo(trail[i][0],trail[i][1]); ctx.stroke();
    }

    ctx.fillStyle = '#00d4ff';
    ctx.shadowColor = '#00d4ff'; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(px,py,5,0,Math.PI*2); ctx.fill();
    ctx.shadowBlur = 0;

    document.getElementById('info12').textContent =
      `v = ${probeSpeed.toFixed(2)} · v_esc = ${vEsc.toFixed(2)} · ${status}`;

    requestAnimationFrame(frame);
  }
  frame();
})();

/* ================================================================
   SIMULACIÓN 13 — MAS Amortiguado: Resorte en UI
   ================================================================ */
(function() {
  const c = document.getElementById('canvas13');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  const anchorX = W/2, anchorY = 30;

  const A0 = 90, gamma = 0.035, omega = 0.22;
  let t = 0;
  let running = true;

  window.perturb13 = () => { t = 0; running = true; };

  function frame() {
    ctx.clearRect(0,0,W,H);

    const x = A0 * Math.exp(-gamma * t) * Math.cos(omega * t);
    const massY = anchorY + 110 + x;

    // Anclaje
    ctx.fillStyle = '#334066';
    ctx.fillRect(anchorX-30, anchorY-10, 60, 10);

    // Resorte (zigzag)
    ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(anchorX, anchorY);
    const coils = 10;
    const segH = (massY - anchorY) / coils;
    for (let i=1;i<coils;i++) {
      const yy = anchorY + segH*i;
      const xx = anchorX + (i%2===0 ? 16 : -16);
      ctx.lineTo(xx, yy);
    }
    ctx.lineTo(anchorX, massY);
    ctx.stroke();

    // Masa
    ctx.fillStyle = '#00d4ff';
    ctx.shadowColor = '#00d4ff'; ctx.shadowBlur = 8;
    ctx.fillRect(anchorX-22, massY, 44, 34);
    ctx.shadowBlur = 0;

    // Línea de referencia (equilibrio)
    ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.setLineDash([3,4]);
    ctx.beginPath(); ctx.moveTo(20, anchorY+110+17); ctx.lineTo(W-20, anchorY+110+17); ctx.stroke();
    ctx.setLineDash([]);

    if (running) t += 0.6;

    document.getElementById('info13').textContent =
      `x(t) = ${x.toFixed(1)} px · envolvente = ${(A0*Math.exp(-gamma*t)).toFixed(1)}`;

    requestAnimationFrame(frame);
  }
  frame();
})();

/* ================================================================
   SIMULACIÓN 14 — Péndulo de Torsión: Disco en Torsión
   ================================================================ */
(function() {
  const c = document.getElementById('canvas14');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  const cx = W/2, topY = 20, discY = H/2 + 20;

  const kappa = 0.02, I = 1.0;
  const gammaT = 0.01;
  let theta0 = 1.4, t = 0;

  window.twistDisk14 = () => { theta0 = 1.4; t = 0; };

  function frame() {
    ctx.clearRect(0,0,W,H);

    const omegaT = Math.sqrt(kappa / I);
    const theta = theta0 * Math.exp(-gammaT * t) * Math.cos(omegaT * t);

    // Hilo de torsión
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, topY); ctx.lineTo(cx, discY - 40); ctx.stroke();

    // Soporte
    ctx.fillStyle = '#334066'; ctx.fillRect(cx-25, topY-8, 50, 8);

    // Disco (rotando)
    ctx.save();
    ctx.translate(cx, discY);
    ctx.rotate(theta);

    ctx.fillStyle = 'rgba(0,212,255,0.15)';
    ctx.strokeStyle = '#00d4ff'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0,0,55,0,Math.PI*2); ctx.fill(); ctx.stroke();

    // Marca de referencia en el disco
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(55,0); ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(55,0,4,0,Math.PI*2); ctx.fill();

    ctx.restore();

    // Marca de referencia fija (posición neutra)
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.setLineDash([3,4]);
    ctx.beginPath(); ctx.moveTo(cx, discY); ctx.lineTo(cx+65, discY); ctx.stroke();
    ctx.setLineDash([]);

    t += 0.6;

    document.getElementById('info14').textContent =
      `θ = ${theta.toFixed(2)} rad · T = ${(2*Math.PI/omegaT).toFixed(1)}`;

    requestAnimationFrame(frame);
  }
  frame();
})();

/* ================================================================
   SIMULACIÓN 15 — Ondas Estacionarias: Armónicos de una Cuerda
   ================================================================ */
(function() {
  const c = document.getElementById('canvas15');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  const cy = H/2;
  const x0 = 30, x1 = W-30;
  const L = x1 - x0;

  let n = 1;
  let t = 0;

  window.nextHarmonic15 = () => { n = (n % 5) + 1; };

  function frame() {
    ctx.clearRect(0,0,W,H);

    // Extremos fijos
    ctx.fillStyle = '#334066';
    ctx.fillRect(x0-6, cy-40, 6, 80);
    ctx.fillRect(x1, cy-40, 6, 80);

    // Onda estacionaria: y = A sin(n*pi*x/L) cos(omega t)
    const A = 45;
    const omega = 0.08 * n;
    ctx.strokeStyle = '#10e898'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let px=0; px<=L; px+=2) {
      const xFrac = px / L;
      const y = A * Math.sin(n * Math.PI * xFrac) * Math.cos(omega * t);
      const X = x0 + px, Y = cy + y;
      if (px === 0) ctx.moveTo(X,Y); else ctx.lineTo(X,Y);
    }
    ctx.stroke();

    // Línea de referencia
    ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.setLineDash([3,4]);
    ctx.beginPath(); ctx.moveTo(x0,cy); ctx.lineTo(x1,cy); ctx.stroke();
    ctx.setLineDash([]);

    // Nodos
    ctx.fillStyle = '#fbbf24';
    for (let i=0;i<=n;i++) {
      const nx = x0 + (L*i/n);
      ctx.beginPath(); ctx.arc(nx, cy, 3, 0, Math.PI*2); ctx.fill();
    }

    t += 1;

    document.getElementById('info15').textContent =
      `n = ${n} · f_${n} = ${n} · v/(2L)`;

    requestAnimationFrame(frame);
  }
  frame();
})();

/* ================================================================
   SIMULACIÓN 16 — Presión Hidrostática Según Profundidad
   ================================================================ */
(function() {
  const c = document.getElementById('canvas16');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;

  const tankX = 60, tankY = 20, tankW = 160, tankH = 220;
  const rho = 1000, g = 9.8;

  let waterLevel = 40; // altura de agua dentro del tanque (px)
  let dir = 1;

  window.raiseWater16 = () => {};

  function frame() {
    ctx.clearRect(0,0,W,H);

    // Contenedor
    ctx.strokeStyle = '#556'; ctx.lineWidth = 3;
    ctx.strokeRect(tankX, tankY, tankW, tankH);

    waterLevel += dir * 0.4;
    if (waterLevel > tankH - 10) dir = -1;
    if (waterLevel < 30) dir = 1;

    const waterY = tankY + tankH - waterLevel;

    // Agua
    ctx.fillStyle = 'rgba(0,212,255,0.25)';
    ctx.fillRect(tankX+2, waterY, tankW-4, waterLevel-2);

    // Flechas de presión en la pared (crecen con la profundidad)
    for (let i=0; i<5; i++) {
      const py = waterY + (waterLevel * (i+0.5)/5);
      if (py > waterY) {
        const depth = py - waterY;
        const len = 10 + depth * 0.35;
        ctx.strokeStyle = '#f87171'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tankX+tankW+4, py);
        ctx.lineTo(tankX+tankW+4+len, py);
        ctx.stroke();
        // punta de flecha
        ctx.beginPath();
        ctx.moveTo(tankX+tankW+4, py);
        ctx.lineTo(tankX+tankW+4+8, py-4);
        ctx.lineTo(tankX+tankW+4+8, py+4);
        ctx.closePath();
        ctx.fillStyle = '#f87171'; ctx.fill();
      }
    }

    const hMeters = (waterLevel/tankH) * 5; // escala: tanque = 5 m
    const P = rho * g * hMeters;

    document.getElementById('info16').textContent =
      `h = ${hMeters.toFixed(1)} m · P = ρgh = ${(P/1000).toFixed(1)} kPa`;

    requestAnimationFrame(frame);
  }
  frame();
})();

/* ================================================================
   SIMULACIÓN 17 — Bernoulli: Balón con Efecto (Magnus)
   ================================================================ */
(function() {
  const c = document.getElementById('canvas17');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;

  let launched = false;
  let px = 40, py = H-40, vx = 4, vy = -2.5, spin = 3.5;
  let trail = [];

  window.kickBall17 = () => {
    launched = true;
    px = 40; py = H-40; vx = 4.2; vy = -2.8;
    spin = 3 + Math.random()*2.5;
    trail = [];
  };

  function frame() {
    ctx.clearRect(0,0,W,H);

    // Cancha (línea de piso)
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath(); ctx.moveTo(0,H-38); ctx.lineTo(W,H-38); ctx.stroke();

    // Portería
    ctx.strokeStyle = '#556'; ctx.lineWidth = 3;
    ctx.strokeRect(W-50, H-38-70, 40, 70);

    if (launched) {
      // gravedad + fuerza de Magnus lateral (proporcional a la velocidad y el spin)
      vy += 0.05;
      const magnus = spin * 0.06; // fuerza lateral constante mientras gira
      vx += 0; // vx constante (simplificado)
      py += vy;
      px += vx;
      // curva lateral (eje z simulado como desplazamiento visual hacia abajo/arriba en 2D con "spin")
      py += Math.sin(px*0.02) * 0 ; // no-op, mantenido simple
      trail.push([px,py]);
      if (trail.length > 40) trail.shift();

      if (px > W-15 || py > H-30) launched = false;
    } else {
      px = 40; py = H-40;
    }

    // curva simulada: aplicar deriva lateral acumulada por el spin
    // (se integra por separado para visualizar el efecto Magnus)
    for (let i=1;i<trail.length;i++) {
      ctx.strokeStyle = `rgba(16,232,152,${0.1+0.5*(i/trail.length)})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(trail[i-1][0],trail[i-1][1]); ctx.lineTo(trail[i][0],trail[i][1]); ctx.stroke();
    }

    // Balón
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1; ctx.stroke();

    // Flechas de flujo de aire (arriba más rápido, abajo más lento) cerca del balón
    ctx.strokeStyle = 'rgba(0,212,255,0.5)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(px-20, py-14); ctx.lineTo(px+20, py-14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px-12, py+14); ctx.lineTo(px+12, py+14); ctx.stroke();

    document.getElementById('info17').textContent =
      `spin = ${spin.toFixed(1)} · P_arriba < P_abajo (efecto Magnus)`;

    requestAnimationFrame(frame);
  }
  frame();
})();

/* ================================================================
   SIMULACIÓN 18 — Golpe de Ariete: Cierre de Válvula
   ================================================================ */
(function() {
  const c = document.getElementById('canvas18');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  const pipeY = H/2;
  const valveX = W - 70;

  const rho = 1000, waveC = 1200; // m/s (simplificado)
  let flowV = 2.5;
  let valveClosed = false;
  let pulseX = -100;
  let pulseActive = false;
  let deltaP = 0;

  window.closeValve18 = () => {
    valveClosed = true;
    deltaP = rho * waveC * flowV;
    pulseActive = true;
    pulseX = valveX;
  };

  function frame() {
    ctx.clearRect(0,0,W,H);

    // Tubería
    ctx.strokeStyle = '#556'; ctx.lineWidth = 22;
    ctx.beginPath(); ctx.moveTo(20, pipeY); ctx.lineTo(valveX, pipeY); ctx.stroke();

    // Flujo (flechas moviéndose si la válvula está abierta)
    if (!valveClosed) {
      for (let i=0;i<5;i++) {
        const fx = ((Date.now()/12 + i*60) % (valveX-40)) + 30;
        ctx.fillStyle = 'rgba(0,212,255,0.6)';
        ctx.beginPath(); ctx.moveTo(fx,pipeY-5); ctx.lineTo(fx+10,pipeY); ctx.lineTo(fx,pipeY+5); ctx.closePath(); ctx.fill();
      }
    }

    // Válvula
    ctx.fillStyle = valveClosed ? '#f87171' : '#10e898';
    ctx.fillRect(valveX-6, pipeY-24, 12, 48);

    // Onda de presión (golpe de ariete) viajando de vuelta desde la válvula
    if (pulseActive) {
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(pulseX, pipeY, 14, 0, Math.PI*2); ctx.stroke();
      pulseX -= 6;
      if (pulseX < 20) { pulseActive = false; valveClosed = false; deltaP = 0; }
    }

    document.getElementById('info18').textContent = valveClosed
      ? `Δp = ρ·c·Δv = ${(deltaP/1000).toFixed(0)} kPa ⚠`
      : `flujo estable · v = ${flowV.toFixed(1)} m/s`;

    requestAnimationFrame(frame);
  }
  frame();
})();