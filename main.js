/* Orb website — interactions. No dependencies. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desktop = matchMedia('(min-width: 961px)');
  const phoneQ = matchMedia('(max-width: 760px)');

  /* ---------- smooth scrolling: on desktop the wheel eases the page along instead of jumping ---------- */
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    const root = document.documentElement, SMOOTH_MS = 115, WHEEL = .9;
    let sTarget = scrollY, sCur = scrollY, sRun = false, sSet = -1, sLast = 0;
    const maxY = () => root.scrollHeight - innerHeight;
    const stop = () => { sRun = false; root.style.scrollBehavior = ''; };
    function sTick(now) {
      if (!sRun) return;
      const dt = Math.min(48, now - sLast); sLast = now;
      sCur += (sTarget - sCur) * (1 - Math.exp(-dt / SMOOTH_MS));
      if (Math.abs(sTarget - sCur) < .5) sCur = sTarget;
      sSet = sCur; scrollTo(0, sCur);
      if (sCur === sTarget) stop(); else requestAnimationFrame(sTick);
    }
    // a wheel over something that scrolls on its own (none today, but safe) is left alone
    const ownScroller = (el, dy) => {
      for (; el && el !== root && el !== document.body; el = el.parentElement) {
        const cs = getComputedStyle(el);
        if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1 &&
            (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0)) return true;
      }
      return false;
    };
    addEventListener('wheel', e => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || ownScroller(e.target, e.deltaY)) return;
      e.preventDefault();
      const d = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
      if (!sRun) { sCur = sTarget = scrollY; }
      sTarget = clamp(sTarget + d * WHEEL, 0, maxY());
      if (!sRun) { sRun = true; root.style.scrollBehavior = 'auto'; sLast = performance.now(); requestAnimationFrame(sTick); }
    }, { passive: false });
    // keys, the scrollbar or a jump link take over cleanly
    addEventListener('scroll', () => {
      if (!sRun) { sCur = sTarget = scrollY; return; }
      if (Math.abs(scrollY - sSet) > 4) { stop(); sCur = sTarget = scrollY; }
    }, { passive: true });
  }

  /* ---------- icons: Flaticon UIcons, Solid Rounded (brand marks from UIcons Brands) ----------
     https://www.flaticon.com/uicons — loaded in index.html; each name maps to one glyph class */
  const ICONS = {
    target: 'fi-sr-bullseye-arrow',
    dumbbell: 'fi-sr-gym',
    meal: 'fi-sr-salad',
    bell: 'fi-sr-bell-notification-social-media',
    chat: 'fi-sr-comment-dots',
    mic: 'fi-sr-microphone',
    camera: 'fi-sr-camera',
    check: 'fi-sr-check',
    refresh: 'fi-sr-arrows-repeat',
    sparkle: 'fi-sr-sparkles',
    user: 'fi-sr-user',
    coach: 'fi-sr-user-coach',
    heart: 'fi-sr-heart',
    moon: 'fi-sr-moon',
    home: 'fi-sr-house-chimney',
    shield: 'fi-sr-shield',
    injury: 'fi-sr-bandage-wound',
    briefcase: 'fi-sr-briefcase',
    plus: 'fi-sr-plus',
    pin: 'fi-sr-map-marker',
    clock: 'fi-sr-clock',
    bolt: 'fi-sr-bolt',
    phone: 'fi-sr-mobile-notch',
    wa: 'fi-brands-whatsapp',
    send: 'fi-sr-paper-plane-top',
    arrow: 'fi-sr-arrow-small-right',
    alert: 'fi-sr-triangle-warning',
    down: 'fi-sr-arrow-small-down',
    pointer: 'fi-sr-cursor-finger',
    drop: 'fi-sr-glass-water-droplet',
    verified: 'fi-sr-badge-check',
    share: 'fi-sr-share',
    steth: 'fi-sr-stethoscope'
  };
  const svg = (n) => `<i class="i fi ${ICONS[n] || ''}" aria-hidden="true"></i>`;
  $$('i[data-i]').forEach(i => { const cls = i.className; const t = document.createElement('span'); t.innerHTML = svg(i.dataset.i); const s = t.firstChild; if (cls) s.classList.add(...cls.split(' ')); i.replaceWith(s); });

  /* ---------- voice waveforms ---------- */
  $$('.wave').forEach((w, k) => {
    const n = w.classList.contains('mini') ? 9 : 24;
    for (let j = 0; j < n; j++) { const b = document.createElement('span'); b.style.height = (30 + Math.abs(Math.sin(j * 1.7 + k)) * 70) + '%'; b.style.animationDelay = (-j * 0.08) + 's'; w.appendChild(b); }
  });

  /* ---------- memory: what Orb remembers circles her; each one speaks up as it comes round ---------- */
  const MR = [
    { ic: 'target',    t: 'Goal: run 5 km by March',      m: 'Week 1' },
    { ic: 'moon',      t: 'Slept 6h 10m, woke twice',     m: 'Last night' },
    { ic: 'steth', who: 'Dr. Meera', pro: 1,   t: 'reviewed your sleep trend',   m: 'Shared with consent' },
    { ic: 'meal',      t: 'Vegetarian, no peanuts',       m: 'Food' },
    { ic: 'injury',    t: 'Left knee sore after lunges',  m: 'Tue' },
    { ic: 'coach', who: 'Coach Arjun', pro: 1, t: 'swapped lunges for step-ups', m: 'Today' },
    { ic: 'briefcase', t: 'Night shift on Thursdays',     m: 'Routine' },
    { ic: 'drop',      t: 'About 1.5 L of water a day',   m: 'Habit' },
    { ic: 'heart',     t: 'Resting HR back to 62',        m: 'This week' },
    { ic: 'dumbbell',  t: 'Shoulder press up to 8 kg',    m: 'Progress' }
  ];
  const mrSec = $('.memory'), mrStage = $('.mr-stage'), mrWoman = $('.mr-woman'), mrDome = $('.mr-dome'), mrRings = $('.mr-rings');
  const mrNodes = MR.map((d, k) => {
    const li = document.createElement('li'); li.className = 'mr-node' + (d.pro ? ' pro' : ''); li.style.setProperty('--d', (.2 + k * .09).toFixed(2) + 's');
    const face = svg(d.ic);
    li.innerHTML = `<button class="mr-chip" type="button" aria-label="${d.who ? d.who + ' ' : ''}${d.t}">${face}</button>`;
    $('.mr-nodes', mrStage).appendChild(li);
    const p = document.createElement('div'); p.className = 'mr-pill' + (d.pro ? ' pro' : '');
    p.innerHTML = `<span class="pi">${svg(d.ic)}</span><span>${d.who ? `<b>${d.who}</b> ` : ''}${d.t}</span><time>${d.m}</time>`;
    $('.mr-pills', mrStage).appendChild(p);
    return { li, p, chip: li.firstElementChild, w: 0, h: 0 };
  });
  let MG = null, mrRot = 0, mrDrift = 0, mrLast = performance.now(), mrVis = false, mrPin = null, mrPinT = 0, mrSeen = 0;
  function mrMeasure() {
    const W = mrStage.clientWidth, H = mrStage.clientHeight, wh = mrWoman.offsetHeight;
    const crest = H - wh + wh * .2;                                       // the ring's crest passes behind her forehead
    let cy = H * 1.07, R = cy - crest;
    const maxR = W * (W < 640 ? .44 : .47);
    if (R > maxR) { R = maxR; cy = crest + R; }
    MG = { W, H, cx: W / 2, cy, R, cs: mrNodes[0].li.offsetWidth };
    mrRings.setAttribute('viewBox', `0 0 ${W} ${H}`);
    mrRings.innerHTML = '<defs><linearGradient id="mrg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1450C8" stop-opacity=".2"/><stop offset=".42" stop-color="#fff" stop-opacity=".75"/></linearGradient></defs>' +
      [[1.32, .5], [1, 1], [.7, .8]].map(([f, o]) => `<circle cx="${W / 2}" cy="${cy.toFixed(1)}" r="${(R * f).toFixed(1)}" opacity="${o}"/>`).join('');
    // the glass dome is the inner ring, filled (its circle: centre 1083.5, 921.6 and radius 815.6 in the 2000 × 869 artwork)
    const s = R * .7 / 815.6;
    mrDome.hidden = cy < H;
    Object.assign(mrDome.style, { width: (2000 * s).toFixed(1) + 'px', left: (W / 2 - 1083.5 * s).toFixed(1) + 'px', top: (cy - 921.6 * s).toFixed(1) + 'px' });
    mrNodes.forEach(n => { n.w = n.p.offsetWidth; n.h = n.p.offsetHeight; });
  }
  const MR_SP = 360 / MR.length;
  function mrFrame(now) {
    if (mrVis && !reduce) requestAnimationFrame(mrFrame);
    const dt = Math.min(64, now - mrLast); mrLast = now;
    if (!MG) mrMeasure();
    if (mrPin && now > mrPinT) mrPin = null;
    if (!reduce && !mrPin) mrDrift += dt * .0045;                         // a slow drift, about 4.5° a second
    const r = mrSec.getBoundingClientRect(), sp = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1);
    // phones hold the scene and scroll turns the ring once, so every memory comes past her left shoulder in turn
    const held = !reduce && mrSec.classList.contains('mr-pinned') && phoneQ.matches;
    const target = reduce ? 0 : held ? 12 + clamp(-r.top / (r.height - innerHeight), 0, 1) * 348 : sp * 120 + mrDrift;
    mrRot += (target - mrRot) * (reduce ? 1 : 1 - Math.exp(-dt / 240));
    const { W, H, cx, cy, R, cs } = MG, live = reduce || (mrSeen && now - mrSeen > 1300), narrow = W < 640;
    let spoke = false;                                                     // phones: one pill at a time, above her head
    mrNodes.forEach((n, k) => {
      const a = (((160 + k * MR_SP + mrRot) % 360) + 360) % 360, rad = a * Math.PI / 180;
      const x = cx + R * Math.cos(rad), y = cy + R * Math.sin(rad);
      // chips bow out before they reach her head, and come back on the other side
      const vis = clamp((H - y - cs * .3) / 50, 0, 1) * clamp((Math.abs(a - 270) - 24) / 14, 0, 1);
      n.li.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      n.li.style.opacity = vis.toFixed(3); n.li.style.visibility = vis > 0 ? '' : 'hidden';
      // a pill speaks up while its chip passes the left or right shoulder of the ring (or when you point at it)
      const zone = (a > 196 && a < 234) || (!held && a > 306 && a < 344);
      const on = live && vis > .9 && (mrPin ? mrPin === n : zone) && !(narrow && spoke);
      if (on) spoke = true;
      n.li.classList.toggle('on', on);
      if (on !== n.p.classList.contains('on')) n.p.classList.toggle('on', on);
      if (on) {
        const gap = cs / 2 + 12, onLeft = Math.cos(rad) < 0;
        let px = onLeft ? x - gap - n.w : x + gap, py = y - n.h / 2;
        if (narrow) { px = (W - n.w) / 2; py = 4; }
        else if (px < 8 || px + n.w > W - 8) { px = clamp(x - n.w / 2, 8, W - 8 - n.w); py = y - gap - n.h; }
        n.p.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px)`;
      }
    });
  }
  mrNodes.forEach(n => {
    const pin = ms => { mrPin = n; mrPinT = performance.now() + ms; if (reduce) mrFrame(performance.now()); };
    n.chip.addEventListener('mouseenter', () => pin(1e9));
    n.chip.addEventListener('mouseleave', () => { if (mrPin === n) mrPinT = 0; if (reduce) mrFrame(performance.now()); });
    n.chip.addEventListener('focus', () => pin(1e9));
    n.chip.addEventListener('blur', () => { if (mrPin === n) mrPinT = 0; });
    n.chip.addEventListener('click', () => pin(4000));
  });
  new IntersectionObserver(es => es.forEach(e => {
    mrVis = e.isIntersecting;
    if (mrVis) { if (!mrSeen) mrSeen = performance.now(); mrLast = performance.now(); requestAnimationFrame(mrFrame); }
  }), { rootMargin: '80px 0px' }).observe(mrSec);
  const mrReset = () => { MG = null; if (mrVis) requestAnimationFrame(mrFrame); };
  addEventListener('resize', mrReset);
  if (!mrWoman.complete) mrWoman.addEventListener('load', mrReset);
  if (document.fonts) document.fonts.ready.then(mrReset);

  /* ---------- page ready (fonts) → hero entrance ---------- */
  const ready = () => document.body.classList.add('ready');
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(() => setTimeout(ready, 60)));
  setTimeout(ready, 1600);

  /* ---------- reveal on view ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .22, rootMargin: '0px 0px -6% 0px' });
  $$('[data-reveal], [data-reveal-group], .mr-stage, .cl-team').forEach(el => io.observe(el));

  /* mobile: story items reveal as they enter */
  const ioAt = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { onItem(e.target); ioAt.unobserve(e.target); } }), { threshold: .35 });
  function onItem(el) { el.classList.add('on'); if (el.matches('.ask')) typeOut(el); }

  /* ---------- nav, progress, active link ---------- */
  const nav = $('.nav'), bar = $('.progress');
  const links = $$('.nav-pill a'), navInd = $('.nav-ind'), navSecs = $$('[data-nav]'), navClear = $$('[data-bar="clear"]');
  new Image().src = 'assets/nav-logo-dark.webp'; const secs = links.map(a => $(a.getAttribute('href')));

  /* ---------- phones: the section links fold into a menu that drops from the bar ---------- */
  const navMenu = $('.nav-menu'), navSheet = $('#nav-sheet');
  if (navMenu && navSheet) {
    const sheetLinks = $$('.ns-links a', navSheet);
    let shut = 0, openY = 0;
    const isOpen = () => nav.classList.contains('open');
    const setMenu = (open, focusBack) => {
      if (open === isOpen()) return;
      clearTimeout(shut);
      if (open) {
        // mark where the reader is now
        let cur = null; sheetLinks.forEach(a => { const s = $(a.hash); if (s && s.getBoundingClientRect().top < innerHeight * .45) cur = a; });
        sheetLinks.forEach(a => a === cur ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
        navSheet.hidden = false; void navSheet.offsetWidth;
        nav.classList.add('open'); openY = scrollY;
        navMenu.setAttribute('aria-expanded', 'true'); navMenu.setAttribute('aria-label', 'Close menu');
        sheetLinks[0].focus({ preventScroll: true });
      } else {
        nav.classList.remove('open');
        navMenu.setAttribute('aria-expanded', 'false'); navMenu.setAttribute('aria-label', 'Open menu');
        shut = setTimeout(() => { navSheet.hidden = true; }, 420);
        if (focusBack) navMenu.focus({ preventScroll: true });
      }
    };
    navMenu.addEventListener('click', () => setMenu(!isOpen()));
    navSheet.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('click', e => { if (isOpen() && !navSheet.contains(e.target) && !navMenu.contains(e.target)) setMenu(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) setMenu(false, true); });
    addEventListener('scroll', () => { if (isOpen() && Math.abs(scrollY - openY) > 80) setMenu(false); }, { passive: true });
    desktop.addEventListener('change', e => { if (e.matches) setMenu(false); });
  }

  /* ---------- hero: a live conversation with Orb ---------- */
  const hero = $('.hero'), stage = $('.hero-stage'), thread = $('.thread'), copy = $('.hero-copy');
  const glow = $('.phone-glow');
  const PHONE = { x: .494, top: .363 };               // phone position inside the 2000×1293 photo
  const SCRIPT = [
    { who: 'you', voice: '0:04', text: '“Veg bowl for lunch”' },
    { who: 'orb', icon: 'check', k: 'Lunch logged', v: 'Veg bowl · 600 kcal' },
    { who: 'you', text: 'Long day. I only have 15 min tonight.' },
    { who: 'orb', text: 'No problem. Today’s workout is now 15 min, at home.' },
    { who: 'orb', icon: 'bell', k: 'Check-in', v: 'Before you train' }
  ];
  let geo = null, paused = false, visible = true;
  const bars = n => Array.from({ length: n }, (_, j) => `<i style="height:${35 + Math.abs(Math.sin(j * 1.9)) * 65}%;animation-delay:${-j * .09}s"></i>`).join('');
  const body = m => m.typing ? '<span class="av"></span><span class="dots"><i></i><i></i><i></i></span>'
    : m.who === 'you' ? (m.voice ? `<span class="vo">${svg('mic')}<span class="wv">${bars(14)}</span><span class="dur">${m.voice}</span></span><span class="t" style="margin-top:6px">${m.text}</span>` : `<span class="t">${m.text}</span>`)
    : m.icon ? `<span class="ok">${svg(m.icon)}</span><span><span class="k">${m.k}</span><span class="v">${m.v}</span></span>`
    : `<span class="av"></span><span class="t">${m.text}</span>`;

  function measure() {
    const W = hero.clientWidth, H = hero.clientHeight;      // read the photo's real box so CSS stays the single source of truth
    const sw = stage.offsetWidth, sh = stage.offsetHeight, sl = stage.offsetLeft - sw / 2, st = stage.offsetTop;
    const wide = W > 760, px = sl + sw * PHONE.x, pt = st + sh * PHONE.top;
    geo = { W, H, wide, px, pt, gap: sw * .03, base: pt - (wide ? sh * .02 : 14), col: Math.min(330, W - 32), top: 84 };
  }
  function retire(el) { el.classList.add('out'); setTimeout(() => el.parentNode && el.parentNode.removeChild(el), 900); }
  function layout() {
    if (!geo) measure();
    const g = geo, list = $$('.hmsg:not(.out)', thread).reverse();
    let y = g.base;
    list.forEach((el, age) => {
      const w = el.offsetWidth, h = el.offsetHeight; y -= h;
      let x = g.wide ? (el.classList.contains('you') ? g.px + g.gap - w : g.px - g.gap)
                     : (el.classList.contains('you') ? (g.W + g.col) / 2 - w : (g.W - g.col) / 2);
      x = clamp(x, 16, g.W - 16 - w);
      const s = [1, .97, .94, .91][age] || .9;
      el.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
      el.style.setProperty('--o', [1, .92, .62, .3][age] ?? 0);
      el.style.setProperty('--b', ([0, 0, 1, 2.5][age] ?? 3) + 'px');
      if (age > 3 || y < g.top) retire(el);
      y -= 12;
    });
  }
  function add(m, instant) {
    if (!geo) measure();
    const el = document.createElement('div'); el.className = 'hmsg ' + m.who; el.innerHTML = body(m);
    thread.appendChild(el);
    el.style.transition = 'none';
    const w = el.offsetWidth, h = el.offsetHeight;
    el.style.transform = `translate(${geo.px - w / 2}px, ${geo.pt - h / 2 + 20}px) scale(.3)`;
    el.getBoundingClientRect(); el.style.transition = '';
    el.classList.add('show'); layout(); return el;
  }
  const wait = ms => new Promise(res => { let left = ms, last = performance.now();
    const step = now => { if (!paused && visible) left -= now - last; last = now; left <= 0 ? res() : requestAnimationFrame(step); };
    requestAnimationFrame(step); });
  function flash() { glow.classList.remove('flash'); void glow.offsetWidth; glow.classList.add('flash'); }
  async function converse() {
    await wait(1800);
    for (let i = 0; ; i++) {
      const m = SCRIPT[i % SCRIPT.length];
      if (m.who === 'you') { flash(); add(m); await wait(1900); }
      else {
        await wait(600);
        flash(); const t = add({ who: 'orb', typing: true });
        await wait(1200); t.innerHTML = body(m); layout(); await wait(2600);
      }
      if (i % SCRIPT.length === SCRIPT.length - 1) await wait(1200);
    }
  }
  if (reduce) { [SCRIPT[2], SCRIPT[3], SCRIPT[4]].forEach(m => add(m, true)); }
  else converse();

  // pause while someone reads a bubble, or while the hero is off-screen
  hero.addEventListener('pointerover', e => { if (e.target.closest('.hmsg')) paused = true; });
  hero.addEventListener('pointerout', e => { const to = e.relatedTarget; if (e.target.closest('.hmsg') && !(to && to.closest && to.closest('.hmsg'))) paused = false; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);
  addEventListener('resize', () => { measure(); layout(); });

  // pointer depth + cursor light + scroll, smoothed in one loop
  const P = { tx: 0, ty: 0, x: 0, y: 0, lx: 0, ly: 0, ltx: 0, lty: 0 };
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!reduce && fine) hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect(); P.tx = (e.clientX - r.left) / r.width - .5; P.ty = (e.clientY - r.top) / r.height - .5;
    P.ltx = e.clientX - r.left; P.lty = e.clientY - r.top;
    if (!hero.classList.contains('lit')) { P.lx = P.ltx; P.ly = P.lty; hero.classList.add('lit'); }
  });
  hero.addEventListener('pointerleave', () => { P.tx = P.ty = 0; hero.classList.remove('lit'); });
  // phones: the scene leans with the phone in your hand (where the browser shares its tilt), and the light gathers under your finger.
  // Where there is no tilt to read, it breathes on its own, slowly
  const touchy = !reduce && !fine;   // phone widths only; a touch screen in the desktop layout keeps the desktop hero
  let tiltSeen = false;
  if (touchy) {
    let base = null;
    addEventListener('deviceorientation', e => {
      if (e.beta == null || e.gamma == null || !visible || !phoneQ.matches) return;
      if (!base) base = { b: e.beta, g: e.gamma };
      base.b += (e.beta - base.b) * .02; base.g += (e.gamma - base.g) * .02;   // re-centres on however it is being held
      P.tx = clamp((e.gamma - base.g) / 22, -.6, .6); P.ty = clamp((e.beta - base.b) / 22, -.6, .6); tiltSeen = true;
    });
    const lightAt = e => {
      if (!phoneQ.matches) return;
      const t = e.touches[0], r = hero.getBoundingClientRect(); P.ltx = t.clientX - r.left; P.lty = t.clientY - r.top;
      if (!hero.classList.contains('lit')) { P.lx = P.ltx; P.ly = P.lty; hero.classList.add('lit'); }
      clearTimeout(lightAt.t);
    };
    hero.addEventListener('touchstart', lightAt, { passive: true });
    hero.addEventListener('touchmove', lightAt, { passive: true });
    hero.addEventListener('touchend', () => { lightAt.t = setTimeout(() => hero.classList.remove('lit'), 650); }, { passive: true });
  }
  function heroLoop(now) {
    requestAnimationFrame(heroLoop);
    if (!visible || reduce) return;
    const handheld = touchy && phoneQ.matches;
    if (handheld && !tiltSeen) { P.tx = Math.sin(now / 2300) * .26; P.ty = Math.cos(now / 2900) * .16; }
    P.x += (P.tx - P.x) * .07; P.y += (P.ty - P.y) * .07; P.lx += (P.ltx - P.lx) * .14; P.ly += (P.lty - P.ly) * .14;
    const p = clamp(scrollY / hero.offsetHeight, 0, 1), amp = handheld ? 1.8 : 1;
    stage.style.transform = `translate3d(${P.x * -14 * amp}px, ${P.y * -8 * amp + p * 110}px, 0) scale(${1 + p * .06 + (handheld ? .03 : 0)})`;
    thread.style.transform = `translate3d(${P.x * 18 * amp}px, ${P.y * 12 * amp - p * 160}px, 0)`; thread.style.opacity = 1 - p * 1.6;
    copy.style.transform = `translate3d(0, ${-p * 70}px, 0)`; copy.style.opacity = 1 - p * 1.4;
    hero.style.setProperty('--mx', P.lx + 'px'); hero.style.setProperty('--my', P.ly + 'px');
  }
  requestAnimationFrame(heroLoop);

  /* ---------- card tilt + magnetic buttons ---------- */
  if (!reduce) {
    $$('.tilt').forEach(c => {
      c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = `perspective(700px) rotateX(${-y * 8}deg) rotateY(${x * 10}deg)`; });
      c.addEventListener('pointerleave', () => c.style.transform = '');
    });
    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .28}px`; });
      b.addEventListener('pointerleave', () => b.style.translate = '');
    });
  }

  /* ---------- meet: what Orb connects, on a ring ---------- */
  const mStage = $('.meet-stage'), mTrack = $('.meet-track'), mArt = $('.m-art'), mRing = $('.m-ring'), mSay = $('.m-say'), mList = $('.m-list'), mHl = $('.m-hl');
  const mCount = $('.m-count b'), mBarBox = $('.m-bar');
  // the pill reads the paragraph back one piece at a time
  const ITEMS = [
    { ic: ['target'],   t: 'Assessment',     s: 'Where you stand',   say: ['Connects your', 'assessment'] },
    { ic: ['dumbbell'], t: 'Workout plan',   s: 'Your home routine', say: ['Connects your', 'workout plan'] },
    { ic: ['meal'],     t: 'Meal plan',      s: 'Built around you',  say: ['Connects your', 'meal plan'] },
    { ic: ['chat'],     t: 'What you share', s: 'Each day',          say: ['Connects', 'what you share'] },
    { ic: ['check'],    t: 'Logs',           s: 'Keeps your record', say: ['Then it', 'logs'], ok: true },
    { ic: ['refresh'],  t: 'Adapts',         s: 'Fits your day',     say: ['Then it', 'adapts'] },
    { ic: ['bell'],     t: 'Follows up',     s: 'Until your goal',   say: ['Then it', 'follows up'] },
    { ic: ['phone', 'wa'], t: 'In the app and on WhatsApp', s: '',    say: ['Across', 'the app and WhatsApp'] }
  ];
  const MN = ITEMS.length, mod = (a, n) => ((a % n) + n) % n;
  const okIc = (it, n) => it.ok || n === 'wa';

  // the ruler: three copies of the eight items (so it can keep sliding on phones), each a tall tick and four small ones
  const mRTrack = document.createElement('div'); mRTrack.className = 'm-rtrack'; mRing.appendChild(mRTrack);
  const tiles = [];
  for (let c = 0; c < 3; c++) ITEMS.forEach(it => {
    const u = document.createElement('span'); u.className = 'm-u';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'm-tile'; b.tabIndex = -1; b.setAttribute('aria-label', it.t); b.innerHTML = '<i></i>';
    u.appendChild(b); u.insertAdjacentHTML('beforeend', '<i class="m-mn"></i>'.repeat(4)); mRTrack.appendChild(u); tiles.push(b);
  });
  // list rows: inputs in the first column, actions in the second
  const cols = $$('.m-col ul', mList);
  const rows = ITEMS.map((it, i) => {
    const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.className = 'm-row';
    b.innerHTML = `<span class="ics">${it.ic.map(n => `<span class="ic${okIc(it, n) ? ' ok' : ''}">${svg(n)}</span>`).join('')}</span><span><b>${it.t}</b>${it.s ? `<small>${it.s}</small>` : ''}</span>`;
    li.appendChild(b); cols[i < 4 ? 0 : 1].appendChild(li); return b;
  });

  let mPos = 0, mIdx = 0, mCur = -1, mVis = false, mLast = performance.now(), mHold = 0, mChk = 0;
  const pinnedM = () => !reduce && (desktop.matches || phoneQ.matches);   // phones hold the scene too; tablets keep the stacked layout
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  function sayHTML(it) {
    const chips = it.ic.map(n => `<span class="mci${okIc(it, n) ? ' ok' : ''}">${svg(n)}</span>`).join('');
    return `<span>${it.say[0]}</span><span class="mcis">${chips}</span><b>${it.say[1]}</b>`;
  }
  // phones: the list is a rail you can swipe; it follows the active item unless the reader has just handled it
  let railHands = 0, railAnim = 0;
  const railStop = () => { cancelAnimationFrame(railAnim); railAnim = 0; mList.style.scrollSnapType = ''; };
  function railTo(r) {
    if (desktop.matches || mList.scrollWidth <= mList.clientWidth + 4 || (!pinnedM() && performance.now() < railHands)) return;
    const x = clamp(r.offsetLeft - parseFloat(getComputedStyle(mList).paddingLeft), 0, mList.scrollWidth - mList.clientWidth), from = mList.scrollLeft;
    if (Math.abs(from - x) < 2) return;
    railStop();
    if (reduce) { mList.scrollLeft = x; return; }
    mList.style.scrollSnapType = 'none';
    const t0 = performance.now(), D = 560;
    const step = now => {
      const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
      mList.scrollLeft = from + (x - from) * e;
      if (k < 1) railAnim = requestAnimationFrame(step); else railStop();
    };
    railAnim = requestAnimationFrame(step);
  }
  ['pointerdown', 'touchstart', 'wheel'].forEach(t => mList.addEventListener(t, () => { railStop(); railHands = performance.now() + 5000; mHold = -3000; }, { passive: true }));

  // keep the pill as wide as its line, even when a font weight arrives late
  const sayRO = 'ResizeObserver' in window ? new ResizeObserver(es => es.forEach(e => { if (!e.target.classList.contains('out')) mSay.style.width = Math.ceil(e.target.getBoundingClientRect().width) + 'px'; })) : null;
  function setActive(i, instant) {
    if (i === mCur) return; mCur = i; const it = ITEMS[i];
    // pill: old line rolls up, new line rolls in, pill width follows
    const old = $('.m-line:not(.out)', mSay), line = document.createElement('span');
    line.className = 'm-line' + (instant ? '' : ' in'); line.innerHTML = sayHTML(it); mSay.appendChild(line);
    mSay.style.width = Math.ceil(line.getBoundingClientRect().width) + 'px';
    if (sayRO) { sayRO.disconnect(); sayRO.observe(line); }
    if (old) { old.classList.remove('in'); old.classList.add('out'); setTimeout(() => old.parentNode && old.parentNode.removeChild(old), 420); }
    tiles.forEach((t, k) => t.classList.toggle('on', k % MN === i));
    rows.forEach((r, k) => r.classList.toggle('on', k === i));
    railTo(rows[i]);
    const r = rows[i], lr = mList.getBoundingClientRect(), rr = r.getBoundingClientRect();
    mHl.style.width = rr.width + 'px'; mHl.style.height = rr.height + 'px';
    mHl.style.transform = `translate(${rr.left - lr.left}px, ${rr.top - lr.top}px)`;
    mCount.textContent = String(i + 1).padStart(2, '0');
    mBarBox.style.setProperty('--mp', ((i + 1) / MN).toFixed(3));
  }

  // the ruler slides so the active item's tick sits in the middle, under the pill; ticks grow as they near the middle
  function placeRing(pos) {
    const g = mArt.clientWidth < 520 ? 56 : 72, p = mod(pos, MN) + MN;
    mRing.style.setProperty('--g', g + 'px');
    mRTrack.style.transform = `translateX(${(-p * g).toFixed(1)}px)`;
    tiles.forEach((t, k) => t.style.setProperty('--n', Math.max(0, 1 - Math.abs(k - p)).toFixed(3)));
  }

  function tFromScrollM() { const tr = mTrack.getBoundingClientRect(); return clamp(-tr.top / (tr.height - innerHeight), 0, 1) * (MN - 1); }
  function snapM(t) { const k = Math.floor(t), f = t - k; return k + ease(clamp((f - .55) / .45, 0, 1)); }
  function mFrame(now) {
    const dt = Math.min(64, now - mLast); mLast = now;
    if (pinnedM()) { mPos = snapM(tFromScrollM()); mIdx = Math.round(mPos); }
    else {
      if (!reduce) { mHold += dt; if (mHold > 2800) { mHold = 0; mIdx++; } }        // phones: step on by itself
      mPos += (mIdx - mPos) * (reduce ? 1 : Math.min(1, dt / 260));
    }
    placeRing(mPos); setActive(mod(Math.round(mPos), MN));
    // a late font can widen the line after it was measured; re-check the pill's width a few times a second
    if (++mChk % 20 === 0) { const l = $('.m-line:not(.out)', mSay); if (l) { const w = Math.ceil(l.getBoundingClientRect().width); if (w !== parseInt(mSay.style.width, 10)) mSay.style.width = w + 'px'; } }
    if (pinnedM()) mArt.style.setProperty('--mz', (desktop.matches ? 1.34 - .06 * tFromScrollM() / (MN - 1) : 1.44 - .2 * tFromScrollM() / (MN - 1)).toFixed(4));
  }
  function mLoop(now) {
    requestAnimationFrame(mLoop);
    const r = mStage.getBoundingClientRect(), vis = r.bottom > 0 && r.top < innerHeight;
    if (vis && !mVis) mStage.classList.add('in');
    mVis = vis; if (vis) mFrame(now); else mLast = now;
  }
  setActive(0, true); placeRing(0); requestAnimationFrame(now => { mLast = now; mLoop(now); });
  const remeasure = () => { const i = mCur; mCur = -1; setActive(i, true); };
  addEventListener('resize', remeasure);
  if (document.fonts) document.fonts.ready.then(remeasure);

  // go to an item: on desktop that means scrolling to its moment in the pinned scene
  function goM(i) {
    if (pinnedM()) {
      const tr = mTrack.getBoundingClientRect(), top = tr.top + scrollY, j = clamp(i, 0, MN - 1);
      return scrollTo({ top: top + j / (MN - 1) * (tr.height - innerHeight) + 2, behavior: 'smooth' });
    }
    const d = mod(i - mod(mIdx, MN) + MN / 2, MN) - MN / 2;        // shortest way round
    mIdx += d; mHold = -2600;                                        // and pause the auto-step for a moment
  }
  tiles.forEach((t, k) => t.addEventListener('click', () => goM(k % MN)));
  rows.forEach((r, i) => r.addEventListener('click', () => goM(i)));
  $('.m-next').addEventListener('click', () => goM(pinnedM() ? mCur + 1 : mCur + 1));
  $('.m-fwd').addEventListener('click', () => goM(mCur + 1));
  $('.m-prev').addEventListener('click', () => goM(mCur - 1));
  // phones: a sideways swipe on the photo steps through the items
  let swX = 0, swY = 0, swOn = false;
  // (while the scene is held on a phone the card rail takes the same swipe, and moves the page to that item)
  [mArt, mList].forEach(el => {
    el.addEventListener('touchstart', e => { const t = e.touches[0]; swX = t.clientX; swY = t.clientY; swOn = e.touches.length === 1 && !desktop.matches && (el === mArt || pinnedM()); }, { passive: true });
    el.addEventListener('touchend', e => {
      if (!swOn) return; swOn = false;
      const t = e.changedTouches[0], dx = t.clientX - swX, dy = t.clientY - swY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) { railHands = 0; goM(mCur + (dx < 0 ? 1 : -1)); }
    }, { passive: true });
  });

  /* ---------- connect: health data lands on a ring round Orb one source at a time, each showing a card of
     what it brings; once all eight are in, the heading hands over and the plan slides out beside Orb.
     Everything is a function of scroll progress, so it plays the same forwards and backwards ---------- */
  (() => {
    const sec = $('.sync'); if (!sec) return;
    const track = $('.sync-track', sec), stage = $('.sync-stage', sec), head = $('.sync-head', stage), hA = $('.sync-a', stage), hB = $('.sync-b', stage);
    const ring = $('.sync-ring', stage), core = $('.sync-core', stage), srcs = $$('.sync-src', stage), cards = $$('.sync-card', stage);
    const plan = $('.sync-plan', stage), rows = $$('.sp-row', plan), N = srcs.length;
    const h2A = $('.h2', hA), ledeA = $('.lede', hA), ctaA = $('.sync-cta', hA), avatar = $('.sp-head img', plan);

    const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
    const out3 = x => 1 - Math.pow(1 - x, 3);
    const io3 = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    const back = x => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
    const lerp = (a, b, t) => a + (b - a) * t;
    const px = v => v.toFixed(1) + 'px';

    // the timeline, 0 → 1 across the pinned scroll. Sources arrive at the bottom right and fill the ring anticlockwise
    const T = { ring: [0, .04], src0: .045, step: .074, pop: .03, swapOut: [.655, .69], swapIn: [.69, .725], gather: [.655, .77], spin: [.655, 1],
                plan: [.72, .82], row0: .765, rowStep: .03 };
    const angle0 = i => (45 - 45 * i) * Math.PI / 180;

    let G = null;
    function measure() {
      const W = stage.clientWidth, H = stage.clientHeight, mob = W < 761, small = mob && W < 350;
      const ts = mob ? (small ? 40 : 46) : 56, lh = mob ? (small ? 20 : 22) : 26;   // lh: room for the name under the lowest source
      const gk = mob ? 1.9 : 2.1;   // the core image's width against the ring's radius (a touch smaller on phones, so the top name stays clear of it)
      const hb = el => head.offsetTop + el.offsetTop + el.offsetHeight;
      let r0, cx0, cy0, cw, gapC, compact = false;
      [ledeA, ctaA].forEach(el => { el.style.opacity = el.style.transform = el.style.visibility = ''; }); core.style.opacity = '';
      stage.classList.remove('tight');
      if (mob) {
        cw = W - 32; cards.forEach(c => c.style.setProperty('--cw', cw + 'px'));
        // the ring gets what is left between the heading and the card. Where that is too little for the names to clear
        // their neighbours, the lede and button step aside as the ring opens; on the shortest screens the cards also drop their footers
        const fit = top => { const cardTop = H - Math.max(...cards.map(c => c.offsetHeight)) - 16, region = cardTop - 12 - top - lh;
                             return { top, region, r: region / 2 - ts / 2 - 2 }; };
        let f = fit(hb(hA) + 18);
        if (f.r < 90) {
          compact = true; f = fit(head.offsetTop + hA.offsetTop + h2A.offsetHeight + (small ? 12 : 18));
          if (f.r < 90) { stage.classList.add('tight'); f = fit(f.top); }
        }
        r0 = clamp(f.r, 62, W * .32); cx0 = W / 2; cy0 = f.top + f.region / 2; gapC = 0;
      } else {
        const top = hb(hA) + 30, avail = H - top - 30 - lh;
        r0 = clamp(Math.min(avail / 2 - ts / 2 - 4, W * .125), 96, 172); cx0 = W / 2; cy0 = top + avail / 2;
        gapC = Math.max(44, W * .035);
        cw = clamp(W / 2 - r0 - ts / 2 - gapC - 28, 240, 340); cards.forEach(c => c.style.setProperty('--cw', cw + 'px'));
      }
      const ch = cards.map(c => c.offsetHeight);
      // the closing layout: Orb and its ring beside the plan (above it on phones)
      const pw = mob ? W - 32 : Math.min(440, W * .37);
      plan.style.setProperty('--pw', pw + 'px');
      const ph = plan.offsetHeight;
      let r1, cx1, cy1, plx, ply, ps = 1, fold = false;
      if (mob) {
        plx = 16; ply = H - ph - 16;
        const gTop = hb(hB) + 12;
        // the narrowest phones: the plan is taller than the room under its heading, so it scales down to fit
        if (ply < gTop) { ps = Math.max(.75, (H - 16 - gTop) / ph); plx = (W - pw * ps) / 2; ply = gTop; }
        const gap = ply - gTop, fits = gap / 2 - ts * .4 - 6;
        r1 = clamp(fits, 34, Math.min(W * .2, 80)); cx1 = W / 2; cy1 = gTop + gap / 2;
        if (fits < 52) {
          // no room above the plan for a ring: the sources fold into Orb, and Orb shrinks into its own picture at the top of the plan
          fold = true; r1 = avatar.offsetWidth * ps / gk;   // the core is gk × r wide, so this lands it on the picture, same size
          cx1 = plx + (avatar.offsetLeft + avatar.offsetWidth / 2) * ps; cy1 = ply + (avatar.offsetTop + avatar.offsetHeight / 2) * ps;
        }
      } else {
        r1 = Math.min(r0 * .88, 150);
        const gap = Math.max(64, W * .06), comp = 2 * r1 + ts + gap + pw;
        cx1 = (W - comp) / 2 + r1 + ts / 2; cy1 = cy0;
        // short screens: the plan shrinks a little rather than run into the heading
        const room = H - 20 - (hb(hB) + 22); ps = Math.min(1, room / ph);
        plx = cx1 + r1 + ts / 2 + gap; ply = Math.max(hb(hB) + 22, Math.min(cy1 - ph * ps / 2, H - ph * ps - 20));
      }
      stage.style.setProperty('--ts', ts + 'px'); stage.style.setProperty('--r', r0 + 'px');
      core.style.setProperty('--gd', (r0 * gk).toFixed(1) + 'px');   // the sphere itself fills about half the ring
      G = { H, mob, ts, r0, cx0, cy0, cw, ch, gapC, top: hb(hA) + 16, r1, cx1, cy1, plx, ply, ps, compact, fold };
    }

    function frame(p) {
      if (!G) measure();
      const { H, mob, ts, r0, cx0, cy0, cw, ch, gapC, top, r1, cx1, cy1, plx, ply, ps, compact, fold } = G;
      const g = io3(seg(p, ...T.gather));
      const cx = lerp(cx0, cx1, g), cy = lerp(cy0, cy1, g), r = lerp(r0, r1, g), k = r / r0;

      // the heading hands over once every source is in
      const ho = seg(p, ...T.swapOut), hi = out3(seg(p, ...T.swapIn));
      hA.style.opacity = (1 - ho).toFixed(3); hA.style.transform = `translateY(${(-12 * ho).toFixed(1)}px)`;
      hB.style.opacity = hi.toFixed(3); hB.style.transform = `translateY(${(12 * (1 - hi)).toFixed(1)}px)`;
      const second = p >= T.swapIn[0];
      if (hA.inert !== second) { hA.inert = second; hB.inert = !second; }

      // short phones: the lede and button step aside first, and the ring opens in their place
      if (compact) {
        const q = seg(p, .004, .03);
        [ledeA, ctaA].forEach(el => { el.style.opacity = (1 - q).toFixed(3); el.style.transform = q ? `translateY(${(-8 * q).toFixed(1)}px)` : ''; });
        ctaA.style.visibility = q >= 1 ? 'hidden' : '';
      }

      // the ring opens round Orb, then everything gathers toward the plan (folding away into it where there is no room)
      const ra = out3(seg(p, ...(compact ? [.024, .054] : T.ring)));
      const fr = fold ? 1 - seg(g, .2, .8) : 1, fs = fold ? 1 - seg(g, .3, .8) : 1;
      ring.style.opacity = (ra * fr).toFixed(3);
      if (compact) core.style.opacity = ra.toFixed(3);   // Orb comes in with its ring, once the lede has gone
      ring.style.transform = `translate(${px(cx)}, ${px(cy)}) scale(${((.72 + .28 * ra) * k).toFixed(4)})`;
      core.style.transform = `translate(${px(cx)}, ${px(cy)}) scale(${k.toFixed(4)})`;

      const spin = seg(p, ...T.spin) * 32 * Math.PI / 180;
      srcs.forEach((li, i) => {
        const a0 = T.src0 + i * T.step, next = i < N - 1 ? a0 + T.step : T.swapOut[0];
        const app = seg(p, a0, a0 + T.pop);
        // newest source: full size with its card; the ones before it settle back, quieter
        // (one card at a time: the old one is gone before the next fades in)
        const v = out3(seg(p, a0 + .004, a0 + .024)) * (1 - seg(p, next - .014, next + .001));
        const ang = angle0(i) + spin, x = cx + r * Math.cos(ang), y = cy + r * Math.sin(ang);
        const sc = (.3 + .7 * back(app)) * lerp(mob ? .8 : .76, 1, v) * (1 - .06 * g) * (fold ? lerp(1, .4, g) : 1);
        li.style.opacity = (Math.min(1, app * 1.8) * fs).toFixed(3);
        li.style.transform = `translate(${px(x)}, ${px(y)})`;
        li.style.setProperty('--s', sc.toFixed(4));
        // every source keeps its name under it, so the ring reads on its own (on phones the names step aside once it shrinks)
        li.style.setProperty('--lo', (seg(app, .45, 1) * lerp(.62, 1, Math.max(v, seg(p, ...T.swapOut))) * (mob ? 1 - clamp(g * 2.2, 0, 1) : 1)).toFixed(3));
        li.style.setProperty('--a', v.toFixed(3));
        li.style.setProperty('--io', lerp(.42, 1, Math.max(v, seg(p, ...T.swapOut))).toFixed(3));

        const card = cards[i];
        if (v <= 0) { if (card.style.visibility !== 'hidden') { card.style.visibility = 'hidden'; card.style.opacity = 0; } return; }
        card.style.visibility = 'visible'; card.style.opacity = v.toFixed(3);
        let cxp, cyp;
        if (mob) { cxp = 16; cyp = H - ch[i] - 16 + 14 * (1 - v); }
        else {
          // beside the ring, on the side its source landed (top and bottom ones go right), level with it
          const right = Math.cos(angle0(i)) > -.2, edge = r + ts / 2 + gapC;
          cxp = right ? cx + edge + 14 * (1 - v) : cx - edge - cw - 14 * (1 - v);
          cyp = clamp(y - ch[i] / 2, top, H - ch[i] - 20);
        }
        card.style.transform = `translate(${px(cxp)}, ${px(cyp)}) scale(${(.96 + .04 * v).toFixed(4)})`;
      });

      // the plan slides out beside Orb, its steps one after another
      const lead = fold ? .035 : 0;   // where everything folds away, the plan comes in a little earlier so the screen is never empty
      const pl = out3(seg(p, T.plan[0] - lead, T.plan[1] - lead));
      plan.style.opacity = pl.toFixed(3); plan.style.pointerEvents = pl > .9 ? 'auto' : 'none';
      plan.style.filter = pl < 1 ? `blur(${(8 * (1 - pl)).toFixed(2)}px)` : '';
      plan.style.transform = mob ? `translate(${px(plx)}, ${px(ply + 40 * (1 - pl))}) scale(${ps.toFixed(4)})` : `translate(${px(plx + 56 * (1 - pl))}, ${px(ply)}) scale(${ps.toFixed(4)})`;
      rows.forEach((row, j) => {
        const a = T.row0 - lead + j * T.rowStep, w = out3(seg(p, a, a + .06));
        row.style.opacity = w.toFixed(3); row.style.transform = `translateY(${(12 * (1 - w)).toFixed(1)}px)`;
      });
    }

    const progress = () => { const b = track.getBoundingClientRect(); return clamp(-b.top / (b.height - innerHeight), 0, 1); };
    let vis = false, last = -1;
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { rootMargin: '300px 0px' }).observe(track);
    (function loop() {
      requestAnimationFrame(loop);
      if (!vis) return;
      const p = reduce ? 1 : progress();
      if (p !== last || !G) { last = p; frame(p); }
    })();
    addEventListener('resize', () => { G = null; last = -1; });
    if (document.fonts) document.fonts.ready.then(() => { G = null; last = -1; });
  })();

  /* ---------- typed message ---------- */
  function typeOut(card) {
    const t = $('.typed', card); if (!t || t.dataset.go) return; t.dataset.go = 1;
    const full = t.dataset.text; if (reduce) { t.textContent = full; t.classList.add('done'); return; }
    let i = 0; const tick = () => { t.textContent = full.slice(0, ++i); if (i < full.length) setTimeout(tick, 26); else t.classList.add('done'); }; tick();
  }

  /* ---------- assess: one card — track the movement, build the plans, train ---------- */
  const asCard = $('.as-card'), asStage = $('.as-stage', asCard), asVideo = $('.as-video', asCard), asSvg = $('.as-pose', asCard);
  const asAngle = $('.as-angle', asCard), asAngleV = $('.as-angle b', asCard), asSteps = $$('.as-step');
  const asRows1 = $$('.as-u1 .as-row', asCard), asProg = $('.as-u1 .as-prog', asCard);
  // what he does in the movement clip (seconds), read from the tracked pose
  const MOVES = [[3.1, 6.65], [6.65, 9.8], [9.8, 99]];
  // joints: nose, shoulders, elbows, wrists, hips, knees, ankles, feet
  const BONES = [[1, 2], [1, 3], [3, 5], [2, 4], [4, 6], [1, 7], [2, 8], [7, 8], [7, 9], [9, 11], [8, 10], [10, 12], [11, 13], [12, 14]];
  const NS2 = 'http://www.w3.org/2000/svg';
  const mk2 = (g, tag) => { const e = document.createElementNS(NS2, tag); g.appendChild(e); return e; };
  const gU = $('.bones-u', asSvg), gB = $('.bones', asSvg), gJ = $('.joints', asSvg);
  const bonesU = BONES.map(() => mk2(gU, 'line')), bonesB = BONES.map(() => mk2(gB, 'line'));
  const jointsC = Array.from({ length: 13 }, () => { const c = mk2(gJ, 'circle'); c.setAttribute('r', 6); return c; });
  let POSE = null, asPh = -1, asLastNow = performance.now(), asQ = 0;
  fetch('assets/assess-pose.json').then(r => r.json()).then(d => { POSE = d; drawPose(); }).catch(() => {});

  function angleAt(f, a, b, c) {
    const ax = f[a * 2] - f[b * 2], ay = (f[a * 2 + 1] - f[b * 2 + 1]) * 810 / 720, cx = f[c * 2] - f[b * 2], cy = (f[c * 2 + 1] - f[b * 2 + 1]) * 810 / 720;
    return Math.round(Math.acos(clamp((ax * cx + ay * cy) / (Math.hypot(ax, ay) * Math.hypot(cx, cy) || 1), -1, 1)) * 180 / Math.PI);
  }
  function drawPose() {
    if (!POSE) return;
    const t = asVideo.currentTime || 0, f = POSE.f[Math.min(POSE.f.length - 1, Math.round(t * POSE.fps))];
    const X = i => f[i * 2] * 720, Y = i => f[i * 2 + 1] * 810;
    BONES.forEach(([a, b], k) => [bonesU[k], bonesB[k]].forEach(l => { l.setAttribute('x1', X(a)); l.setAttribute('y1', Y(a)); l.setAttribute('x2', X(b)); l.setAttribute('y2', Y(b)); }));
    jointsC.forEach((c, k) => { c.setAttribute('cx', X(k + 1)); c.setAttribute('cy', Y(k + 1)); });
    // live knee angle, pinned beside whichever knee is bending more
    const kl = angleAt(f, 7, 9, 11), kr = angleAt(f, 8, 10, 12), k = kl <= kr ? 9 : 10;
    asAngleV.textContent = Math.min(kl, kr) + '°';
    const w = asStage.clientWidth, h = asStage.clientHeight, s = Math.max(w / 720, h / 810), ox = (w - 720 * s) / 2, oy = (h - 810 * s) / 2;
    asAngle.style.transform = `translate(${(ox + X(k) * s + 18).toFixed(1)}px, ${(oy + Y(k) * s - 14).toFixed(1)}px)`;
    let m = -1; MOVES.forEach(([a, b], i) => { if (t >= a && t < b) m = i; });
    asRows1.forEach((r, i) => { r.classList.toggle('on', i === m); r.classList.toggle('done', m > i); });
    asProg.style.setProperty('--p', (t / 12).toFixed(3));
  }

  /* moment 2: assessment complete → first-week questions → Orb builds → workout plan → meal plan */
  const asGen = $('.as-gen', asCard), asGlow = $('.as-glow', asGen), asStatus = $('.as-status', asGen), asStatusTx = $('.tx', asStatus);
  const phA = $('.as-phone.pa', asGen);
  // one phone, one screen at a time; the screens are stacked first-on-top and each fades away to show the next.
  // it plays on a clock (GEN_DUR), loops after a short hold on the meal plan, and the phone dips out and back in at the loop
  const SCR = ['summary', 'focus', 'equipment', 'days', 'building', 'workout', 'meal'].map(k => $(`.as-scr img[data-s="${k}"]`, phA));
  const STAT = [['Assessment complete', 'done'], ['Setting up your first week', 'busy'], ['Setting up your first week', 'busy'], ['Setting up your first week', 'busy'],
                ['Orb is building your plan', 'busy'], ['AI Workout Plan ready', 'done'], ['AI meal plan ready', 'done']];
  // how far each long screen scrolls inside the phone (share of its own height)
  const SMAX = [.2, 0, 0, 0, 0, 1 - (600 / 1905) / (1606 / 3494), 1 - (600 / 2303) / (1606 / 3494)];
  const NS7 = SCR.length, SLOT = 1 / NS7, WIN = .05;
  let genK = -1;
  const gsub = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
  const gease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  const GEN_DUR = 16, GEN_LOOP = 18.5;                                  // seconds: the screens, then the whole loop
  function genFrame(qq) {
    const q = Math.min(qq, 1); asQ = q;
    SCR.forEach((im, i) => {
      const b = i * SLOT, out = i < NS7 - 1 ? gease(gsub(q, b + SLOT - WIN, b + SLOT + WIN)) : 0;
      const sp = gease(gsub(q, b + WIN, b + SLOT - WIN)) * SMAX[i] * 100;
      im.style.zIndex = NS7 - i;
      im.style.opacity = (1 - out).toFixed(3);
      im.style.transform = `translateY(${(-sp).toFixed(2)}%)`;
    });
    const k = clamp(Math.floor(q / SLOT), 0, NS7 - 1);
    if (k !== genK) {
      genK = k; const [line, state] = STAT[k];
      if (asStatusTx.textContent !== line) { asStatusTx.textContent = line; asStatusTx.classList.remove('flip'); void asStatusTx.offsetWidth; asStatusTx.classList.add('flip'); }
      asStatus.classList.toggle('busy', state === 'busy'); asStatus.classList.toggle('done', false); void asStatus.offsetWidth; asStatus.classList.toggle('done', state === 'done');
      asGen.classList.toggle('building', k === 4);
    }
    // Orb's glow swells through the building screen
    asGlow.style.setProperty('--gw', (gsub(q, 4 * SLOT - WIN, 4 * SLOT + WIN) * (1 - gsub(q, 5 * SLOT - WIN, 5 * SLOT + WIN))).toFixed(3));
    const rise = gease(gsub(q, 0, .05));
    const fall = gsub(qq, GEN_LOOP / GEN_DUR - .035, GEN_LOOP / GEN_DUR), v = rise * (1 - fall);
    phA.style.opacity = v.toFixed(3); phA.style.transform = `translateY(${((1 - rise) * 8 + fall * 4).toFixed(2)}%)`;
  }

  /* moment 3: the training clip, with glass graphics timed to what he does */
  const asTrain = $('.as-train', asCard), tVideo = $('.as-tvideo', asTrain);
  const tpStart = $('.tp-start', asTrain), tpEx = $('.tp-ex', asTrain), tpTiles = $('.tp-tiles', asTrain), tpReps = $('.tp-reps', asTrain), tpTime = $('.tp-time', asTrain);
  const tpCoach = $('.tp-coach', asTrain), tpType = $('.tp-type', asTrain), tpDone = $('.tp-done', asTrain);
  const PRESS = [4.3, 7.45, 10.8];                                       // arms fully up, from the tracked pose
  const COACH = 'Smooth press. Keep your core tight.';
  let tpRep = -1;
  function trainFrame() {
    const t = tVideo.currentTime || 0;
    tpStart.classList.toggle('on', t < 2.4); tpStart.classList.toggle('press', t > 1.3 && t < 2.4);
    const live = t >= 2.4 && t < 12.9;
    tpEx.classList.toggle('on', t >= 2.4); tpTiles.classList.toggle('on', t >= 2.4);
    const reps = PRESS.filter(x => t >= x).length;
    if (reps !== tpRep) { tpRep = reps; tpReps.textContent = reps; if (reps) { tpReps.classList.remove('bump'); void tpReps.offsetWidth; tpReps.classList.add('bump'); } }
    const sec = Math.max(0, Math.floor(t - 1.4)); tpTime.textContent = `0:${String(sec).padStart(2, '0')}`;
    const ct = t >= 5.2 && t < 9.6; tpCoach.classList.toggle('on', ct && live);
    tpType.textContent = ct ? COACH.slice(0, Math.round(clamp((t - 5.5) / 1.6, 0, 1) * COACH.length)) : '';
    tpDone.classList.toggle('on', t >= 12.9);
  }

  // each video runs only while it is the thing on screen
  function playIf(v, play) {
    if (reduce) return;
    if (play && v.paused) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    if (!play && !v.paused) v.pause();
  }
  // a player: each step plays once, its bar fills, then the next one starts; after Train it goes back to the Movement Test.
  // it only plays while the card is on screen, and the pause button holds it.
  const asNow = $('.as-now'), asK = $('.as-k b', asNow), asT = $('.as-t', asNow), asD = $('.as-d', asNow), asPP = $('.as-pp');
  const AS_TXT = [
    ['Start with Movement Test', 'Gain a deeper understanding of how your body moves through a series of functional movement assessments.'],
    ['Get your workout and meal plan', 'Your AI Workout Plan and AI meal plan, shaped around your level, time, equipment, goals and food preferences.'],
    ['Train with your plan', 'Follow your workouts at home with real-time movement guidance and rep counting through your phone camera.']
  ];
  let asEl = 0, asPaused = false;
  function setPhase(ph) {
    ph = mod(ph, 3); if (ph === asPh) return;
    const first = asPh === -1;
    asPh = ph; asCard.dataset.ph = ph; asEl = 0; asSteps.forEach((b, i) => b.classList.toggle('on', i === ph));
    if (ph === 2 && tVideo.readyState < 2) tVideo.preload = 'auto';
    try { if (ph === 0) asVideo.currentTime = 0; if (ph === 2) tVideo.currentTime = 0; } catch (e) {}
    if (ph !== 1) genFrame(0);
    asK.textContent = ph + 1; asT.textContent = AS_TXT[ph][0]; asD.textContent = AS_TXT[ph][1];
    if (!first) { asNow.classList.remove('swap'); void asNow.offsetWidth; asNow.classList.add('swap'); }
  }
  // how far the current step has played (0–1), and whether it is finished
  function asProgress() {
    if (asPh === 1) return asEl / GEN_LOOP;
    const v = asPh === 0 ? asVideo : tVideo;
    return v.duration ? (v.ended ? 1 : v.currentTime / v.duration) : 0;
  }
  function asLoop(now) {
    requestAnimationFrame(asLoop);
    const dt = Math.min(64, now - asLastNow); asLastNow = now;
    const r = asCard.getBoundingClientRect(), vis = r.bottom > 0 && r.top < innerHeight;
    const playing = vis && !asPaused && !reduce;
    if (playing && asPh === 1) asEl += dt / 1000;
    if (asPh === 1) genFrame(reduce ? 1 : asEl / GEN_DUR);
    const f = clamp(asProgress(), 0, 1);
    asSteps.forEach((b, i) => b.querySelector('.as-line').style.setProperty('--f', i < asPh ? 1 : i === asPh ? f.toFixed(3) : 0));
    if (playing && f >= .999) setPhase(asPh + 1);
    playIf(asVideo, playing && asPh === 0); playIf(tVideo, playing && asPh === 2);
    if (vis && asPh === 0) drawPose();
    if (vis && asPh === 2) trainFrame();
  }
  genFrame(0); setPhase(0); requestAnimationFrame(asLoop);
  asVideo.addEventListener('seeked', drawPose); asVideo.addEventListener('loadeddata', drawPose);
  asSteps.forEach((b, i) => b.addEventListener('click', () => { asPh = -2; setPhase(i); }));
  $('.as-prev').addEventListener('click', () => { const k = asPh; asPh = -2; setPhase(k - 1); });
  $('.as-next').addEventListener('click', () => { const k = asPh; asPh = -2; setPhase(k + 1); });
  asPP.addEventListener('click', () => {
    asPaused = !asPaused;
    asPP.setAttribute('aria-label', asPaused ? 'Play' : 'Pause');
    asPP.innerHTML = `<i class="i fi ${asPaused ? 'fi-sr-play' : 'fi-sr-pause'}" aria-hidden="true"></i>`;
  });
  addEventListener('resize', drawPose);

  /* ---------- log: the "Orb Live" phone — plays by itself, and visitors can try it ---------- */
  const lvPhone = $('.lv-phone'), lvChat = $('.lv-chat', lvPhone), lvBtns = $$('.lv-btn', lvPhone), lvStep = lvPhone.closest('.step');
  const LV_LANGS = [['English', 'Had an orange as a snack'], ['Malayalam', 'ഒരു ഓറഞ്ച് സ്നാക്കായി കഴിച്ചു'], ['Hindi', 'स्नैक में एक संतरा खाया'], ['Tamil', 'ஸ்நாக்காக ஒரு ஆரஞ்சு சாப்பிட்டேன்']];
  const graphemes = s => (window.Intl && Intl.Segmenter) ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s)].map(x => x.segment) : s.split(' ').map((w, i, a) => w + (i < a.length - 1 ? ' ' : ''));
  let lvToken = 0, lvLang = 0, lvMode = 0, lvUser = 0, lvBusy = false, lvIdleSince = performance.now();
  const lvWait = (ms, my) => new Promise(res => setTimeout(() => res(my === lvToken), reduce ? Math.min(ms, 60) : ms));
  const lvAdd = html => { const d = document.createElement('div'); d.innerHTML = html.trim(); const el = d.firstChild; lvChat.appendChild(el); return el; };
  async function lvType(el, text, my, speed = 34) {
    const g = graphemes(text);
    for (let i = 1; i <= g.length; i++) { if (my !== lvToken) return false; el.textContent = g.slice(0, i).join(''); if (!reduce) await new Promise(r => setTimeout(r, speed)); }
    return my === lvToken;
  }
  function lvReset() { lvChat.textContent = ''; lvPhone.classList.remove('listening'); lvBtns.forEach(b => b.classList.remove('on')); }
  async function lvOrbSays(html, my) {
    const t = lvAdd(`<div class="lv-m lv-orb"><img src="assets/meet-orb.webp" alt=""><div class="lv-b"><div class="lv-dots"><i></i><i></i><i></i></div></div></div>`);
    if (!(await lvWait(900, my))) return null;
    $('.lv-b', t).innerHTML = html; return t;
  }
  async function lvRun(mode, byUser) {
    const my = ++lvToken; lvBusy = true; lvReset();
    lvPhone.dataset.state = 'live'; lvBtns.forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
    if (mode === 'photo') {
      // the photo flow uses the product's own WhatsApp example
      lvAdd(`<div class="lv-m lv-photo"><img src="assets/lv-bowl.webp" alt="A bowl of salad and vegetables" width="360" height="456"><span class="lv-you">Lunch</span></div>`);
      if (!(await lvWait(900, my))) return;
      if (!(await lvOrbSays('Meal saved: veg bowl, about 600 kcal. Good protein and fibre.', my))) return;
      if (!(await lvWait(900, my))) return;
      lvAdd(`<div class="lv-m lv-rec"><span class="ic">${svg('check')}</span><span><b>Lunch logged</b><small>Veg bowl · 600 kcal</small></span></div>`);
    } else {
      let text = LV_LANGS[0][1];
      if (mode === 'voice') {
        const [lang, said] = LV_LANGS[lvLang % LV_LANGS.length]; lvLang++; text = said;
        lvPhone.classList.add('listening');
        lvAdd(`<span class="lv-lang">${lang}</span>`);
        const b = lvAdd(`<div class="lv-m lv-you"><div class="lv-voice">${svg('mic')}<span class="lv-wave">${Array.from({ length: 16 }, (_, j) => `<i style="height:${30 + Math.abs(Math.sin(j * 1.7)) * 70}%;animation-delay:${-j * .07}s"></i>`).join('')}</span><span class="lv-dur">0:03</span></div><span class="lv-tx"></span></div>`);
        if (!(await lvWait(1100, my))) return;
        if (!(await lvType($('.lv-tx', b), said, my, 42))) return;
        lvPhone.classList.remove('listening');
      } else {
        const b = lvAdd(`<div class="lv-m lv-you"><span class="lv-tx"></span></div>`);
        if (!(await lvType($('.lv-tx', b), text, my, 38))) return;
      }
      if (!(await lvWait(500, my))) return;
      const ask = await lvOrbSays(`Just to confirm, when did you have this?<div class="lv-chips"><button class="lv-chip" type="button">Now</button><button class="lv-chip" type="button">Around lunch</button><button class="lv-chip" type="button">Another time</button></div>`, my);
      if (!ask) return;
      // wait for the visitor's answer; if this is the autoplay, pick "Now"
      const chips = $$('.lv-chip', ask);
      const picked = await new Promise(res => {
        chips.forEach(c => c.addEventListener('click', () => res(c), { once: true }));
        setTimeout(() => res(chips[0]), byUser ? 9000 : 2300);
      });
      if (my !== lvToken) return;
      picked.classList.add('sel'); chips.forEach(c => { c.disabled = true; });
      if (!(await lvWait(500, my))) return;
      lvAdd(`<div class="lv-m lv-you">${picked.textContent}</div>`);
      if (!(await lvWait(700, my))) return;
      lvAdd(`<div class="lv-m lv-rec"><span class="ic">${svg('check')}</span><span><b>Record updated</b><small>Snack · Orange · 125 kcal</small></span></div>`);
    }
    if (!(await lvWait(byUser ? 6000 : 3200, my))) return;
    lvReset(); lvPhone.dataset.state = 'idle'; lvBusy = false; lvIdleSince = performance.now();
  }
  lvBtns.forEach(b => b.addEventListener('click', () => { lvUser = performance.now(); lvRun(b.dataset.mode, true); }));

  // autoplay: when the phone is on screen and nobody has touched it for a while, run the next demo
  const LV_ORDER = ['voice', 'photo', 'text'];
  function lvLoop(now) {
    requestAnimationFrame(lvLoop);
    const r = lvPhone.getBoundingClientRect(), vis = r.bottom > 0 && r.top < innerHeight && getComputedStyle(lvStep).visibility !== 'hidden';
    if (!vis) { if (lvBusy && !lvUser) { lvToken++; lvReset(); lvPhone.dataset.state = 'idle'; lvBusy = false; } lvIdleSince = now; return; }
    if (reduce || lvBusy) return;
    if (now - lvIdleSince > 2400 && now - lvUser > 8000) { lvUser = 0; lvRun(LV_ORDER[lvMode++ % LV_ORDER.length], false); }
  }
  requestAnimationFrame(lvLoop);

  /* ---------- adapt: Orb re-plans the day, in the same phone ---------- */
  const adPhone = $('.ad-phone'), adChat = $('.ad-chat', adPhone), adStep = adPhone.closest('.step');
  const adPrompts = $$('.ad-prompt', adPhone), adInput = $('.ad-input', adPhone), adField = $('.ad-field', adPhone);
  let adToken = 0, adBusy = false, adUser = 0, adNext = 0, adIdleSince = performance.now();
  const adWait = (ms, my) => new Promise(res => setTimeout(() => res(my === adToken), reduce ? Math.min(ms, 60) : ms));
  const adAdd = html => { const d = document.createElement('div'); d.innerHTML = html.trim(); const el = d.firstChild; adChat.appendChild(el); return el; };
  const orbCard = html => adAdd(`<div class="lv-m lv-orb"><div class="lv-b">${html}</div></div>`);
  const youSay = t => adAdd(`<div class="lv-m lv-you">${t}</div>`);
  async function adSend(text, my) {                                       // type into the field, then send
    adField.classList.add('typing'); adInput.classList.add('ready');
    const g = graphemes(text);
    for (let i = 1; i <= g.length; i++) { if (my !== adToken) return false; adField.textContent = g.slice(0, i).join(''); if (!reduce) await new Promise(r => setTimeout(r, 28)); }
    if (!(await adWait(350, my))) return false;
    adField.textContent = 'Message Orb'; adField.classList.remove('typing'); adInput.classList.remove('ready');
    youSay(text); return true;
  }
  async function adWork(title, sub, ms, my) {                            // "Connected 7 health signals" while Orb works
    const n = adAdd(`<div class="lv-m ap-note working"><b>${title}</b><small>${sub}</small></div>`);
    if (!(await adWait(ms, my))) return false;
    n.classList.remove('working'); return true;
  }
  const FLOWS = {
    async meeting(my, byUser) {
      if (!(await adSend('A meeting just came up. I can’t do the full workout today.', my))) return;
      if (!(await adWork('Checked today’s plan', 'Worked across your plan in 1.4s', 1300, my))) return;
      const ask = orbCard(`No problem. Want a shorter 15-minute session tonight, or move it to tomorrow?<div class="lv-chips"><button class="lv-chip" type="button" data-c="short">Make it 15 min</button><button class="lv-chip" type="button" data-c="move">Move to tomorrow</button></div>`);
      const chips = $$('.lv-chip', ask);
      const picked = await new Promise(res => { chips.forEach(c => c.addEventListener('click', () => res(c), { once: true })); setTimeout(() => res(chips[0]), byUser ? 9000 : 2600); });
      if (my !== adToken) return;
      picked.classList.add('sel'); chips.forEach(c => { c.disabled = true; });
      if (!(await adWait(450, my))) return;
      youSay(picked.textContent);
      if (!(await adWork('Planning', 'Worked across your plan in 0.9s', 1100, my))) return;
      if (picked.dataset.c === 'short') orbCard(`Done. Tonight is now a 15-minute session, and your week still has 3 workout days.<span class="ap-plan"><i>✓</i>Today · 15 min</span>`);
      else orbCard(`Done. Today becomes a rest day and the session moves to tomorrow.<span class="ap-plan"><i>✓</i>Tomorrow · Full body · 25 min</span>`);
    },
    async sleep(my) {
      orbCard('Good morning. Your sleep was 1 hour lower than usual and your resting heart rate is slightly elevated.');
      if (!(await adWait(1200, my))) return;
      if (!(await adSend('What could be causing it?', my))) return;
      if (!(await adWork('Connected 7 health signals', 'Worked across your health data in 3.2s', 1500, my))) return;
      orbCard('Late dinner and low recovery yesterday are the most likely reasons.');
      if (!(await adWait(1300, my))) return;
      if (!(await adSend('What should I do today?', my))) return;
      if (!(await adWork('Planning', 'Worked across your health data in 3.2s', 1400, my))) return;
      orbCard('Try a lighter workout, 2.5 L of water and finish dinner before 8:30 PM.');
    }
  };
  async function adRun(flow, byUser) {
    const my = ++adToken; adBusy = true; adChat.textContent = '';
    adField.textContent = 'Message Orb'; adField.classList.remove('typing'); adInput.classList.remove('ready');
    adPrompts.forEach(p => p.classList.toggle('on', p.dataset.flow === flow));
    await FLOWS[flow](my, byUser);
    if (my !== adToken) return;
    await adWait(byUser ? 7000 : 3600, my);
    if (my !== adToken) return;
    adBusy = false; adIdleSince = performance.now(); adPrompts.forEach(p => p.classList.remove('on'));
  }
  adPrompts.forEach(p => p.addEventListener('click', () => { adUser = performance.now(); adRun(p.dataset.flow, true); }));
  function adLoop(now) {
    requestAnimationFrame(adLoop);
    const r = adPhone.getBoundingClientRect(), vis = r.bottom > 0 && r.top < innerHeight && getComputedStyle(adStep).visibility !== 'hidden';
    if (!vis) { if (adBusy && now - adUser > 8000) { adToken++; adBusy = false; } adIdleSince = now; return; }
    if (reduce || adBusy) return;
    if (now - adIdleSince > 900 && now - adUser > 8000) { adRun(['meeting', 'sleep'][adNext++ % 2], false); }
  }
  requestAnimationFrame(adLoop);

  /* ---------- follow-up: a deck of four cards — feedback → memory → next step → expert, scrubbed by scroll ---------- */
  const fuStep = $('.s-fu'), fuScene = $('.fu-scene', fuStep), fuCards = $$('.fx-card', fuStep);
  const fuSts = $$('.fu-st', fuStep), fuOpts = $$('.fu-opt', fuStep), fuCs = $$('.fu-c', fuStep), fuMins = $$('.fx-m', fuStep);
  const fuTypes = {}; $$('.fu-type', fuStep).forEach(el => { fuTypes[el.dataset.t] = el; });
  const fxLoad = $('.fx-load', fuStep), fxProg = $('.fx-prog', fuStep), fxNew = $('.fx-mem li.new', fuStep), fxDays = $('.fx-days', fuStep);
  // what Orb hears, remembers and proposes, for each answer to "How did today's workout feel?"
  const FU = {
    long:  { note: 'Felt long for a workday',          mem: 'Shorter sessions fit your busy weekdays', ask: 'Shorter weekday sessions?', yes: 'Shorter',   to: 15 },
    right: { note: 'Good pace, I can keep this up',    mem: 'This session length works for you',      ask: 'Keep this plan?',            yes: 'Keep it',   to: 25 },
    easy:  { note: 'Felt easy, I could do a bit more', mem: 'You’re ready for a little more',      ask: 'A little more next week?',  yes: 'Add 5 min', to: 30 }
  };
  let fuChoice = 'long', fuUserChoice = false, fuT = 0, fuS = 0, fuAuto = 0, fuLast = performance.now(), fuLp = 0;
  const fsub = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
  const fease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  function fuType(key, text, p) {                                        // a line that writes itself as you scroll
    const el = fuTypes[key]; if (!el) return; const g = graphemes(text), n = Math.round(p * g.length);
    el.textContent = g.slice(0, n).join(''); el.style.setProperty('--car', p > 0 && p < 1 ? 1 : 0);
  }
  function fuApplyChoice() {
    const c = FU[fuChoice];
    fuOpts.forEach(o => o.classList.toggle('sel', o.dataset.v === fuChoice));
    $('.fu-ask', fuStep).textContent = c.ask; $('.fu-c[data-c="yes"]', fuStep).textContent = c.yes;
  }
  function fuFrame(t) {                                                  // t runs 0 → 4 across the four moments
    const k = Math.min(3, Math.floor(t)), f = t - k, c = FU[fuChoice];
    const pos = Math.min(3, k + fease(fsub(f, .8, 1)));                  // each card holds, then the deck moves on
    // the deck: the front card lifts away, the ones behind step forward
    // (phones: the cards behind are blank, opaque paper peeking below the front one, so no text shows through)
    const phone = !desktop.matches;
    fuCards.forEach((card, i) => {
      const d = i - pos;
      let y, s, o, v = 0;
      if (d < 0) { y = d * 46; s = 1 + d * .04; o = clamp(1 + d * 2.2, 0, 1); if (phone) v = clamp(-d * 4, 0, 1); }
      else if (phone) { y = d * 24; s = 1 - d * .045; o = clamp((2.6 - d) / .4, 0, 1); v = clamp(d * 3, 0, 1); }
      else { y = d * 16; s = 1 - d * .05; o = d > 2.2 ? 0 : 1 - d * .28; }
      card.style.setProperty('--veil', v.toFixed(3));
      card.style.transform = `translateY(${y.toFixed(1)}px) scale(${s.toFixed(3)})`;
      card.style.opacity = o.toFixed(3); card.style.zIndex = 10 - i;
      card.style.pointerEvents = Math.abs(d) < .5 ? 'auto' : 'none';
    });
    fuSts.forEach((b, i) => { b.classList.toggle('on', i === k); b.querySelector('.fu-ln').style.setProperty('--f', i === k ? f.toFixed(3) : 0); });
    // 1 · feedback: an answer is picked, then the note types itself
    if (!fuUserChoice) fuOpts.forEach(o => o.classList.toggle('sel', o.dataset.v === fuChoice && (k > 0 || f > .14)));
    fuType('note', c.note, k > 0 ? 1 : fsub(f, .28, .72));
    // 2 · memory: loading, then the new line writes in and is saved
    const mk = k > 1 ? 1 : k < 1 ? 0 : f;
    fxProg.style.setProperty('--p', fsub(mk, .04, .36).toFixed(3));
    fxLoad.classList.toggle('gone', mk > .38);
    fuCards[1].classList.toggle('k1-loading', mk <= .38);
    fxNew.classList.toggle('in', mk > .38);
    fuType('mem', c.mem, fsub(mk, .42, .7));
    fxNew.classList.toggle('saved', mk > .74);
    // 3 · next step: minutes count to the new length, then the choice
    const m = k > 2 ? 1 : k < 2 ? 0 : fease(fsub(f, .12, .5)), mins = Math.round(25 + (c.to - 25) * m);
    fuMins.forEach(b => { b.textContent = mins; });
    fxDays.classList.toggle('changed', m >= 1 && c.to !== 25);
    fuCs.forEach(b => b.classList.toggle('press', b.dataset.c === 'yes' && k === 2 && f > .62 && f < .72));
    // 4 · expert: connecting, then connected
    fuCards[3].classList.toggle('connected', k === 3 ? f > .42 : k > 3);
  }
  // scroll sets a target; the frame loop eases toward it (phones play it on a timer)
  function fuSet(lp) { fuLp = lp; }
  function fuLoop(now) {
    requestAnimationFrame(fuLoop);
    const dt = Math.min(64, now - fuLast); fuLast = now;
    const r = fuScene.getBoundingClientRect(), vis = r.bottom > 0 && r.top < innerHeight && getComputedStyle(fuStep).visibility !== 'hidden';
    if (!vis) return;
    if (desktop.matches) fuT = fuLp * 4.2;
    else if (!reduce) { fuAuto += dt / 4600; fuT = fuAuto % 4.4; }
    else fuT = 3.6;
    fuS += (fuT - fuS) * (reduce ? 1 : 1 - Math.exp(-dt / 150));
    fuFrame(Math.min(4, fuS));
  }
  fuOpts.forEach(o => o.addEventListener('click', () => { fuChoice = o.dataset.v; fuUserChoice = true; fuApplyChoice(); }));
  fuSts.forEach((b, i) => b.addEventListener('click', () => {
    if (desktop.matches && typeof jumpToStep === 'function') jumpToStep(3, i / 4.2 + .02); else fuAuto = i + .02;
  }));
  fuApplyChoice(); fuFrame(0); requestAnimationFrame(fuLoop);

  /* ---------- eat: the AI diet plan and a meal logged from one photo. t runs 0 → 1: the brackets lock onto the plate,
     a line scans it and names each food, the meal is logged in one tap, then the day's plan fills up and rebalances ---------- */
  const eatStep = $('.s-eat');
  let eatLp = 0;
  if (eatStep) {
    const eatFrm = $('.eat-frame', eatStep), eatPlan = $('.eat-plan', eatStep);
    const eatBr = $('.eat-br', eatFrm), eatLine = $('.eat-line', eatFrm), eatWash = $('.eat-wash', eatFrm), eatSt = $('.eat-st', eatFrm);
    const eatTags = $$('.eat-tags li', eatFrm), eatMac = $$('.er-mac b', eatFrm), eatBtn = $('.er-btn', eatFrm);
    const epKcal = $('.ep-kcal', eatPlan), epProt = $('.ep-prot', eatPlan), epKb = $('.ep-kb', eatPlan), epPb = $('.ep-pb', eatPlan);
    // the plate in the photo's own 1200 × 1600 frame: where the brackets start, and where they lock on
    const EB0 = [36, 236, 1164, 1530], EB1 = [84, 378, 1093, 1384];
    const tagY = eatTags.map(li => +li.style.getPropertyValue('--y') * 16);
    const setText = (el, v) => { if (el.textContent !== v) el.textContent = v; };
    const fmt = n => n.toLocaleString('en-IN');
    let eatT = 0, eatS = 0, eatAuto = 0, eatLast = performance.now();

    function eatDraw(t) {
      // 1 · find the plate
      const lock = fease(fsub(t, .02, .14));
      const [x0, y0, x1, y1] = EB0.map((v, i) => v + (EB1[i] - v) * lock);
      const L = Math.min(118, (x1 - x0) * .16), r = 26;
      eatBr.setAttribute('d',
        `M${x0},${y0 + L} V${y0 + r} Q${x0},${y0} ${x0 + r},${y0} H${x0 + L} M${x1 - L},${y0} H${x1 - r} Q${x1},${y0} ${x1},${y0 + r} V${y0 + L}` +
        ` M${x1},${y1 - L} V${y1 - r} Q${x1},${y1} ${x1 - r},${y1} H${x1 - L} M${x0 + L},${y1} H${x0 + r} Q${x0},${y1} ${x0},${y1 - r} V${y1 - L}`);
      eatBr.style.opacity = ((.4 + .6 * lock) * (1 - fsub(t, .46, .52))).toFixed(3);   // they step back once the meal is found
      // 2 · scan it, naming each food as the line passes
      const sc = fsub(t, .15, .44), ly = y0 + (y1 - y0) * sc, on = sc > 0 && sc < 1 ? clamp(Math.min(sc, 1 - sc) * 12, 0, 1) : 0;
      eatFrm.style.setProperty('--bx0', (x0 / 12).toFixed(2) + '%'); eatFrm.style.setProperty('--bx1', (x1 / 12).toFixed(2) + '%');
      eatLine.style.opacity = on.toFixed(3); eatLine.style.transform = `translateY(${(ly / 1600 * eatFrm.clientHeight).toFixed(1)}px)`;
      eatWash.style.opacity = (on * .9).toFixed(3); eatWash.style.top = (y0 / 16).toFixed(2) + '%';
      eatWash.style.setProperty('--wh', ((ly - y0) / 1600 * eatFrm.clientHeight).toFixed(1) + 'px');
      const res = fsub(t, .47, .53);
      eatTags.forEach((li, k) => {
        const at = .15 + .29 * clamp((tagY[k] - EB1[1]) / (EB1[3] - EB1[1]), 0, 1);
        li.style.setProperty('--s', (fease(fsub(t, at, at + .035)) * (1 - res)).toFixed(3));
      });
      const found = t >= .45;
      eatFrm.classList.toggle('found', found); setText(eatSt, found ? 'Meal recognised' : 'Scanning your meal');
      // 3 · the result, then one tap logs it
      eatFrm.classList.toggle('res', t >= .48);
      const m = fease(fsub(t, .5, .6));
      eatMac.forEach(b => setText(b, Math.round(+b.dataset.to * m) + (b.dataset.u ? ' ' + b.dataset.u : '')));
      eatBtn.classList.toggle('press', t > .625 && t < .655);
      eatFrm.classList.toggle('logged', t >= .655);
      // 4 · the plan takes it in, then rebalances the rest of the day
      eatPlan.classList.toggle('bf', t >= .68);
      const f = fease(fsub(t, .68, .8)), kc = Math.round(620 * f), pr = Math.round(31 * f);
      setText(epKcal, fmt(kc)); setText(epProt, String(pr));
      epKb.style.setProperty('--f', (kc / 1800).toFixed(4)); epPb.style.setProperty('--f', (pr / 90).toFixed(4));
      eatPlan.classList.toggle('adj', t >= .84);
    }
    // scroll sets a target the frame loop eases toward; phones play it on a timer
    function eatLoop(now) {
      requestAnimationFrame(eatLoop);
      const dt = Math.min(64, now - eatLast); eatLast = now;
      const b = eatStep.getBoundingClientRect(), vis = b.bottom > 0 && b.top < innerHeight && getComputedStyle(eatStep).visibility !== 'hidden';
      if (!vis) return;
      if (reduce) eatT = 1;
      else if (desktop.matches) eatT = Math.min(1, eatLp * 1.1);
      else { eatAuto += dt / 9500; eatT = eatAuto % 1.3; }
      if (eatT < eatS - .4) eatS = eatT;                                     // a new loop starts clean, not rewound
      eatS += (eatT - eatS) * (reduce ? 1 : 1 - Math.exp(-dt / 150));
      eatDraw(Math.min(1, eatS));
    }
    eatDraw(0); requestAnimationFrame(eatLoop);
  }

  /* ---------- sticky story engine ---------- */
  const story = $('.story'), steps = $$('.step'), railItems = $$('.rail li');
  const lcards = $$('.lcard');
  let lastIdx = -1;

  // steps can ask for more scroll than others (data-w); Assess plays a whole workspace demo
  const SW = steps.map(s => +(s.dataset.w || 1)), SWSUM = SW.reduce((a, b) => a + b, 0), SWST = SW.map((_, k) => SW.slice(0, k).reduce((a, b) => a + b, 0));
  function storyFrame() {
    if (!desktop.matches) return;
    const r = story.getBoundingClientRect(), len = story.offsetHeight - innerHeight;
    const T = clamp(-r.top / len, 0, .9999) * SWSUM;
    let idx = 0; while (idx < steps.length - 1 && T >= SWST[idx + 1]) idx++;
    const lp = (T - SWST[idx]) / SW[idx];
    eatLp = idx === 2 ? lp : idx > 2 ? 1 : 0;
    fuSet(idx === 3 ? lp : idx > 3 ? 1 : 0);
    if (idx !== lastIdx) { steps.forEach((s, k) => s.classList.toggle('active', k === idx)); lastIdx = idx; }
    railItems.forEach((li, k) => { li.style.setProperty('--f', k < idx ? 1 : k === idx ? lp : 0); li.classList.toggle('cur', k === idx); });
    steps.forEach((s, k) => {
      $$('.at', s).forEach(el => { const on = k < idx || (k === idx && lp >= +el.dataset.at); if (on && !el.classList.contains('on')) onItem(el); else if (!on && el.classList.contains('on') && k > idx) el.classList.remove('on'); else if (!on && k === idx) el.classList.remove('on'); });
    });
    let cur = -1; lcards.forEach((c, k) => { if (c.classList.contains('on')) cur = k; }); lcards.forEach((c, k) => c.classList.toggle('cur', k === cur && idx === 3));
  }
  function jumpToStep(k, lp = .08) {
    const len = story.offsetHeight - innerHeight, top = story.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (SWST[k] + lp * SW[k]) / SWSUM * len, behavior: 'smooth' });
  }
  railItems.forEach(li => li.addEventListener('click', () => { const k = +li.dataset.go; jumpToStep(k, k === 0 ? .02 : .08); }));

  function setupStoryMode() {
    if (desktop.matches) { $$('.step .at').forEach(el => ioAt.unobserve(el)); lastIdx = -1; storyFrame(); }
    else { steps.forEach(s => s.classList.add('active')); $$('.step .at').forEach(el => ioAt.observe(el)); }
  }
  desktop.addEventListener('change', setupStoryMode);
  setupStoryMode();

  /* ---------- on WhatsApp: a short day with Orb plays in the phone while it is on screen, then starts again ---------- */
  const waDev = $('.wa-dev');
  if (waDev) {
    const waStage = $('.wa-stage'), waChat = $('.wa-chat', waDev), waFeed = $('.wa-feed', waDev);
    const tick2 = '<i class="i fi fi-sr-check-double"></i>';
    // o: 1 = from Orb (types first). gap: ms before this item.
    const SEQ = [
      { day: 'TODAY', gap: 300 },
      { o: 1, t: '7:00', h: 'Good morning! Here’s your day.', gap: 500 },
      { o: 1, t: '7:00', card: ['dumbbell', 'Lower body · 25 min', 'No equipment · 6:30 PM'], h: 'And a 10-minute walk after lunch.', gap: 900 },
      { o: 0, t: '7:02', h: 'Sounds good', gap: 1300 },
      { o: 0, t: '1:15', pic: 'assets/lv-bowl.webp', h: 'Lunch', gap: 1700 },
      { o: 1, t: '1:15', h: 'Logged: veg bowl, about 600 kcal and 32 g protein. Nice balance.', gap: 900 },
      { o: 1, t: '6:30', h: 'Your lower-body workout is ready. Start now?', btns: ['Start now', 'Move to 8 PM'], gap: 1800 },
      { o: 0, t: '6:31', h: 'Move to 8 PM', pick: 1, gap: 1600 },
      { o: 1, t: '6:31', h: 'Done. I’ll remind you at 8.', gap: 900 }
    ];
    const TYPE = 900, HOLD = 4200;
    function waHTML(m) {
      if (m.day) return null;
      const tm = `<span class="wa-tm">${m.t}${m.o ? '' : tick2}</span>`;
      if (m.pic) return `<div class="wa-b pic"><img src="${m.pic}" alt="" width="360" height="456"><span class="wa-cap">${m.h}</span>${tm}</div>`;
      const card = m.card ? `<span class="wa-card"><span class="ic">${svg(m.card[0])}</span><span><b>${m.card[1]}</b><small>${m.card[2]}</small></span></span>` : '';
      const btns = m.btns ? `<div class="wa-qr">${m.btns.map(b => `<span>${b}</span>`).join('')}</div>` : '';
      return `<div class="wa-b">${card}${m.h}${tm}</div>${btns}`;
    }
    function waAdd(m) {
      if (m.day) { waFeed.insertAdjacentHTML('beforeend', `<span class="wa-day">${m.day}</span>`); return; }
      const el = document.createElement('div'); el.className = 'wa-m' + (m.o ? '' : ' me'); el.innerHTML = waHTML(m); waFeed.appendChild(el);
      if (m.pick != null) { const qs = $$('.wa-qr span', waFeed); if (qs[m.pick]) qs[m.pick].classList.add('pick'); }
    }
    let waTyping = null;
    function waType(on) {
      if (on && !waTyping) { waTyping = document.createElement('div'); waTyping.className = 'wa-m'; waTyping.innerHTML = '<div class="wa-b wa-typing"><i></i><i></i><i></i></div>'; waFeed.appendChild(waTyping); }
      if (!on && waTyping) { waTyping.remove(); waTyping = null; }
    }
    // the chat area ends where the section cuts the phone off
    function waFit() {
      const sr = waStage.getBoundingClientRect(), cr = waChat.getBoundingClientRect();
      waChat.style.setProperty('--ch', Math.max(160, sr.bottom - cr.top - 6) + 'px');
    }
    waFit(); addEventListener('resize', waFit);
    // a clock that only runs while the phone is on screen
    let i = 0, t = 0, phase = 'gap', last = performance.now();
    function waLoop(now) {
      requestAnimationFrame(waLoop);
      const dt = Math.min(64, now - last); last = now;
      const r = waStage.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight * .85) return;
      t += dt;
      if (i >= SEQ.length) {                                  // hold the finished chat, fade it, start over
        if (phase !== 'end') { phase = 'end'; t = 0; }
        if (t > HOLD && !waFeed.classList.contains('out')) waFeed.classList.add('out');
        if (t > HOLD + 600) { waFeed.innerHTML = ''; waFeed.classList.remove('out'); i = 0; t = 0; phase = 'gap'; }
        return;
      }
      const m = SEQ[i];
      if (phase === 'gap' && t >= m.gap) { t = 0; phase = m.o ? 'type' : 'show'; if (m.o) waType(true); }
      if (phase === 'type' && t >= TYPE) { t = 0; phase = 'show'; }
      if (phase === 'show') { waType(false); waAdd(m); i++; t = 0; phase = 'gap'; }
    }
    if (reduce) SEQ.forEach(waAdd);
    else requestAnimationFrame(waLoop);
  }

  /* ---------- health apps: a logo that is not in assets/logos yet shows its initials ---------- */
  $$('.app-logo img').forEach(im => {
    const miss = () => im.parentNode.classList.add('none');
    if (im.complete && !im.naturalWidth) miss(); else im.addEventListener('error', miss);
  });

  const clTeam = $('.cl-team'), clDocs = clTeam ? $$('.cl-doc', clTeam) : [];

  /* ---------- phones: the page answers the hand holding it. Headings rise word by word as they arrive, the photos open
     and drift as you scroll, buttons give under your thumb, the morning card plays out, and the apps row can be flicked.
     Everything here is phone-only (≤760px) and stays still for reduced motion; desktop keeps its own choreography ---------- */
  const setMo = () => document.documentElement.classList.toggle('mo', !reduce && phoneQ.matches);
  setMo();

  // Meet Orb, phones: the scene holds while you scroll. On short screens the lede steps out of the held scene
  // (the pill reads the same sentence back, one piece at a time) so the photo keeps a good size
  // and on the smallest screens the column labels and the card captions go too (the pill says the same thing)
  const mShort = () => {
    mStage.classList.remove('m-short', 'm-tiny');
    if (!reduce && phoneQ.matches && mArt.clientHeight < 300) { mStage.classList.add('m-short'); if (mArt.clientHeight < 290) mStage.classList.add('m-tiny'); }
    const i = mCur; mCur = -1; setActive(i, true);
  };
  mShort(); addEventListener('resize', mShort); if (document.fonts) document.fonts.ready.then(mShort);

  // Orb remembers, phones: the section holds for a turn of the ring (a wrapper that is display:contents elsewhere)
  const mrHold = () => {
    if (reduce || !phoneQ.matches || mrSec.classList.contains('mr-pinned')) return;
    const w = document.createElement('div'); w.className = 'mr-pin';
    [...mrSec.children].forEach(c => w.append(c)); mrSec.append(w); mrSec.classList.add('mr-pinned'); mrReset();
  };
  mrHold();

  // headings: each word rises out of its own line, one after another
  const heads = $$('.h2, .h3').filter(h => !h.closest('.sync-head'));
  const ioH = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('hw-in'); ioH.unobserve(e.target); } }), { rootMargin: '0px 0px -5% 0px' });
  function splitWords(h) {
    if (h.classList.contains('h-split')) return;
    let k = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(' '); return; }
          const w = document.createElement('span'), i = document.createElement('span');
          w.className = 'w'; i.textContent = part; i.style.setProperty('--wi', Math.min(k++, 9)); w.append(i); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
    walk(h); h.classList.add('h-split'); ioH.observe(h);
  }
  const splitAll = () => { if (!reduce && phoneQ.matches) heads.forEach(splitWords); };
  splitAll();

  // the morning card: last night's sleep draws in, the hours count up, then Orb says what it noticed
  const ntCard = $('.nt-card');
  if (ntCard && !reduce) {
    const stat = $('.nt-stat b', ntCard), fin = stat.textContent, hm = fin.match(/(\d+)h\s*(\d+)m/), total = hm ? +hm[1] * 60 + +hm[2] : 0;
    $$('.nt-bar i', ntCard).forEach((b, k) => b.style.setProperty('--k', k));
    const orb = $('.nt-orb', ntCard), dots = document.createElement('span');
    dots.className = 'nt-dots'; dots.setAttribute('aria-hidden', 'true'); dots.innerHTML = '<i></i><i></i><i></i>'; orb.append(dots);
    let played = false;
    const arm = () => { if (!played && phoneQ.matches) ntCard.classList.add('nt-wait'); };
    arm();
    new IntersectionObserver(([e], ob) => {
      if (!e.isIntersecting || played || !phoneQ.matches) return;
      played = true; ob.disconnect();
      ntCard.classList.remove('nt-wait'); ntCard.classList.add('nt-play');
      const t0 = performance.now() + 380, dur = 1300;
      (function count(now) {
        const q = clamp((now - t0) / dur, 0, 1), m = Math.round(total * (1 - Math.pow(1 - q, 3)));
        stat.textContent = q >= 1 ? fin : `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
        if (q < 1) requestAnimationFrame(count);
      })(t0);
      setTimeout(() => ntCard.classList.add('nt-flagged'), 1500);
      setTimeout(() => ntCard.classList.add('nt-msg'), 1900);
      setTimeout(() => ntCard.classList.add('nt-said'), 3000);
    }, { threshold: .55 }).observe(ntCard);
  }

  // health apps: on phones a row of names you can flick; it settles back into a slow drift
  const amq = $('.apps-marquee'), atrack = amq && $('.apps-track', amq);
  if (amq && !reduce) {
    let ax = 0, v = -26, drag = null, last = 0, vis = false, w = 0, running = false;
    const DRIFT = -26;   // px a second, leftwards
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) start(); }).observe(amq);
    addEventListener('resize', () => { w = 0; });
    function start() { if (!running && phoneQ.matches) { running = true; last = performance.now(); requestAnimationFrame(tick); } }
    function tick(now) {
      if (!vis || !phoneQ.matches) { running = false; return; }
      requestAnimationFrame(tick);
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!drag) { v += (DRIFT - v) * Math.min(1, dt * 2.4); ax += v * dt; }
      if (!w) w = atrack.firstElementChild.getBoundingClientRect().width;
      if (w) ax = ((ax % w) - w) % w;   // two identical lists, so it wraps without a seam
      atrack.style.transform = `translate3d(${ax.toFixed(2)}px, 0, 0)`;
    }
    amq.addEventListener('touchstart', e => { const x = e.touches[0].clientX; drag = { x, ax, lx: x, lt: performance.now() }; v = 0; }, { passive: true });
    amq.addEventListener('touchmove', e => {
      if (!drag) return;
      const x = e.touches[0].clientX, now = performance.now(), dt = (now - drag.lt) / 1000;
      ax = drag.ax + (x - drag.x); if (dt > 0) v = (x - drag.lx) / dt * .7 + v * .3; drag.lx = x; drag.lt = now;
    }, { passive: true });
    const let_go = () => { if (drag) { drag = null; v = clamp(v, -2600, 2600); } };
    amq.addEventListener('touchend', let_go, { passive: true }); amq.addEventListener('touchcancel', let_go, { passive: true });
  }

  // buttons and cards give a little under the thumb; on Android the step controls also tick
  if (!reduce) {
    const PRESS = '.btn, .cta-badge, .get-wa, .cta-wa, .wa-cta, .nav-cta, .sync-cta, .m-foot button, .m-next, .m-row, .as-ctl button, .as-step, .ns-wa, .foot-wa, .mr-chip';
    let held = null;
    const release = () => {
      if (!held) return;
      const { el, a } = held; held = null; a.cancel();
      el.animate([{ scale: .955 }, { scale: 1 }], { duration: 460, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    };
    document.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch' || !phoneQ.matches) return;
      const el = e.target.closest(PRESS); if (!el) return;
      release();
      held = { el, a: el.animate([{ scale: 1 }, { scale: .955 }], { duration: 110, easing: 'ease-out', fill: 'forwards' }) };
    }, { passive: true });
    ['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, release, { passive: true }));
    document.addEventListener('click', e => {
      if (phoneQ.matches && navigator.vibrate && e.target.closest('.m-foot button, .m-next, .as-ctl button, .as-step, .nav-menu')) navigator.vibrate(8);
    });
  }

  // scroll-linked: the sleep photo draws closer under the story, the runner steps up out of her card, the wordmark rises at the very end
  const runner = $('.cta-runner'), fMark = $('.foot-mark img'), ntImg = $('.nt-img'), ntInner = $('.nt-inner');
  const through = el => { const r = el.getBoundingClientRect(); return (innerHeight - r.top) / (innerHeight + r.height); };   // 0 entering at the bottom → 1 leaving at the top
  function phoneFrame() {
    if (reduce || !phoneQ.matches) return;
    if (runner) { const q = clamp(through(runner.parentNode) * 1.9 - .1, 0, 1); runner.style.setProperty('--ry', ((1 - (1 - Math.pow(1 - q, 3))) * 18).toFixed(2) + '%'); }
    if (fMark) { const r = fMark.parentNode.getBoundingClientRect(), q = clamp((innerHeight - r.top) / r.height, 0, 1); fMark.style.setProperty('--fy', ((1 - q) * 72).toFixed(1) + '%'); }
    // the held sleep photo: the further the story has slid up over it, the closer the view to the band on her wrist
    if (ntImg) { const ir = ntImg.getBoundingClientRect(); if (ir.bottom > 0 && ir.top < innerHeight) { const q = clamp(1 - ntInner.getBoundingClientRect().top / ntImg.offsetHeight, 0, 1); ntImg.style.setProperty('--nz', (1 + .14 * q).toFixed(4)); } }
  }
  phoneQ.addEventListener('change', () => {
    setMo(); splitAll(); mrHold(); mShort();
    if (!pinnedM()) mArt.style.removeProperty('--mz');   // a tablet-width turn hands the photo back to its resting zoom
    if (!phoneQ.matches) { if (runner) runner.style.removeProperty('--ry'); if (fMark) fMark.style.removeProperty('--fy'); if (ntImg) ntImg.style.removeProperty('--nz'); if (atrack) atrack.style.transform = ''; if (ntCard) ntCard.classList.remove('nt-wait'); }
  });

  /* ---------- the scroll loop ---------- */
  let ticking = false;
  function frame() {
    ticking = false;
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--sp', h > 0 ? y / h : 0);
    nav.classList.toggle('scrolled', y > 30);
    // the nav takes its tone from whatever section sits under it
    const probe = nav.offsetHeight / 2; let tone = 'dark';
    navSecs.forEach(sec => { const r = sec.getBoundingClientRect(); if (r.top <= probe && r.bottom > probe) tone = sec.dataset.nav; });
    // phones: over a photo the bar stays clear; elsewhere it frosts in the section's tone
    const clear = navClear.some(el => {
      const r = el.getBoundingClientRect(); if (!(r.top <= probe && r.bottom > probe)) return false;
      return !(el === ntImg && document.documentElement.classList.contains('mo') && ntInner.getBoundingClientRect().top < nav.offsetHeight + 24);
    }) ? 'clear' : '';
    if ((nav.dataset.bar || '') !== clear) nav.dataset.bar = clear;
    if (nav.dataset.tone !== tone) {
      nav.dataset.tone = tone;
      // one logo, two artworks: white on dark sections, the full-colour lockup on light ones
      const lg = $('.brand .lg');
      if (lg) { lg.classList.add('swap'); clearTimeout(frame.lgT); frame.lgT = setTimeout(() => {   // read the tone when the swap lands, so quick flips never leave the wrong logo
        lg.src = nav.dataset.tone === 'dark' ? 'assets/nav-logo-light.webp' : 'assets/nav-logo-dark.webp'; lg.classList.remove('swap'); }, 180); }
    }
    let on = -1; secs.forEach((s, k) => { if (s && s.getBoundingClientRect().top < innerHeight * .45) on = k; });
    if (on !== frame.on) {
      frame.on = on; links.forEach((a, k) => a.classList.toggle('on', k === on));
      if (navInd) { if (on < 0) navInd.style.opacity = 0; else { const l = links[on]; navInd.style.opacity = 1; navInd.style.width = l.offsetWidth + 'px'; navInd.style.transform = `translateX(${l.offsetLeft}px)`; } }
    }
    // doctors: the two portraits drift at different speeds as the section passes
    if (clTeam && (desktop.matches || phoneQ.matches) && !reduce) {
      const cr = clTeam.getBoundingClientRect(), k = desktop.matches ? 1 : .6;
      if (cr.bottom > 0 && cr.top < innerHeight) { const p = clamp((innerHeight - cr.top) / (innerHeight + cr.height), 0, 1) - .5; clDocs[0].style.setProperty('--py', (p * 28 * k).toFixed(1) + 'px'); clDocs[1].style.setProperty('--py', (p * -64 * k).toFixed(1) + 'px'); }
    }
    phoneFrame();
    storyFrame();
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
  frame();

  if (reduce) { $$('.at').forEach(el => onItem(el)); }
})();
