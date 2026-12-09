/* =====================================================================
   HASHAAM.SHAHID // SYS.2026 — HUD interactions
   No libraries. Everything degrades to a readable static page without JS.
   ===================================================================== */
(() => {
'use strict';

/* ---------------------------------------------------------------------
   CUSTOMIZE: contact details and links.
   Any link left as '' keeps its badge hidden, so nothing dead ever shows.
   --------------------------------------------------------------------- */
const SITE = {
  email: 'me@hashaamshahid.com',
  linkedin: 'https://www.linkedin.com/in/hsyz/',
  steam: '',   // e.g. 'https://store.steampowered.com/app/XXXXXX/Hollow_Echoes/' or a portfolio URL
  x: ''        // e.g. 'https://x.com/yourhandle'
};

/* ---------------------------------------------------------------------
   CUSTOMIZE: mission briefings shown in the modal.
   Card titles, tags and summaries live in index.html; this holds the
   extra detail. Objective / strategy text is DRAFT COPY written from the
   one-line summaries — edit it to match exactly what you did.
   --------------------------------------------------------------------- */
const MISSIONS = {
  'msn-01': {
    objective: 'Build a dependable publisher and user-acquisition partner pipeline for a 12-title portfolio of RPG and puzzle games, so the strongest titles get funded distribution instead of waiting on organic reach.',
    strategy: [
      'Co-lead business development and UA partnership outreach across publishers and acquisition networks.',
      'Lead pitches with each title’s retention and monetisation signals, so partners evaluate data rather than a trailer.',
      'Tailor each pitch to the partner’s genre focus and markets instead of sending one deck to everyone.',
      'Run the partner pipeline like a sales funnel: first contact, qualified, in test, signed.'
    ],
    metrics: [['12+', 'Titles in the portfolio'], ['RPG + PUZZLE', 'Genres being scaled'], ['GLOBAL', 'Publisher & UA partner pipeline']],
    stack: ['UA & publisher partnerships', 'KPI & cohort dashboards', 'Retention / LTV analysis', 'Pitch decks']
  },
  'msn-02': {
    objective: 'Concept and build a post-war psychological horror experience for PC, made for release on Steam, that carries its tension through atmosphere and world-building.',
    strategy: [
      'Develop the concept and narrative framework around a world shaped by the aftermath of war.',
      'Build environments in Unity where lighting, sound and space do the storytelling.',
      'Structure the project around the Steam release pipeline from the start rather than retrofitting it at the end.'
    ],
    metrics: [['UNITY', 'Engine'], ['PC / STEAM', 'Platform'], ['NARRATIVE', 'Environment-led storytelling']],
    stack: ['Unity', 'C#', 'Narrative design', 'Environment design', 'Steam pipeline']
  },
  'msn-03': {
    objective: 'Find the fun fast: prototype tactile pegboard puzzle mechanics for mobile and a light-gun arcade experience playable straight in the browser.',
    strategy: [
      'Build the core interaction first and test whether it feels satisfying before investing in content.',
      'Custom 2D and 3D sprite pipelines, so new art drops into a prototype without rework.',
      'Iterate the core loop for retention: short sessions with a clear reason to play one more round.'
    ],
    metrics: [['MOBILE + WEB', 'Target platforms'], ['2D / 3D', 'Custom sprite pipelines'], ['CORE LOOP', 'Built for retention']],
    stack: ['Unity', 'HTML / JS', 'Sprite pipelines', 'AI-assisted art', 'Rapid prototyping']
  },
  'msn-04': {
    objective: 'Stand up CEGA Pakistan — a federally funded gaming and animation ecosystem programme — taking training, incubation and co-working from zero to live delivery.',
    strategy: [
      'Designed and scaled the intake funnel through digital campaigns, university roadshows, PR placements and partner amplification.',
      'Engineered centralised operational dashboards and an application reconciliation system to validate every builder.',
      'Standardised governance, SOPs and reporting for audit-ready compliance with Ignite National Technology Fund requirements.',
      'Orchestrated delivery across LUMS, SectionSoft, TechSol, HUM Network and AGON in two cities, with no delivery slippage.'
    ],
    metrics: [['727+', 'Validated builders'], ['4,000+', 'Training applications'], ['2 CITIES', 'Zero delivery slippage']],
    stack: ['Live analytics dashboards', 'Application reconciliation', 'SOP & governance frameworks', 'Google Sheets', 'Power BI']
  },
  'msn-05': {
    objective: 'Launch and grow online storefronts for multiple commercial brands, with every unit of ad spend traceable to a result.',
    strategy: [
      'Full-stack storefront deployment, from build through launch.',
      'Conversion tracking wired with gtag.js, so each campaign reports what it actually returned.',
      'Paid acquisition across Meta and Google, with budget moved toward what converts.',
      'End-to-end funnel architecture: ad, landing page, product, checkout.'
    ],
    metrics: [['META + GOOGLE', 'Paid acquisition channels'], ['END-TO-END', 'Funnel architecture'], ['MULTI-BRAND', 'Commercial ventures']],
    stack: ['Shopify', 'gtag.js', 'Google Ads', 'Meta Ads Manager', 'Conversion tracking']
  }
};

/* --------------------------------------------------------------------- */
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
const pad = (n, w) => String(n).padStart(w, '0');

/* HUD height feeds the scroll offsets in CSS */
const hud = $('#hud');
function syncHud() { document.documentElement.style.setProperty('--hud-h', hud.offsetHeight + 'px'); }
syncHud();
if ('ResizeObserver' in window) new ResizeObserver(syncHud).observe(hud);

/* =====================================================================
   Sound FX — Web Audio blips, muted until the visitor turns them on
   ===================================================================== */
const sfxBtn = $('#sfxBtn');
let audio = null;
let sfxOn = false;

function tone(freq, dur, type, gain, delay) {
  if (!sfxOn || !audio) return;
  const t = audio.currentTime + (delay || 0);
  const o = audio.createOscillator();
  const g = audio.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(audio.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}
const sfx = {
  hover() { tone(1480, 0.025, 'sine', 0.012); },
  click() { tone(880, 0.045, 'square', 0.02); tone(1320, 0.05, 'square', 0.016, 0.04); },
  level() { tone(660, 0.09, 'triangle', 0.04); tone(990, 0.14, 'triangle', 0.04, 0.09); },
  unlock() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, 'triangle', 0.045, i * 0.08)); }
};

sfxBtn.addEventListener('click', () => {
  sfxOn = !sfxOn;
  if (sfxOn) {
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
    } catch (err) {
      sfxOn = false;
    }
  }
  sfxBtn.setAttribute('aria-pressed', String(sfxOn));
  sfxBtn.textContent = 'SFX: ' + (sfxOn ? 'ON' : 'OFF');
  sfx.click();
});

const SOUNDY = '.btn, .filter, .tab, .class-node, .skill-btn, .mission, .hud-nav a, .link-badge';
let lastHover = null;
let lastHoverAt = 0;
document.addEventListener('pointerover', e => {
  if (!sfxOn) return;
  const el = e.target.closest(SOUNDY);
  if (!el || el === lastHover) return;
  lastHover = el;
  const now = performance.now();
  if (now - lastHoverAt < 70) return;
  lastHoverAt = now;
  sfx.hover();
});
document.addEventListener('pointerout', e => {
  if (lastHover && !lastHover.contains(e.relatedTarget)) lastHover = null;
});
document.addEventListener('click', e => {
  if (sfxOn && e.target.closest(SOUNDY)) sfx.click();
});

/* =====================================================================
   Achievements
   ===================================================================== */
const ACH = {
  analyst:   { n: 'Field Analyst',      d: 'Inspected three mission briefings.' },
  loadout:   { n: 'Loadout Inspected',  d: 'Checked every arsenal loadout.' },
  tree:      { n: 'Skill Tree Mapped',  d: 'Traced all three class branches.' },
  uplink:    { n: 'Uplink Established', d: 'Opened the comms terminal.' },
  clearance: { n: 'Full Clearance',     d: 'Read the complete briefing, top to bottom.' }
};
const TOTAL = Object.keys(ACH).length;
const earned = new Set();
const toastBox = $('#toasts');
const achCount = $('#achCount');
const TROPHY = '<svg viewBox="0 0 38 38" aria-hidden="true"><polygon points="19,2 34,10.5 34,27.5 19,36 4,27.5 4,10.5" fill="rgba(56,189,248,0.14)" stroke="#38BDF8" stroke-width="1.6"/><path d="M12.5 19.5l4.5 4.5 8.5-9.5" fill="none" stroke="#F8FAFC" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function renderCount() { achCount.innerHTML = 'ACH <b>' + earned.size + '</b>/' + TOTAL; }
renderCount();

function unlock(id) {
  if (earned.has(id) || !ACH[id]) return;
  earned.add(id);
  renderCount();
  sfx.unlock();
  const t = document.createElement('div');
  t.className = 'toast ch';
  t.innerHTML = TROPHY + '<div><p class="t-k">ACHIEVEMENT UNLOCKED</p><p class="t-n"></p><p class="t-d"></p></div>';
  t.querySelector('.t-n').textContent = ACH[id].n;
  t.querySelector('.t-d').textContent = ACH[id].d;
  toastBox.appendChild(t);
  while (toastBox.children.length > 3) toastBox.firstElementChild.remove();
  setTimeout(() => {
    t.classList.add('out');
    setTimeout(() => t.remove(), 400);
  }, 4200);
}

/* =====================================================================
   Scroll-linked XP bar and chapter unlocks
   ===================================================================== */
const LEVELS = [
  { id: 'briefing', name: 'BRIEFING' },
  { id: 'questlog', name: 'QUEST LOG' },
  { id: 'arsenal', name: 'ARSENAL' },
  { id: 'skilltree', name: 'SKILL TREE' },
  { id: 'comms', name: 'COMMS' }
];
const sections = LEVELS.map(l => document.getElementById(l.id));
const navLinks = $$('.hud-nav a');
const xpFill = $('#xpFill');
const xpNum = $('#xpNum');
const xpLvl = $('#xpLvl');
const xpTrack = $('#xpTrack');
let ticks = [];
let current = -1;
let reached = 0;
let ticking = false;
const SWITCH_AT = 0.4;   // a chapter becomes current once its top passes 40% of the viewport

function maxScroll() { return Math.max(1, document.documentElement.scrollHeight - window.innerHeight); }

function buildTicks() {
  ticks.forEach(t => t.remove());
  ticks = [];
  const m = maxScroll();
  sections.forEach((s, i) => {
    if (i === 0 || !s) return;
    const top = s.getBoundingClientRect().top + window.scrollY;
    const at = Math.min(1, Math.max(0, (top - window.innerHeight * SWITCH_AT) / m));
    const tk = document.createElement('i');
    tk.className = 'xp-tick';
    tk.style.left = (at * 100).toFixed(2) + '%';
    tk.dataset.at = String(at);
    xpTrack.appendChild(tk);
    ticks.push(tk);
  });
}

function setLevel(i) {
  if (i === current) return;
  current = i;
  xpLvl.textContent = 'LVL ' + pad(i + 1, 2) + ' // ' + LEVELS[i].name;
  navLinks.forEach((a, k) => {
    a.classList.toggle('is-current', k === i);
    if (k <= i) a.classList.add('is-unlocked');
  });
  if (i > reached) {
    reached = i;
    xpLvl.classList.remove('flash');
    void xpLvl.offsetWidth;
    xpLvl.classList.add('flash');
    sfx.level();
  }
  if (i === LEVELS.length - 1) unlock('uplink');
}

function onScroll() {
  ticking = false;
  const m = maxScroll();
  const pct = Math.min(1, Math.max(0, window.scrollY / m));
  xpFill.style.transform = 'scaleX(' + pct.toFixed(4) + ')';
  xpNum.innerHTML = 'XP <b>' + pad(Math.round(pct * 1000), 4) + '</b>/1000';
  const line = window.innerHeight * SWITCH_AT;
  let idx = 0;
  sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= line) idx = i; });
  if (pct > 0.985) idx = LEVELS.length - 1;
  setLevel(idx);
  ticks.forEach(t => t.classList.toggle('on', pct + 0.001 >= parseFloat(t.dataset.at)));
  if (pct > 0.985 && document.documentElement.scrollHeight > window.innerHeight * 1.5) unlock('clearance');
}
function requestTick() {
  if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
}
window.addEventListener('scroll', requestTick, { passive: true });
window.addEventListener('resize', () => { buildTicks(); requestTick(); });
window.addEventListener('load', () => { buildTicks(); requestTick(); });
buildTicks();
onScroll();

/* Mobile menu */
const menuBtn = $('#menuBtn');
const nav = $('#hudnav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.textContent = open ? 'CLOSE' : 'MENU';
}
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
navLinks.forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
});

/* =====================================================================
   Hero stat counters
   ===================================================================== */
function countUp(el) {
  const to = parseInt(el.dataset.count, 10);
  const suf = el.dataset.suffix || '';
  const t0 = performance.now();
  const dur = 1200;
  (function frame(now) {
    const p = Math.min(1, (now - t0) / dur);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(to * e) + suf;
    if (p < 1) requestAnimationFrame(frame);
  })(t0);
}
function decode(el) {
  const final = el.dataset.decode;
  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/<>';
  const total = 24;
  let n = 0;
  const iv = setInterval(() => {
    n++;
    const reveal = Math.floor(final.length * n / total);
    let out = '';
    for (let i = 0; i < final.length; i++) {
      const ch = final[i];
      out += (i < reveal || ch === ' ' || ch === '-') ? ch : glyphs[Math.floor(Math.random() * glyphs.length)];
    }
    el.textContent = out;
    if (n >= total) { clearInterval(iv); el.textContent = final; }
  }, 42);
}
if (!reduced) {
  $$('[data-count]').forEach(el => { el.textContent = '0' + (el.dataset.suffix || ''); });
  setTimeout(() => {
    $$('[data-count]').forEach(countUp);
    $$('[data-decode]').forEach(decode);
  }, 350);
}

/* =====================================================================
   Quest log: filters
   ===================================================================== */
const filters = $$('.filter');
const cards = $$('.mission');
const filterStatus = $('#filterStatus');

filters.forEach(f => f.addEventListener('click', () => {
  const cat = f.dataset.filter;
  filters.forEach(x => x.setAttribute('aria-pressed', String(x === f)));
  let shown = 0;
  cards.forEach(c => {
    const show = cat === 'all' || c.dataset.cat === cat;
    c.hidden = !show;
    if (show) {
      shown++;
      c.classList.remove('enter');
      void c.offsetWidth;
      c.classList.add('enter');
    }
  });
  filterStatus.textContent = 'Showing ' + shown + ' of ' + cards.length + ' missions';
  requestAnimationFrame(() => { buildTicks(); requestTick(); });
}));

/* =====================================================================
   Tactical mission briefing modal
   ===================================================================== */
const dlg = $('#brief');
const inspected = new Set();
let opener = null;
let openId = null;

function visibleCards() { return cards.filter(c => !c.hidden); }

function fillBrief(card) {
  const id = card.dataset.mission;
  const d = MISSIONS[id];
  if (!d) return;
  openId = id;
  $('#briefKicker').textContent = 'TACTICAL MISSION BRIEFING // ' + $('.m-id', card).textContent;
  $('#briefTitle').textContent = $('h3', card).textContent;
  const tag = $('.tag', card);
  const bt = $('#briefTag');
  bt.className = tag.className;
  bt.textContent = tag.textContent;
  $('#briefObjective').textContent = d.objective;

  const strat = $('#briefStrategy');
  strat.textContent = '';
  d.strategy.forEach(s => {
    const li = document.createElement('li');
    li.textContent = s;
    strat.appendChild(li);
  });

  const mg = $('#briefMetrics');
  mg.textContent = '';
  d.metrics.forEach(m => {
    const el = document.createElement('div');
    el.className = 'metric ch';
    el.innerHTML = '<b></b><span></span>';
    el.querySelector('b').textContent = m[0];
    el.querySelector('span').textContent = m[1];
    mg.appendChild(el);
  });

  const stack = $('#briefStack');
  stack.textContent = '';
  d.stack.forEach(s => {
    const li = document.createElement('li');
    li.textContent = s;
    stack.appendChild(li);
  });

  const vis = visibleCards();
  $('#briefPos').textContent = 'MISSION ' + (vis.indexOf(card) + 1) + ' OF ' + vis.length;
  $('#briefPrev').disabled = vis.length < 2;
  $('#briefNext').disabled = vis.length < 2;
  $('.brief-scroll', dlg).scrollTop = 0;

  inspected.add(id);
  if (inspected.size >= 3) unlock('analyst');
}

function openBrief(card, from) {
  opener = from || document.activeElement;
  fillBrief(card);
  if (typeof dlg.showModal === 'function') {
    if (!dlg.open) dlg.showModal();
  } else {
    dlg.setAttribute('open', '');
  }
}
function closeBrief() {
  if (typeof dlg.close === 'function') dlg.close();
  else { dlg.removeAttribute('open'); restoreFocus(); }
}
function restoreFocus() {
  if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
}
function stepBrief(dir) {
  const vis = visibleCards();
  const at = vis.findIndex(c => c.dataset.mission === openId);
  const next = vis[(at + dir + vis.length) % vis.length];
  if (next) fillBrief(next);
}

cards.forEach(c => {
  $('.m-open', c).addEventListener('click', e => openBrief(c, e.currentTarget));
});
$('#briefPrev').addEventListener('click', () => stepBrief(-1));
$('#briefNext').addEventListener('click', () => stepBrief(1));
$('#briefClose').addEventListener('click', closeBrief);
dlg.addEventListener('click', e => { if (e.target === dlg) closeBrief(); });   // click on the backdrop
dlg.addEventListener('close', restoreFocus);
dlg.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') stepBrief(1);
  else if (e.key === 'ArrowLeft') stepBrief(-1);
});

/* =====================================================================
   Arsenal: loadout tabs
   ===================================================================== */
const tabs = $$('.tabs [role="tab"]');
const panels = $$('.arsenal-panel');
const seenTabs = new Set();

function selectTab(tab, focus) {
  tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
  });
  panels.forEach(p => {
    const on = p.id === tab.getAttribute('aria-controls');
    p.hidden = !on;
    if (on) {
      const grid = $('.loadout', p);
      grid.classList.remove('show');
      void grid.offsetWidth;
      grid.classList.add('show');
    }
  });
  if (focus) tab.focus();
  seenTabs.add(tab.id);
  if (seenTabs.size >= tabs.length) unlock('loadout');
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => selectTab(t));
  t.addEventListener('keydown', e => {
    let k = null;
    if (e.key === 'ArrowRight') k = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') k = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') k = 0;
    else if (e.key === 'End') k = tabs.length - 1;
    if (k !== null) { e.preventDefault(); selectTab(tabs[k], true); }
  });
});
$$('.loadout').forEach(g => $$('.module', g).forEach((m, i) => m.style.setProperty('--i', i)));
if (tabs[0]) seenTabs.add(tabs[0].id);   // the first loadout is on screen from the start

/* =====================================================================
   Skill tree
   ===================================================================== */
const tree = $('#tree');
const branches = $$('.branch');
const tdK = $('#tdK');
const tdN = $('#tdN');
const tdD = $('#tdD');
const traced = new Set();

function activate(branch, byUser) {
  branches.forEach(b => {
    const on = b === branch;
    b.classList.toggle('is-active', on);
    $('.class-node', b).setAttribute('aria-pressed', String(on));
  });
  tree.classList.add('has-active');
  branch.classList.remove('lit');
  void branch.offsetWidth;
  branch.classList.add('lit');
  $$('.skill-btn').forEach(s => s.setAttribute('aria-pressed', 'false'));
  tdK.textContent = $('.cn-k', branch).textContent + ' // CLASS ACTIVE';
  tdN.textContent = $('.cn-n', branch).textContent;
  tdD.textContent = branch.dataset.desc;
  if (byUser) {
    traced.add(branch.dataset.class);
    if (traced.size >= branches.length) unlock('tree');
  }
}
branches.forEach(b => {
  $('.class-node', b).addEventListener('click', () => activate(b, true));
  $$('.skill-btn', b).forEach((s, i) => {
    s.parentElement.style.setProperty('--i', i);
    s.addEventListener('click', () => {
      if (!b.classList.contains('is-active')) activate(b, true);
      $$('.skill-btn').forEach(x => x.setAttribute('aria-pressed', String(x === s)));
      tdK.textContent = $('.cn-k', b).textContent + ' // SKILL NODE';
      tdN.textContent = s.textContent.trim();
      tdD.textContent = s.dataset.desc;
    });
  });
});
if (branches[0]) activate(branches[0], false);   // open on a working state, without awarding anything

/* =====================================================================
   Comms terminal
   ===================================================================== */
$$('[data-link]').forEach(a => {
  const url = SITE[a.dataset.link];
  if (url) { a.href = url; a.hidden = false; }
  else a.hidden = true;
});
$$('[data-email]').forEach(a => {
  a.href = 'mailto:' + SITE.email;
  if (a.dataset.email === 'text') a.textContent = SITE.email;
});

const copyBtn = $('#copyEmail');
const copyStatus = $('#copyStatus');
copyBtn.addEventListener('click', async () => {
  let ok = false;
  try {
    await navigator.clipboard.writeText(SITE.email);
    ok = true;
  } catch (err) {
    const ta = document.createElement('textarea');
    ta.value = SITE.email;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.select();
    try { ok = document.execCommand('copy'); } catch (err2) { ok = false; }
    ta.remove();
  }
  copyBtn.textContent = ok ? '[ COPIED ✓ ]' : '[ COPY BLOCKED ]';
  copyStatus.classList.toggle('err', !ok);
  copyStatus.textContent = ok ? 'ADDRESS COPIED TO CLIPBOARD' : 'SELECT THE ADDRESS ABOVE TO COPY IT';
  setTimeout(() => { copyBtn.textContent = '[ COPY EMAIL ]'; }, 2400);
  unlock('uplink');
});

const form = $('#commsForm');
const termStatus = $('#termStatus');
function setStatus(text, err) {
  termStatus.textContent = text;
  termStatus.classList.toggle('err', !!err);
}
form.addEventListener('submit', e => {
  e.preventDefault();
  const fName = $('#f-name');
  const fType = $('#f-type');
  const fMsg = $('#f-msg');
  const name = fName.value.trim();
  const org = $('#f-org').value.trim();
  const type = fType.value;
  const msg = fMsg.value.trim();
  const missing = !name ? fName : !type ? fType : !msg ? fMsg : null;
  if (missing) {
    setStatus('NAME, MISSION TYPE AND MESSAGE ARE REQUIRED', true);
    missing.focus();
    return;
  }
  const subject = '[' + type + '] ' + name + (org ? ' — ' + org : '');
  const body = 'Name: ' + name + '\nOrganization / Studio: ' + (org || '—') + '\nMission type: ' + type + '\n\n' + msg + '\n';
  window.location.href = 'mailto:' + SITE.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  setStatus('DRAFT OPENED IN YOUR EMAIL APP — PRESS SEND THERE TO TRANSMIT', false);
  unlock('uplink');
});

/* "Initiate mission" CTAs land on the form, ready to type */
$$('[data-cta="contact"]').forEach(a => a.addEventListener('click', () => {
  unlock('uplink');
  setTimeout(() => { const f = $('#f-name'); if (f) f.focus({ preventScroll: true }); }, reduced ? 60 : 750);
}));

/* Terminal boot sequence types itself the first time Comms comes into view */
const boot = $('#boot');
const BOOT = [
  '&gt; establishing uplink ........ <span class="ok">OK</span>',
  '&gt; routing to ' + SITE.email.replace(/[<>&]/g, '') + ' ... <span class="ok">OK</span>',
  '&gt; channel open. awaiting transmission'
];
let booted = false;
function runBoot() {
  if (booted) return;
  booted = true;
  boot.innerHTML = '';
  let line = 0;
  (function next() {
    if (line >= BOOT.length) { boot.insertAdjacentHTML('beforeend', '<span class="cursor"></span>'); return; }
    const row = document.createElement('div');
    boot.appendChild(row);
    const html = BOOT[line];
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    const plain = tmp.textContent;
    let c = 0;
    const iv = setInterval(() => {
      c += 2;
      row.textContent = plain.slice(0, c);
      if (c >= plain.length) {
        clearInterval(iv);
        row.innerHTML = html;
        line++;
        setTimeout(next, 160);
      }
    }, 18);
  })();
}
if (!reduced && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) { runBoot(); io.disconnect(); }
  }, { threshold: 0.25 });
  io.observe($('#comms'));
}
})();
