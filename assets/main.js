(() => {
  const TAU = Math.PI * 2;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const $ = (s, el = document) => el.querySelector(s);

  /* ---------- Menu data ---------- */
  const MENU = [
    { id: 'margherita', name: 'Margherita Clássica', desc: 'San Marzano, fior di latte, manjericão fresco e azeite extravirgem.', price: 49.9, badge: 'bestseller', top: true, seed: 11, toppings: { basil: 7, tomato: 0 } },
    { id: 'pepperoni', name: 'Pepperoni Brasa', desc: 'Pepperoni curado que encurva no forno, muçarela e mel picante.', price: 54.9, top: true, seed: 23, toppings: { pepperoni: 14 } },
    { id: 'frango', name: 'Frango Defumado', desc: 'Frango desfiado na lenha, requeijão cremoso, milho e orégano.', price: 52.9, badge: 'new', top: true, seed: 37, toppings: { chicken: 16, oregano: 1 } },
    { id: 'mediterranea', name: 'Mediterrânea', desc: 'Azeitona preta, tomate-cereja, cebola roxa e pimentão verde.', price: 51.9, top: true, seed: 41, toppings: { olive: 10, tomato: 5, onion: 6, greenpepper: 5 } },
    { id: 'quatroqueijos', name: 'Quatro Queijos', desc: 'Muçarela, gorgonzola, parmesão 12 meses e provolone defumado.', price: 56.9, seed: 53, extraCheese: true, toppings: { oregano: 1 } },
    { id: 'funghi', name: 'Funghi & Trufa', desc: 'Cogumelos paris e shiitake salteados, azeite trufado e tomilho.', price: 58.9, seed: 61, toppings: { mushroom: 13, oregano: 1 } },
    { id: 'portuguesa', name: 'Portuguesa da Casa', desc: 'Presunto cozido, ovo, cebola, azeitona e ervilha fresca.', price: 53.9, seed: 71, toppings: { ham: 10, olive: 6, onion: 5 } },
    { id: 'marinara', name: 'Marinara', desc: 'Molho de tomate, alho laminado, orégano siciliano. Sem queijo.', price: 39.9, seed: 83, noCheese: true, unavailable: true, toppings: { oregano: 1, basil: 3 } },
  ];
  const byId = Object.fromEntries(MENU.map(p => [p.id, p]));

  /* ---------- Pizza renderer ---------- */
  function rng(seed) {
    return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function blobPath(ctx, x, y, r, rand, jag = .25, n = 10) {
    const pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU; const rr = r * (1 - jag / 2 + rand() * jag); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    ctx.beginPath(); const s = mid(pts[n - 1], pts[0]); ctx.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); ctx.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
    ctx.closePath();
  }
  function radial(ctx, x, y, r0, r1, stops, ox = 0, oy = 0) {
    const g = ctx.createRadialGradient(x + ox, y + oy, r0, x, y, r1);
    stops.forEach(([o, c]) => g.addColorStop(o, c)); return g;
  }

  const TOPPING = {
    pepperoni(ctx, x, y, r, rand) {
      blobPath(ctx, x, y, r, rand, .1, 14);
      ctx.fillStyle = radial(ctx, x, y, r * .1, r, [[0, '#cf4a2c'], [.6, '#a52a16'], [1, '#6a140a']], -r * .2, -r * .2); ctx.fill();
      ctx.lineWidth = r * .14; ctx.strokeStyle = 'rgba(55,8,3,.55)'; ctx.stroke();
      for (let i = 0; i < 7; i++) { const a = rand() * TAU, d = rand() * r * .6; ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (.05 + rand() * .06), 0, TAU); ctx.fillStyle = 'rgba(255,190,130,.28)'; ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(x - r * .3, y - r * .35, r * .35, r * .14, -.6, 0, TAU); ctx.fillStyle = 'rgba(255,240,220,.2)'; ctx.fill();
    },
    olive(ctx, x, y, r) {
      r *= .55; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = '#1f1a16'; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, r * .42, 0, TAU); ctx.fillStyle = '#5a3a1e'; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, r * .8, -2.4, -1.2); ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = r * .15; ctx.stroke();
    },
    basil(ctx, x, y, r, rand) {
      const a = rand() * TAU; ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(0, -r * .62, r, 0); ctx.quadraticCurveTo(0, r * .62, -r, 0);
      ctx.fillStyle = radial(ctx, 0, 0, 0, r, [[0, '#5fa53d'], [.7, '#3b7424'], [1, '#22461a']]); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-r * .85, 0); ctx.lineTo(r * .85, 0); ctx.strokeStyle = 'rgba(20,45,10,.55)'; ctx.lineWidth = r * .06; ctx.stroke();
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * r * .3, 0); ctx.lineTo(i * r * .3 + r * .15, -r * .3); ctx.moveTo(i * r * .3, 0); ctx.lineTo(i * r * .3 + r * .15, r * .3); ctx.lineWidth = r * .03; ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(-r * .2, -r * .18, r * .4, r * .08, 0, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fill();
      ctx.restore();
    },
    tomato(ctx, x, y, r, rand) {
      r *= .8; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = radial(ctx, x, y, 0, r, [[0, '#f0623a'], [.8, '#d23a20'], [1, '#9e2412']]); ctx.fill();
      const rot = rand() * TAU;
      for (let i = 0; i < 3; i++) { const a = rot + i / 3 * TAU; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r * .45, y + Math.sin(a) * r * .45, r * .32, r * .2, a, 0, TAU); ctx.fillStyle = '#f59a68'; ctx.fill();
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * .45, y + Math.sin(a) * r * .45, r * .06, 0, TAU); ctx.fillStyle = '#f7d27a'; ctx.fill(); }
      ctx.beginPath(); ctx.arc(x - r * .3, y - r * .35, r * .18, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fill();
    },
    chicken(ctx, x, y, r, rand) {
      r *= .6; blobPath(ctx, x, y, r, rand, .6, 7); ctx.fillStyle = radial(ctx, x, y, 0, r, [[0, '#f3e0b8'], [.8, '#d9b47c'], [1, '#a9773e']]); ctx.fill();
      ctx.strokeStyle = 'rgba(120,70,25,.45)'; ctx.lineWidth = r * .1; ctx.stroke();
    },
    mushroom(ctx, x, y, r, rand) {
      r *= .75; ctx.save(); ctx.translate(x, y); ctx.rotate(rand() * TAU);
      ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(-r, -r * .9, 0, -r * .9); ctx.quadraticCurveTo(r, -r * .9, r, 0); ctx.lineTo(r * .3, 0); ctx.lineTo(r * .32, r * .7); ctx.lineTo(-r * .32, r * .7); ctx.lineTo(-r * .3, 0); ctx.closePath();
      ctx.fillStyle = '#c8ab88'; ctx.fill(); ctx.strokeStyle = '#7a5c40'; ctx.lineWidth = r * .1; ctx.stroke();
      ctx.beginPath(); for (let i = -3; i <= 3; i++) { ctx.moveTo(i * r * .25, -r * .05); ctx.lineTo(i * r * .2, -r * .55); } ctx.strokeStyle = 'rgba(110,80,55,.6)'; ctx.lineWidth = r * .05; ctx.stroke();
      ctx.restore();
    },
    onion(ctx, x, y, r, rand) {
      const a = rand() * TAU; ctx.beginPath(); ctx.arc(x, y, r * .75, a, a + 2.2 + rand()); ctx.strokeStyle = '#b4609e'; ctx.lineWidth = r * .17; ctx.lineCap = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, r * .75, a, a + 2.2); ctx.strokeStyle = 'rgba(255,230,250,.35)'; ctx.lineWidth = r * .05; ctx.stroke();
    },
    greenpepper(ctx, x, y, r, rand) {
      const a = rand() * TAU; ctx.beginPath(); ctx.arc(x, y, r * .8, a, a + 1.6 + rand() * .6); ctx.strokeStyle = '#3c8a2a'; ctx.lineWidth = r * .26; ctx.lineCap = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, r * .74, a + .2, a + 1.4); ctx.strokeStyle = 'rgba(200,255,170,.3)'; ctx.lineWidth = r * .06; ctx.stroke();
    },
    ham(ctx, x, y, r, rand) {
      r *= .7; ctx.save(); ctx.translate(x, y); ctx.rotate(rand() * TAU);
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-r, -r * .75, r * 2, r * 1.5, r * .3) : ctx.rect(-r, -r * .75, r * 2, r * 1.5);
      ctx.fillStyle = radial(ctx, 0, 0, 0, r * 1.2, [[0, '#f2b1a3'], [1, '#d4806f']]); ctx.fill(); ctx.strokeStyle = 'rgba(150,60,50,.35)'; ctx.lineWidth = r * .08; ctx.stroke();
      ctx.restore();
    },
  };
  const TOPPING_SIZE = { pepperoni: .15, olive: .1, basil: .17, tomato: .12, chicken: .1, mushroom: .1, onion: .12, greenpepper: .12, ham: .1 };

  function drawPizza(ctx, cx, cy, R, p, opts = {}) {
    const rand = rng(p.seed * 7919);
    // shadow + crust
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = R * .2; ctx.shadowOffsetY = R * .07;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fillStyle = '#7a3f14'; ctx.fill(); ctx.restore();
    blobPath(ctx, cx, cy, R, rand, .035, 48);
    ctx.fillStyle = radial(ctx, cx, cy, R * .74, R, [[0, '#f2bd68'], [.45, '#dc9240'], [.82, '#ad5e22'], [1, '#6b340f']]); ctx.fill();
    for (let i = 0; i < 90; i++) {
      const a = rand() * TAU, d = R * (.85 + rand() * .12), r = R * (.01 + rand() * .035), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      if (rand() < .4) { blobPath(ctx, x, y, r, rand, .5, 7); ctx.fillStyle = `rgba(38,16,5,${.45 + rand() * .45})`; ctx.fill(); }
      else { ctx.beginPath(); ctx.ellipse(x, y, r * 1.4, r, a, 0, TAU); ctx.fillStyle = radial(ctx, x, y, 0, r * 1.4, [[0, 'rgba(255,225,160,.55)'], [1, 'rgba(255,225,160,0)']]); ctx.fill(); }
    }
    // sauce
    blobPath(ctx, cx, cy, R * .84, rand, .05, 36);
    ctx.fillStyle = radial(ctx, cx, cy, 0, R * .84, [[0, '#c0361d'], [.8, '#a52814'], [1, '#7a1a0c']]); ctx.fill();
    if (!p.noCheese) {
      blobPath(ctx, cx, cy, R * .8, rand, .1, 30);
      ctx.fillStyle = radial(ctx, cx, cy, 0, R * .8, [[0, '#fde7a8'], [.6, '#f4cd6e'], [1, '#e2a443']]); ctx.fill();
      for (let i = 0; i < 22; i++) { const a = rand() * TAU, d = Math.sqrt(rand()) * R * .74; blobPath(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * (.015 + rand() * .045), rand, .6, 8); ctx.fillStyle = `rgba(170,40,18,${.55 + rand() * .3})`; ctx.fill(); }
      for (let i = 0; i < 34; i++) { const a = rand() * TAU, d = Math.sqrt(rand()) * R * .76; blobPath(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * (.02 + rand() * .05), rand, .6, 8); ctx.fillStyle = `rgba(${170 + rand() * 30 | 0},${85 + rand() * 30 | 0},25,${.22 + rand() * .25})`; ctx.fill(); }
      if (p.extraCheese) {
        for (let i = 0; i < 26; i++) { const a = rand() * TAU, d = Math.sqrt(rand()) * R * .7; blobPath(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * (.04 + rand() * .06), rand, .5, 9); ctx.fillStyle = 'rgba(255,246,222,.85)'; ctx.fill(); }
        for (let i = 0; i < 40; i++) { const a = rand() * TAU, d = Math.sqrt(rand()) * R * .72; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * (.006 + rand() * .012), 0, TAU); ctx.fillStyle = 'rgba(70,95,90,.6)'; ctx.fill(); }
      }
    } else {
      for (let i = 0; i < 26; i++) { const a = rand() * TAU, d = Math.sqrt(rand()) * R * .74; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * .025, R * .012, rand() * TAU, 0, TAU); ctx.fillStyle = '#f3e3c0'; ctx.fill(); }
      for (let i = 0; i < 18; i++) { const a = rand() * TAU, d = Math.sqrt(rand()) * R * .74; blobPath(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * .03, rand, .5, 7); ctx.fillStyle = 'rgba(255,190,140,.18)'; ctx.fill(); }
    }
    // toppings
    const placed = [];
    for (const [kind, count] of Object.entries(p.toppings || {})) {
      if (kind === 'oregano') continue;
      const size = R * TOPPING_SIZE[kind];
      for (let n = 0; n < count; n++) {
        for (let tries = 0; tries < 40; tries++) {
          const a = rand() * TAU, d = Math.sqrt(rand()) * (R * .76 - size), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
          if (placed.every(q => Math.hypot(q[0] - x, q[1] - y) > (q[2] + size) * .78)) { placed.push([x, y, size]); TOPPING[kind](ctx, x, y, size * (.85 + rand() * .3), rand); break; }
        }
      }
    }
    if (p.toppings && p.toppings.oregano) {
      for (let i = 0; i < 160; i++) { const a = rand() * TAU, d = Math.sqrt(rand()) * R * .78; ctx.fillStyle = `rgba(${40 + rand() * 30 | 0},${70 + rand() * 30 | 0},25,.85)`; ctx.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * .01, R * .007); }
    }
    // slice cuts
    if (opts.cuts !== false) {
      const off = rand() * TAU; ctx.strokeStyle = 'rgba(95,40,12,.32)'; ctx.lineWidth = Math.max(1, R * .008);
      for (let i = 0; i < 8; i++) { const a = off + i / 8 * TAU; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * R * .9, cy + Math.sin(a) * R * .9); ctx.stroke(); }
    }
    // light
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
    ctx.fillStyle = radial(ctx, cx - R * .35, cy - R * .45, 0, R * 1.3, [[0, 'rgba(255,232,190,.22)'], [.5, 'rgba(255,232,190,0)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.fillStyle = radial(ctx, cx + R * .5, cy + R * .6, 0, R * 1.2, [[0, 'rgba(10,4,0,.32)'], [1, 'rgba(10,4,0,0)']]); ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();
  }

  function setupCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return null;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }
  const painters = new Map();
  const ro = new ResizeObserver(entries => entries.forEach(e => { const f = painters.get(e.target); if (f) f(); }));
  function paint(canvas, fn) { const run = () => { const s = setupCanvas(canvas); if (s) fn(s.ctx, s.w, s.h); }; painters.set(canvas, run); ro.observe(canvas); run(); }

  function paintThumb(canvas, p) { paint(canvas, (ctx, w, h) => drawPizza(ctx, w / 2, h / 2, Math.min(w, h) * .46, p, { cuts: false })); }

  /* hero */
  const heroPizza = { seed: 5, toppings: { pepperoni: 13, basil: 5, oregano: 1 } };
  paint($('#hero-pizza'), (ctx, w, h) => drawPizza(ctx, w * .52, h * .48, Math.min(w, h) * .42, heroPizza));

  /* embers */
  (() => {
    const c = $('#embers'); let ctx, w, h, parts = [];
    const spawn = (init) => ({ x: Math.random() * w, y: init ? Math.random() * h : h + 10, r: .6 + Math.random() * 2.2, vy: .25 + Math.random() * .7, ph: Math.random() * TAU, hue: 22 + Math.random() * 22, life: Math.random() });
    function size() { const s = setupCanvas(c); if (!s) return; ({ ctx, w, h } = s); parts = Array.from({ length: Math.round(w / 12) }, () => spawn(true)); draw(); }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        const a = Math.max(0, Math.min(1, (p.y / h))) * .9;
        ctx.beginPath(); ctx.arc(p.x + Math.sin(p.ph) * 6, p.y, p.r, 0, TAU);
        ctx.fillStyle = `hsla(${p.hue},100%,62%,${a})`; ctx.shadowColor = `hsla(${p.hue},100%,55%,${a})`; ctx.shadowBlur = 8; ctx.fill();
      }
      ctx.shadowBlur = 0;
    }
    function tick() { for (const p of parts) { p.y -= p.vy; p.ph += .02; if (p.y < -10) Object.assign(p, spawn(false)); } draw(); raf = requestAnimationFrame(tick); }
    let raf; painters.set(c, size); ro.observe(c); size();
    if (!reduceMotion) {
      const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(tick); });
      io.observe(c);
    }
  })();

  /* ---------- Product cards ---------- */
  const ICON = id => `<svg class="i" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  function cardHTML(p) {
    const badge = p.unavailable ? `<span class="product-card__badge product-card__badge--off">Esgotada hoje</span>`
      : p.badge === 'bestseller' ? `<span class="product-card__badge product-card__badge--bestseller"><svg aria-hidden="true"><use href="#i-star"/></svg>Mais pedida</span>`
      : p.badge === 'new' ? `<span class="product-card__badge product-card__badge--new">Novidade</span>` : '';
    return `<li><article class="product-card${p.unavailable ? ' product-card--unavailable' : ''}">
      <canvas class="product-card__image" data-pizza="${p.id}" role="img" aria-label="Pizza ${p.name}: ${p.desc}"></canvas>
      ${badge}
      <div class="product-card__body">
        <h3 class="product-card__name">${p.name}</h3>
        <p class="product-card__desc">${p.desc}</p>
        <div class="product-card__foot">
          <span class="product-card__price">${brl.format(p.price)}<small>35 cm · 8 fatias</small></span>
          <button class="add-btn" data-add="${p.id}" ${p.unavailable ? 'disabled aria-label="' + p.name + ' indisponível hoje"' : 'aria-label="Adicionar ' + p.name + ' à sacola"'}>${ICON('plus')}</button>
        </div>
      </div></article></li>`;
  }
  $('#menu-top').innerHTML = MENU.filter(p => p.top).map(cardHTML).join('');
  $('#menu-extra').innerHTML = MENU.filter(p => !p.top).map(cardHTML).join('');
  document.querySelectorAll('canvas[data-pizza]').forEach(c => {
    const p = byId[c.dataset.pizza];
    paint(c, (ctx, w, h) => drawPizza(ctx, w / 2, h * .52, Math.min(w * .4, h * .56), p));
  });

  const extra = $('#menu-extra'), moreBtns = [$('#menu-more'), $('#menu-more-top')];
  moreBtns.forEach(b => b.addEventListener('click', () => {
    const open = extra.hidden; extra.hidden = !open;
    moreBtns.forEach(x => x.setAttribute('aria-expanded', String(open)));
    $('#menu-more').textContent = open ? 'Mostrar menos' : 'Ver cardápio completo';
    $('#menu-more-top').firstChild.textContent = open ? 'Mostrar menos ' : 'Ver cardápio completo ';
    if (open) extra.querySelectorAll('canvas[data-pizza]').forEach(c => painters.get(c)?.());
  }));

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg, withAction = false) {
    const t = $('#toast'); $('#toast-text').textContent = msg; $('#toast-action').hidden = !withAction;
    t.classList.add('is-visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('is-visible'), 3200);
  }
  $('#toast-action').addEventListener('click', () => { $('#toast').classList.remove('is-visible'); openDialog('cart-dialog'); });

  /* ---------- Cart ---------- */
  const COUPON = 'ODDA20', COUPON_MIN = 80, FREE_SHIP = 120, SHIP = 7.9;
  let cart = {}, coupon = null, couponMsg = null, ordered = false;
  try { const s = JSON.parse(localStorage.getItem('oddaworld-cart') || '{}'); cart = s.cart || {}; coupon = s.coupon || null; } catch (e) {}
  for (const id in cart) if (!byId[id]) delete cart[id];
  const save = () => { try { localStorage.setItem('oddaworld-cart', JSON.stringify({ cart, coupon })); } catch (e) {} };
  const count = () => Object.values(cart).reduce((a, b) => a + b, 0);
  const subtotal = () => Object.entries(cart).reduce((s, [id, q]) => s + byId[id].price * q, 0);

  function totals() {
    const sub = subtotal();
    const disc = coupon && sub >= COUPON_MIN ? Math.round(sub * 20) / 100 : 0;
    const ship = sub === 0 || sub >= FREE_SHIP ? 0 : SHIP;
    return { sub, disc, ship, total: sub - disc + ship };
  }

  function addToCart(id, btn) {
    const p = byId[id]; if (!p || p.unavailable) return;
    cart[id] = (cart[id] || 0) + 1; ordered = false; save(); renderCart();
    toast(`${p.name} adicionada à sacola`, true);
    if (btn) { btn.classList.add('is-added'); btn.innerHTML = ICON('check'); setTimeout(() => { btn.classList.remove('is-added'); btn.innerHTML = ICON('plus'); }, 1200); }
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b && !b.disabled) addToCart(b.dataset.add, b); });

  function renderCart() {
    const n = count(), badge = $('#cart-count');
    badge.hidden = n === 0; badge.textContent = n;
    $('#cart-button').setAttribute('aria-label', n ? `Sacola, ${n} ${n === 1 ? 'item' : 'itens'}` : 'Sacola, vazia');
    const body = $('#cart-body'), foot = $('#cart-foot');
    if (ordered) {
      body.innerHTML = `<div class="success"><div class="success__icon">${ICON('check')}</div><h3>PEDIDO RECEBIDO</h3><p>O forno já está aceso. Esta página é uma demonstração: nenhum pedido ou pagamento foi feito de verdade.</p></div>`;
      foot.innerHTML = `<button class="button button--primary button--block" data-close>Voltar ao cardápio</button>`; return;
    }
    if (!n) {
      body.innerHTML = `<div class="empty">${ICON('bag')}<h3>Sua sacola está vazia</h3><p>Escolha uma pizza no cardápio. Ela sai do forno em 90 segundos.</p><a class="button button--primary" href="#cardapio" data-close>Ver cardápio</a></div>`;
      foot.innerHTML = ''; return;
    }
    body.innerHTML = Object.entries(cart).map(([id, q]) => { const p = byId[id]; return `
      <div class="cart-item">
        <canvas data-thumb="${id}" aria-hidden="true"></canvas>
        <div><p class="cart-item__name">${p.name}</p><p class="cart-item__price">${brl.format(p.price * q)}</p></div>
        <div class="qty" role="group" aria-label="Quantidade de ${p.name}">
          <button data-dec="${id}" aria-label="${q === 1 ? 'Remover' : 'Diminuir'} ${p.name}">${ICON('minus')}</button>
          <output aria-live="polite">${q}</output>
          <button data-inc="${id}" aria-label="Adicionar mais uma ${p.name}">${ICON('plus')}</button>
        </div>
      </div>`; }).join('');
    body.querySelectorAll('canvas[data-thumb]').forEach(c => paintThumb(c, byId[c.dataset.thumb]));
    const t = totals();
    const toFree = FREE_SHIP - t.sub;
    let hint = '', hintClass = 'hint';
    if (couponMsg) { hint = couponMsg.text; hintClass += couponMsg.ok ? ' is-success' : ' is-error'; }
    else if (coupon && t.sub < COUPON_MIN) { hint = `Faltam ${brl.format(COUPON_MIN - t.sub)} para o ${COUPON} valer.`; }
    else if (coupon) { hint = `Cupom ${COUPON} aplicado: 20% de desconto.`; hintClass += ' is-success'; }
    foot.innerHTML = `
      <div>
        <p class="hint" style="margin:0 0 8px">${toFree > 0 ? `Faltam <strong>${brl.format(toFree)}</strong> para frete grátis` : 'Frete grátis garantido'}</p>
        <div class="progress" aria-hidden="true"><span style="width:${Math.min(100, t.sub / FREE_SHIP * 100)}%"></span></div>
      </div>
      <form class="coupon" id="coupon-form" novalidate>
        <label for="coupon-input" class="sr-only">Cupom de desconto</label>
        <input class="input" id="coupon-input" placeholder="Cupom" value="${coupon || ''}" autocomplete="off" ${couponMsg && !couponMsg.ok ? 'aria-invalid="true"' : ''} aria-describedby="coupon-hint">
        <button class="button button--secondary" type="submit">${coupon ? 'Remover' : 'Aplicar'}</button>
      </form>
      ${hint ? `<p class="${hintClass}" id="coupon-hint">${hint}</p>` : ''}
      <dl class="summary">
        <dt>Subtotal</dt><dd>${brl.format(t.sub)}</dd>
        ${t.disc ? `<dt class="is-discount">Desconto ${COUPON}</dt><dd class="is-discount">− ${brl.format(t.disc)}</dd>` : ''}
        <dt>Entrega</dt><dd>${t.ship ? brl.format(t.ship) : 'Grátis'}</dd>
        <dt class="total">Total</dt><dd class="total">${brl.format(t.total)}</dd>
      </dl>
      <button class="button button--primary button--block" id="checkout">Finalizar pedido · ${brl.format(t.total)}</button>`;
  }

  $('#cart-dialog').addEventListener('click', e => {
    const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
    if (inc) { cart[inc.dataset.inc]++; }
    else if (dec) { const id = dec.dataset.dec; if (--cart[id] <= 0) { delete cart[id]; toast(`${byId[id].name} removida`); } }
    else if (e.target.closest('#checkout')) { cart = {}; coupon = null; couponMsg = null; ordered = true; save(); renderCart(); $('#cart-dialog [data-close]').focus(); return; }
    else return;
    couponMsg = null; save(); renderCart();
    const sel = inc ? `[data-inc="${inc.dataset.inc}"]` : dec ? `[data-dec="${dec.dataset.dec}"]` : null;
    const again = sel && $(sel, $('#cart-dialog')); (again || $('#cart-dialog [data-close]')).focus();
  });
  $('#cart-dialog').addEventListener('submit', e => {
    if (e.target.id !== 'coupon-form') return; e.preventDefault();
    const v = $('#coupon-input').value.trim().toUpperCase();
    if (coupon) { coupon = null; couponMsg = { ok: true, text: 'Cupom removido.' }; }
    else if (!v) couponMsg = { ok: false, text: 'Digite um cupom.' };
    else if (v === COUPON) { coupon = COUPON; couponMsg = null; }
    else couponMsg = { ok: false, text: `“${v}” não é um cupom válido. Confira as letras e tente de novo.` };
    save(); renderCart(); $('#coupon-input')?.focus();
  });


  function copyText(text, label) {
    const done = () => toast(`${label} copiado`);
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done, () => toast(`Não deu para copiar. Selecione: ${text}`));
    else toast(`Selecione e copie: ${text}`);
  }
  $('#copy-phone').addEventListener('click', () => copyText($('#phone').textContent, 'Telefone'));

  /* ---------- Dialogs ---------- */
  let lastTrigger = null;
  function openDialog(id, trigger) {
    const d = document.getElementById(id); if (!d || d.open) return;
    lastTrigger = trigger || document.activeElement;
    closeMobileNav();
    if (id === 'cart-dialog') renderCart();
    if (id === 'search-dialog') { $('#search-input').value = ''; renderSearch(''); }
    d.showModal();
    if (id === 'search-dialog') $('#search-input').focus();
  }
  document.addEventListener('click', e => { const o = e.target.closest('[data-open]'); if (o) openDialog(o.dataset.open, o); });
  document.querySelectorAll('dialog').forEach(d => {
    d.addEventListener('click', e => {
      if (e.target === d) { d.close(); return; }
      const c = e.target.closest('[data-close]');
      if (c) { if (d.id === 'cart-dialog' && ordered) ordered = false; d.close(); }
    });
    d.addEventListener('close', () => { if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true }); });
  });

  /* Search */
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function renderSearch(q) {
    const list = $('#search-results'), nq = norm(q.trim());
    const hits = MENU.filter(p => !nq || norm(p.name + ' ' + p.desc).includes(nq));
    if (!hits.length) { list.innerHTML = `<li class="results__empty">Nenhuma pizza com “${q.replace(/[<>&"]/g, '')}”. Tente “queijo”, “frango” ou “tomate”.</li>`; return; }
    list.innerHTML = hits.map(p => `<li class="result">
      <canvas data-thumb="${p.id}" aria-hidden="true"></canvas>
      <div style="min-width:0"><p class="result__name">${p.name}</p><p class="result__desc">${p.unavailable ? 'Esgotada hoje · ' : ''}${p.desc}</p></div>
      <div class="result__end"><span class="result__price">${brl.format(p.price)}</span>
      <button class="add-btn" data-add="${p.id}" ${p.unavailable ? `disabled aria-label="${p.name} indisponível hoje"` : `aria-label="Adicionar ${p.name} à sacola"`}>${ICON('plus')}</button></div></li>`).join('');
    list.querySelectorAll('canvas[data-thumb]').forEach(c => paintThumb(c, byId[c.dataset.thumb]));
  }
  $('#search-input').addEventListener('input', e => renderSearch(e.target.value));

  /* Account */
  let signedIn = null;
  function setError(input, el, msg) { input.setAttribute('aria-invalid', msg ? 'true' : 'false'); el.hidden = !msg; el.innerHTML = msg ? ICON('alert') + msg : ''; }
  $('#login-form').addEventListener('submit', e => {
    e.preventDefault();
    const em = $('#login-email'), pw = $('#login-pass');
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim());
    setError(em, $('#email-error'), emailOk ? '' : em.value.trim() ? 'Esse e-mail parece incompleto. Confira o @ e o domínio.' : 'Informe seu e-mail.');
    setError(pw, $('#pass-error'), pw.value.length >= 6 ? '' : 'A senha precisa de pelo menos 6 caracteres.');
    if (!emailOk) { em.focus(); return; } if (pw.value.length < 6) { pw.focus(); return; }
    signedIn = em.value.trim().split('@')[0];
    $('#account-title').textContent = 'Sua conta';
    $('#account-body').innerHTML = `<div class="success" style="padding:16px 0"><div class="success__icon">${ICON('check')}</div><h3>OLÁ, ${signedIn.toUpperCase().replace(/[<>&"]/g, '')}!</h3><p>Você entrou na demonstração. Seus pedidos ficam salvos aqui.</p><button class="button button--primary" data-close>Continuar comprando</button></div>`;
    $('#account-dot').hidden = false; $('#account-button').setAttribute('aria-label', 'Sua conta, conectado');
    toast('Login feito'); $('#account-body [data-close]').focus();
  });

  /* ---------- Header behavior ---------- */
  const header = $('#site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const menuToggle = $('#menu-toggle'), mobileNav = $('#mobile-nav');
  function closeMobileNav() { mobileNav.hidden = true; menuToggle.setAttribute('aria-expanded', 'false'); menuToggle.setAttribute('aria-label', 'Abrir menu'); menuToggle.innerHTML = '<svg class="i"><use href="#i-menu"/></svg>'; }
  menuToggle.addEventListener('click', () => {
    const open = mobileNav.hidden; if (!open) return closeMobileNav();
    mobileNav.hidden = false; menuToggle.setAttribute('aria-expanded', 'true'); menuToggle.setAttribute('aria-label', 'Fechar menu'); menuToggle.innerHTML = '<svg class="i"><use href="#i-close"/></svg>';
  });
  mobileNav.addEventListener('click', e => { if (e.target.closest('a')) closeMobileNav(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !mobileNav.hidden) { closeMobileNav(); menuToggle.focus(); } });

  const links = document.querySelectorAll('[data-section]');
  const setActive = id => links.forEach(a => { const on = a.dataset.section === id; a.classList.toggle('is-active', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
  const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
  ['inicio', 'sobre', 'cardapio', 'contato'].forEach(id => spy.observe(document.getElementById(id)));

  renderCart();
})();
