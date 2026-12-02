/* Silver Hill Duck Malaysia — page logic */
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { motion: false, intro: 0, introGo: false, heroIn: false, curLive: false, solid: false, io: {}, ev: [false, false], usp: 0, pActive: 0, playing: true, cert: -1, menu: false, name: '', company: '', btype: '', phone: '', email: '', message: '', picks: [] };
    this.userPaused = false;
    this.onResize = () => { this.checkMotion(); this.handleScroll(); };
    this.onScroll = () => this.handleScroll();
    this.onSkip = () => this.finishIntro();
    this.cur = { x: 0, y: 0, rx: 0, ry: 0, s: 1, o: 0, on: false, down: false, ui: false, init: false, raf: 0 };
  }
  componentDidMount() {
    this.checkMotion();
    this.startIntro();
    window.addEventListener('resize', this.onResize);
    window.addEventListener('scroll', this.onScroll, { passive: true });
    this.setupReveal();
    this.timer = setTimeout(() => {
      this.checkMotion();
      this.handleScroll();
      const v = document.querySelector('.hero .hero-video');
      if (v && this.state.intro !== 1) {
        v.muted = true;
        const p = v.play && v.play();
        if (p && p.catch) p.catch(() => this.setState({ playing: false }));
      }
    }, 400);
  }
  componentDidUpdate(prev) {
    if (prev.motionFx !== this.props.motionFx) this.checkMotion();
  }
  componentWillUnmount() {
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('scroll', this.onScroll);
    if (this.observer) this.observer.disconnect();
    if (this.uspObserver) this.uspObserver.disconnect();
    clearTimeout(this.timer);
    (this.introTimers || []).forEach((t) => clearTimeout(t));
    window.removeEventListener('wheel', this.onSkip);
    window.removeEventListener('touchstart', this.onSkip);
    if (this.cur && this.cur.raf) cancelAnimationFrame(this.cur.raf);
  }
  startIntro() {
    let reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    const de = document.documentElement;
    const scrolls = de.scrollHeight > window.innerHeight * 1.6;
    const atTop = (window.scrollY || window.pageYOffset || 0) < 40;
    const on = (this.props.motionFx ?? true) && (this.props.introFx ?? true) && !reduce && scrolls && atTop;
    if (!on) return;
    this.introTimers = [];
    window.addEventListener('wheel', this.onSkip, { passive: true });
    window.addEventListener('touchstart', this.onSkip, { passive: true });
    this.setState({ motion: true, intro: 1, introGo: false });
    this.playFilm();
    let started = false;
    const go = () => {
      if (started || this.state.intro !== 1) return;
      started = true;
      this.setState({ introGo: true });
      this.introTimers.push(setTimeout(() => this.openWindow(), 0));
      this.introTimers.push(setTimeout(() => this.finishIntro(), 3750));
    };
    try {
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(go, go);
      else go();
    } catch (e) { go(); }
    this.introTimers.push(setTimeout(go, 900));
  }
  // the window: a tiny opening at the frame's centre that eases open, rests, then grows onto the hero's frame
  openWindow() {
    const box = document.querySelector('.intro');
    const reel = document.querySelector('.hero .reel');
    if (!box || !reel) { this.finishIntro(); return; }
    const vb = box.getBoundingClientRect();
    const fr = reel.getBoundingClientRect();
    const W = vb.width || window.innerWidth, H = vb.height || window.innerHeight;
    const fin = [fr.left / W, fr.top / H, fr.width / W, fr.height / H];
    const cx = fin[0] + fin[2] / 2, cy = fin[1] + fin[3] / 2;
    const mob = W < 641;
    const box2 = (w, h) => [cx - w / 2, cy - h / 2, w, h];
    const TINY = box2(0.016, 0.026), MED = mob ? box2(0.46, 0.3) : box2(0.24, 0.38), HOLD = mob ? box2(0.48, 0.315) : box2(0.25, 0.395);
    const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const eo4 = (t) => 1 - Math.pow(1 - t, 4);
    const eio4 = (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);
    const eios = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
    const A0 = 0.55, A1 = 1.6, B1 = 2.25, C1 = 3.3;
    const R = (t) => {
      if (t <= A0) return TINY;
      if (t <= A1) return lerp(TINY, MED, eo4((t - A0) / (A1 - A0)));
      if (t <= B1) return lerp(MED, HOLD, eios((t - A1) / (B1 - A1)));
      if (t < C1) return lerp(HOLD, fin, eio4((t - B1) / (C1 - B1)));
      return fin;
    };
    const K = { t: [], b: [], l: [], r: [], w: [], i: [] };
    const n = (v) => Math.max(0, v).toFixed(5);
    for (let k = 0; k <= 165; k++) {
      const t = (k / 165) * C1;
      const [L, T, w, h] = R(t);
      const o = k / 165;
      K.t.push({ offset: o, transform: 'scaleY(' + n(T) + ')' });
      K.b.push({ offset: o, transform: 'scaleY(' + n(1 - T - h) + ')' });
      K.l.push({ offset: o, transform: 'scaleX(' + n(L) + ')' });
      K.r.push({ offset: o, transform: 'scaleX(' + n(1 - L - w) + ')' });
      K.w.push({ offset: o, transform: 'translate(' + (L * 100).toFixed(3) + '%,' + (T * 100).toFixed(3) + '%) scale(' + n(w) + ',' + n(h) + ')' });
      K.i.push({ offset: o, transform: 'scale(' + (1 / w).toFixed(4) + ',' + (1 / h).toFixed(4) + ') translate(' + (-L * 100).toFixed(3) + '%,' + (-T * 100).toFixed(3) + '%)' });
    }
    const opt = { duration: C1 * 1000, easing: 'linear', fill: 'both' };
    const run = (sel, kf) => { const el = box.querySelector(sel); if (el && el.animate) el.animate(kf, opt); };
    run('.ip-t', K.t); run('.ip-b', K.b); run('.ip-l', K.l); run('.ip-r', K.r);
    run('.intro-win', K.w); run('.intro-in', K.i);
  }
  curTick() {
    const c = this.cur;
    c.raf = 0;
    const el = document.querySelector('.reel-cursor');
    if (!el) return;
    if (!c.init) { c.rx = c.x; c.ry = c.y; c.init = true; }
    c.rx += (c.x - c.rx) * 0.22;
    c.ry += (c.y - c.ry) * 0.22;
    c.o += ((c.on ? 1 : 0) - c.o) * 0.18;
    c.s += ((c.down ? 1.18 : 1) - c.s) * 0.22;
    el.style.transform = 'translate3d(' + c.rx.toFixed(1) + 'px,' + c.ry.toFixed(1) + 'px,0) scale(' + c.s.toFixed(3) + ')';
    el.style.opacity = c.o.toFixed(3);
    el.className = 'reel-cursor' + (c.ui ? ' ui' : '');
    const moving = Math.abs(c.x - c.rx) > 0.3 || Math.abs(c.y - c.ry) > 0.3 || Math.abs((c.on ? 1 : 0) - c.o) > 0.01 || Math.abs((c.down ? 1.18 : 1) - c.s) > 0.002;
    if (moving) c.raf = requestAnimationFrame(() => this.curTick());
  }
  curKick() { if (!this.cur.raf) this.cur.raf = requestAnimationFrame(() => this.curTick()); }
  playFilm() {
    const v = document.querySelector('.hero .hero-video');
    if (!v || this.userPaused) return;
    try { v.currentTime = 0; } catch (e) {}
    v.muted = true;
    const p = v.play && v.play();
    if (p && p.catch) p.catch(() => this.setState({ playing: false }));
  }
  finishIntro() {
    window.removeEventListener('wheel', this.onSkip);
    window.removeEventListener('touchstart', this.onSkip);
    if (!this.state.intro) return;
    (this.introTimers || []).forEach((t) => clearTimeout(t));
    const v = document.querySelector('.hero .hero-video');
    if (v && v.paused && !this.userPaused) this.playFilm();
    this.setState({ intro: 0, introGo: false, heroIn: true });
  }
  setupReveal() {
    const els = Array.prototype.slice.call(document.querySelectorAll('[data-io]'));
    const all = {};
    els.forEach((el) => { all[el.getAttribute('data-io')] = true; });
    if (!('IntersectionObserver' in window)) { this.setState({ io: all }); return; }
    this.observer = new IntersectionObserver((entries) => {
      const add = {};
      entries.forEach((en) => {
        if (en.isIntersecting) { add[en.target.getAttribute('data-io')] = true; this.observer.unobserve(en.target); }
      });
      if (Object.keys(add).length) this.setState((st) => ({ io: Object.assign({}, st.io, add) }));
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    els.forEach((el) => this.observer.observe(el));
    const items = Array.prototype.slice.call(document.querySelectorAll('[data-usp]'));
    this.uspObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting && this.state.motion) {
          const i = parseInt(en.target.getAttribute('data-usp'), 10);
          if (i !== this.state.usp) this.setState({ usp: i });
        }
      });
    }, { threshold: 0, rootMargin: '-48% 0px -48% 0px' });
    items.forEach((el) => this.uspObserver.observe(el));
  }
  handleScroll() {
    const y = window.scrollY || window.pageYOffset || 0;
    const h = window.innerHeight || 800;
    const hero = document.querySelector('.hero');
    const heroH = hero ? hero.offsetHeight : h;
    const solid = y > heroH - 90;
    if (solid !== this.state.solid) this.setState({ solid: solid });
    const v = document.querySelector('.hero .hero-video');
    if (v && !this.userPaused && this.state.intro !== 1) {
      if (y > heroH * 1.4) { if (!v.paused) v.pause(); }
      else if (v.paused) { v.muted = true; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    }
  }
  checkMotion() {
    let reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    const de = document.documentElement;
    const scrolls = de.scrollHeight > window.innerHeight * 1.6;
    const on = (this.props.motionFx ?? true) && !reduce && scrolls;
    if (on !== this.state.motion) this.setState({ motion: on });
  }
  renderVals() {
    const s = this.state;
    const B = 'assets/media/';
    const products = [
      { no: '01', name: 'Whole Duck — Head On', img: 'pr-head-on.jpg', alt: 'Chef carving a glazed Silver Hill head-on roast duck', spec: '1.8 – 2.8 kg · With or without giblets · Halal available', best: 'Cantonese roast duck and traditional banquets', channel: 'Whole Bird · Food Service' },
      { no: '02', name: 'Whole Duck — Oven Ready', img: 'pr-oven-ready.jpg', alt: 'Roast Silver Hill oven-ready duck on a platter with herbs and a jug of gravy', spec: '1.8 – 2.8 kg · Crowns and boned & rolled also available', best: 'roasting, braising and portioning', channel: 'Whole Bird · Food Service' },
      { no: '03', name: 'Duck Breast', img: 'pr-breast.jpg', alt: 'Two scored Silver Hill duck breasts searing skin-side down in a pan', spec: 'Fillet or supreme · 7 oz · 8 oz · Start on a cold pan', best: 'pan-roasting, grilling and plated mains', channel: 'Cut · Food Service' },
      { no: '04', name: 'Duck Confit Leg', img: 'pr-confit.jpg', alt: 'Silver Hill confit duck leg with mashed potato, red onion and greens', spec: 'Slow cooked in duck fat · Individually vac packed', best: 'bistro plates, banquets and set menus', channel: 'Prepared · Food Service' },
      { no: '05', name: 'Duck Leg Portion', img: 'pr-legs.jpg', alt: 'Glazed Silver Hill duck legs with spring onion and salad', spec: 'French or Oyster trim · Individually vac packed · Raw', best: 'braising, roasting and curries', channel: 'Cut · Food Service' },
      { no: '06', name: 'Crispy Aromatic Roast Duck', img: 'pr-crispy.jpg', alt: 'Shredded crispy aromatic duck in pancakes with cucumber, spring onion and hoisin sauce', spec: 'Fully cooked · Whole or half, with pancakes & hoisin sauce', best: 'sharing plates, wraps and stir-fries', channel: 'Prepared · Food Service · Retail' }
    ];
    const names = products.map((p) => p.name);
    const set = (k) => (e) => this.setState({ [k]: e.target.value });
    const addPick = (i) => {
      const cur = this.state.picks;
      if (cur.indexOf(i) < 0) this.setState({ picks: cur.concat([i]) });
    };
    const toggle = (i) => () => {
      const cur = this.state.picks;
      this.setState({ picks: cur.indexOf(i) >= 0 ? cur.filter((x) => x !== i) : cur.concat([i]) });
    };
    const show = (i) => () => { if (this.state.usp !== i) this.setState({ usp: i }); };
    const certs = [
      { title: 'Halal Certificate of Conformity', meta: 'Safety Horizon E.C.I · Cert. IR/C/14022024 SH · Valid until 13 February 2027', img: B + 'cert-safety-horizon.jpg', alt: 'Halal Certificate of Conformity for Silver Hill Duck Ltd, issued by Safety Horizon E.C.I' },
      { title: 'Halal Approved Factory Certificate', meta: 'Islamic Foundation of Ireland · Valid until 31 December 2027', img: B + 'cert-ifi-factory.jpg', alt: 'Halal Approved Factory Certificate for Silver Hill Foods, issued by the Islamic Foundation of Ireland' },
      { title: 'Halal Slaughtering Certificate', meta: 'Islamic Foundation of Ireland · SH-015-05-26 · 29 May 2026', img: B + 'cert-ifi-slaughter.jpg', alt: 'Halal Slaughtering Certificate SH-015-05-26 for a shipment of Silver Hill duck to Malaysia' },
      { title: 'Letter of Appointment — Exclusive Distributor for Malaysia', meta: 'Silver Hill Duck · 20 July 2026', img: B + 'cert-appointment.jpg', alt: 'Letter appointing Goldenwell Marine Products Sdn Bhd as exclusive distributor of Silver Hill Duck for Malaysia' }
    ];
    const open = (i) => () => this.setState({ cert: i });
    const cert = certs[Math.max(0, s.cert)];
    const io = (k) => (s.io[k] ? 'in' : '');

    const lines = ['Hello Silver Hill Duck Malaysia, I would like to make an enquiry.'];
    if (s.name) lines.push('Name: ' + s.name);
    if (s.company) lines.push('Business: ' + s.company);
    if (s.btype) lines.push('Type: ' + s.btype);
    if (s.phone) lines.push('Phone: ' + s.phone);
    if (s.email) lines.push('Email: ' + s.email);
    if (s.picks.length) lines.push('Products: ' + s.picks.slice().sort().map((i) => names[i]).join(', '));
    if (s.message) lines.push('Message: ' + s.message);
    const waHref = 'https://wa.me/60126255100?text=' + encodeURIComponent(lines.join('\n'));

    const u = (i) => (s.usp === i ? 'on' : '');
    const partners = [
      { src: B + 'lg2-the-qing.png', alt: 'The Qing' },
      { src: B + 'lg2-partner-green.png', alt: 'Partner restaurant logo' },
      { src: B + 'lg2-travelling-duck.png', alt: 'The Travelling Duck' },
      { src: B + 'lg2-hilton-kl.png', alt: 'Hilton Kuala Lumpur' },
      { src: B + 'lg2-intercontinental.png', alt: 'InterContinental Hotels & Resorts' },
      { src: B + 'lg2-grand-imperial.png', alt: 'Grand Imperial Group' },
      { src: B + 'lg2-genting.svg', alt: 'Genting' },
      { src: B + 'lg2-upper-palace.png', alt: 'Upper Palace Dining Group' }
    ];

    return {
      rootCls: 'shd' + (s.motion ? ' motion' : '') + (s.introGo ? ' intro-go' : ''),
      yes: true,
      menuOpen: s.menu,
      toggleMenu: () => this.setState({ menu: !this.state.menu }),
      closeMenu: () => this.setState({ menu: false }),
      playing: s.playing,
      paused: !s.playing,
      playText: s.playing ? 'Pause' : 'Play',
      playLabel: s.playing ? 'Pause film' : 'Play film',
      togglePlay: () => {
        const v = document.querySelector('.hero .hero-video');
        if (!v) return;
        if (v.paused) { this.userPaused = false; v.muted = true; v.play(); this.setState({ playing: true }); }
        else { this.userPaused = true; v.pause(); this.setState({ playing: false }); }
      },
      hdrCls: (s.solid || s.menu) ? 'solid' : 'clear',
      topCls: s.solid ? 'show' : '', topTab: s.solid ? 0 : -1, topHidden: !s.solid,
      toTop: (e) => {
        if (e && e.preventDefault) e.preventDefault();
        this.setState({ menu: false });
        try { window.scrollTo({ top: 0, left: 0, behavior: 'smooth' }); } catch (err) { window.scrollTo(0, 0); }
      },
      ioHero: s.intro === 1 ? '' : ((s.heroIn || s.io.hero) ? 'in' : ''),
      introOn: s.intro > 0,
      introCls: s.introGo ? 'go' : '',
      heroCls: s.curLive ? 'cur' : '',
      explore: (e) => {
        if (e && e.preventDefault) e.preventDefault();
        const el = document.getElementById('story');
        if (!el) return;
        try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (err) { el.scrollIntoView(); }
      },
      curMove: (e) => {
        if (!e || e.pointerType !== 'mouse' || !this.state.motion) return;
        let fine = false;
        try { fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches; } catch (err) {}
        if (!fine) return;
        const c = this.cur;
        c.x = e.clientX; c.y = e.clientY; c.on = true;
        const t = e.target;
        c.ui = !!(t && t.closest && t.closest('a,button'));
        if (!this.state.curLive) this.setState({ curLive: true });
        this.curKick();
      },
      curLeave: () => { this.cur.on = false; this.cur.down = false; this.curKick(); },
      curDown: () => { this.cur.down = true; this.curKick(); },
      curUp: () => { this.cur.down = false; this.curKick(); },
      ioStory: io('story'), ioBand: io('band'), ioProof: io('proof'), ioStamp: io('stamp'), ioRange: io('range'), ioRow: io('row'),
      ioWhy: io('why'), ioQuality: io('quality'), ioCerts: io('certs'), ioMoments: io('moments'), ioPartners: io('partners'), ioTiles: io('tiles'), ioEnquire: io('enquire'),
      prods: products.map((p, i) => ({
        no: p.no, name: p.name, img: B + p.img, alt: p.alt, spec: p.spec, best: p.best, channel: p.channel,
        cls: s.pActive === i ? 'on' : '',
        aria: p.name + ', ' + p.spec + '. Add to enquiry',
        show: () => { if (this.state.pActive !== i) this.setState({ pActive: i }); },
        pick: () => { addPick(i); if (this.state.pActive !== i) this.setState({ pActive: i }); }
      })),
      uspNo: ['01', '02', '03', '04', '05', '06'][s.usp],
      uspTitle: ['An Exclusive Irish Breed', 'Farm to Fork, Fully Integrated', 'Crisp Skin, Succulent Meat', 'The Chef’s Choice, Worldwide', 'Halal Certified', 'Direct from Source, Cold-Chain Delivered'][s.usp],
      u0: u(0), u1: u(1), u2: u(2), u3: u(3), u4: u(4), u5: u(5),
      p0: s.usp === 0, p1: s.usp === 1, p2: s.usp === 2, p3: s.usp === 3, p4: s.usp === 4, p5: s.usp === 5,
      show0: show(0), show1: show(1), show2: show(2), show3: show(3), show4: show(4), show5: show(5),
      open0: open(0), open1: open(1), open2: open(2), open3: open(3),
      certOpen: s.cert >= 0,
      certTitle: cert.title, certMeta: cert.meta, certImg: cert.img, certAlt: cert.alt,
      closeCert: () => this.setState({ cert: -1 }),
      ev0: s.ev[0], ev1: s.ev[1],
      ev0Cls: s.ev[0] ? 'open' : '', ev1Cls: s.ev[1] ? 'open' : '',
      ev0Label: s.ev[0] ? 'Show less' : 'Read more', ev1Label: s.ev[1] ? 'Show less' : 'Read more',
      toggleEv0: () => { const e = this.state.ev.slice(); e[0] = !e[0]; this.setState({ ev: e }); },
      toggleEv1: () => { const e = this.state.ev.slice(); e[1] = !e[1]; this.setState({ ev: e }); },
      partners: partners,
      fName: s.name, fCompany: s.company, fType: s.btype, fPhone: s.phone, fEmail: s.email, fMsg: s.message,
      onName: set('name'), onCompany: set('company'), onType: set('btype'), onPhone: set('phone'), onEmail: set('email'), onMsg: set('message'),
      noSubmit: (e) => { if (e && e.preventDefault) e.preventDefault(); },
      chips: names.map((label, i) => {
        const on = s.picks.indexOf(i) >= 0;
        return { label: label, cls: on ? 'on' : '', pressed: on, toggle: toggle(i) };
      }),
      waHref: waHref
    };
  }
}

window.mountPage(Component, {"motionFx": true, "introFx": true});
