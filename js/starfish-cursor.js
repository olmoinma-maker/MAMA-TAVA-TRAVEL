/* ============================================================
   Starfish Cursor — JavaScript
   Ponelo antes del cierre de </body>:
   <script src="starfish-cursor.js"></script>

   No depende de ninguna librería externa.
   Se inicializa solo al cargar la página.
   ============================================================ */

(function () {

  /* ── Detección de dispositivo táctil — no inicializar en móvil ── */
  const isTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  if (isTouch) return;

  /* ── Crear e inyectar el canvas ── */
  const cv  = document.createElement('canvas');
  cv.id     = 'starfish-cursor-canvas';
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');

  /* ── Estado ── */
  let W, H;
  let mx = -999, my = -999;
  let lastMx = -999, lastMy = -999;
  let angle = 0, targetAngle = 0;
  let trail  = [];
  let sparks = [];

  const TRAIL_LIFETIME = 900;   /* ms que dura cada punto del rastro   */
  const TRAIL_MAX      = 55;    /* puntos máximos en el rastro          */
  const SPARK_SPEED_TH = 3;     /* velocidad mínima para generar chispa */

  /* ────────────────────────────────────────────────────────────
     AJUSTES — modificá estos valores para personalizar el efecto
     ──────────────────────────────────────────────────────────── */
  const CONFIG = {
    starSize:      18,     /* radio exterior de la estrella (px)       */
    starInner:     8,      /* radio interior entre brazos (px)          */
    trailDots:     true,   /* mostrar rastro de puntitos                */
    sparksEnabled: true,   /* mostrar partículas al mover rápido        */
    pulseSpeed:    0.004,  /* velocidad del pulso de respiración        */
    pulseAmount:   0.06,   /* intensidad del pulso (0 = sin pulso)      */
    rotateSmooth:  0.12,   /* suavidad de rotación (0.01 lento — 1 instantáneo) */
    color: {
      primary:   [0,   230, 200],   /* turquesa principal [R, G, B]     */
      bright:    [80,  255, 220],   /* punta brillante                  */
      highlight: [180, 255, 240],   /* centro y borde                   */
      glow:      [0,   180, 160],   /* halo exterior                    */
    }
  };
  /* ── fin ajustes ── */

  /* ── Helpers de color ── */
  function rgba(arr, a) {
    return `rgba(${arr[0]},${arr[1]},${arr[2]},${a})`;
  }

  /* ── Resize ── */
  function resize() {
    W = cv.width  = window.innerWidth;
    H = cv.height = window.innerHeight;
  }

  /* ── Eventos de mouse ── */
  document.addEventListener('mousemove', e => {
    lastMx = mx; lastMy = my;
    mx = e.clientX;
    my = e.clientY;

    const dx    = mx - lastMx;
    const dy    = my - lastMy;
    const speed = Math.sqrt(dx * dx + dy * dy);

    if (lastMx > 0) {
      targetAngle = Math.atan2(dy, dx) + Math.PI / 2;
    }

    trail.push({ x: mx, y: my, t: performance.now() });
    if (trail.length > TRAIL_MAX) trail.shift();

    if (CONFIG.sparksEnabled && speed > SPARK_SPEED_TH) {
      const count = Math.min(3, Math.floor(speed / 5));
      for (let i = 0; i < count; i++) {
        sparks.push({
          x:       mx + (Math.random() - .5) * 8,
          y:       my + (Math.random() - .5) * 8,
          vx:      (Math.random() - .5) * 1.2,
          vy:      (Math.random() - .5) * 1.2 - .4,
          life:    1,
          maxLife: .5 + Math.random() * .7,
          size:    .8 + Math.random() * 2.5
        });
      }
    }
  });

  document.addEventListener('mouseleave', () => {
    mx = -999; my = -999;
    trail  = [];
    sparks = [];
  });

  /* ── Dibujar la estrella de mar ── */
  function drawStarfish(x, y, outerR, innerR, rot, alpha) {
    const ARMS = 5;
    const c    = CONFIG.color;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    /* Resplandor exterior bioluminiscente */
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, outerR * 2.4);
    glow.addColorStop(0,   rgba(c.primary, alpha * .18));
    glow.addColorStop(.5,  rgba(c.primary, alpha * .07));
    glow.addColorStop(1,   rgba(c.glow,    0));
    ctx.beginPath();
    ctx.arc(0, 0, outerR * 2.4, 0, Math.PI * 2);
    ctx.fillStyle = glow;
    ctx.fill();

    /* Forma de la estrella (5 brazos) */
    ctx.beginPath();
    for (let i = 0; i < ARMS * 2; i++) {
      const r   = i % 2 === 0 ? outerR : innerR;
      const ang = (i / (ARMS * 2)) * Math.PI * 2 - Math.PI / 2;
      const px  = Math.cos(ang) * r;
      const py  = Math.sin(ang) * r;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();

    /* Relleno degradado turquesa */
    const fill = ctx.createRadialGradient(0, -outerR * .3, 0, 0, 0, outerR);
    fill.addColorStop(0,   rgba(c.bright,  alpha));
    fill.addColorStop(.5,  rgba(c.primary, alpha * .85));
    fill.addColorStop(1,   rgba(c.glow,    alpha * .6));
    ctx.fillStyle = fill;
    ctx.fill();

    /* Borde brillante */
    ctx.strokeStyle = rgba(c.highlight, alpha * .8);
    ctx.lineWidth   = .8;
    ctx.stroke();

    /* Líneas de los brazos (textura) */
    for (let i = 0; i < ARMS; i++) {
      const ang = (i / ARMS) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang) * outerR * .88, Math.sin(ang) * outerR * .88);
      ctx.strokeStyle = rgba(c.highlight, alpha * .35);
      ctx.lineWidth   = .6;
      ctx.stroke();
    }

    /* Centro brillante */
    const center = ctx.createRadialGradient(0, 0, 0, 0, 0, innerR * .85);
    center.addColorStop(0, rgba(c.highlight, alpha));
    center.addColorStop(1, rgba(c.primary,   0));
    ctx.beginPath();
    ctx.arc(0, 0, innerR * .85, 0, Math.PI * 2);
    ctx.fillStyle = center;
    ctx.fill();

    ctx.restore();
  }

  /* ── Loop principal ── */
  function frame(now) {
    ctx.clearRect(0, 0, W, H);

    /* Suavizar rotación */
    angle += (targetAngle - angle) * CONFIG.rotateSmooth;

    /* ── Rastro de puntitos bioluminiscentes ── */
    if (CONFIG.trailDots) {
      trail = trail.filter(p => now - p.t < TRAIL_LIFETIME);

      for (let i = 0; i < trail.length; i++) {
        const age   = (now - trail[i].t) / TRAIL_LIFETIME;
        const alpha = (1 - age) * 0.6;
        const size  = (1 - age) * 3.5 + .5;
        const c     = CONFIG.color;

        /* Halo del punto */
        const g = ctx.createRadialGradient(
          trail[i].x, trail[i].y, 0,
          trail[i].x, trail[i].y, size * 4
        );
        g.addColorStop(0,  rgba(c.primary,   alpha * .9));
        g.addColorStop(.5, rgba(c.primary,   alpha * .4));
        g.addColorStop(1,  rgba(c.glow,      0));
        ctx.beginPath();
        ctx.arc(trail[i].x, trail[i].y, size * 4, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();

        /* Núcleo sólido */
        ctx.beginPath();
        ctx.arc(trail[i].x, trail[i].y, size * .55, 0, Math.PI * 2);
        ctx.fillStyle = rgba(CONFIG.color.highlight, alpha);
        ctx.fill();
      }
    }

    /* ── Partículas de velocidad ── */
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= 0.022;
      s.x    += s.vx;
      s.y    += s.vy;
      s.vy   -= .015;

      if (s.life <= 0) { sparks.splice(i, 1); continue; }

      const a  = s.life;
      const sg = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size * 3);
      sg.addColorStop(0, rgba(CONFIG.color.bright,  a * .8));
      sg.addColorStop(1, rgba(CONFIG.color.primary, 0));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * 3, 0, Math.PI * 2);
      ctx.fillStyle = sg;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * .4, 0, Math.PI * 2);
      ctx.fillStyle = rgba(CONFIG.color.highlight, a);
      ctx.fill();
    }

    /* ── Cursor estrella de mar ── */
    if (mx > 0) {
      const pulse = 1 + Math.sin(now * CONFIG.pulseSpeed) * CONFIG.pulseAmount;
      drawStarfish(
        mx, my,
        CONFIG.starSize  * pulse,
        CONFIG.starInner * pulse,
        angle,
        1
      );
    }

    requestAnimationFrame(frame);
  }

  /* ── Init ── */
  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(frame);

})();
