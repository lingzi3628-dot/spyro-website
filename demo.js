/* Interactive demo theater: scripted scenes inside a simulated app window.
   Pure DOM - no dependencies. Pauses when off screen or when the viewer pauses. */
(function () {
  var root = document.querySelector('[data-demo]');
  if (!root) return;

  var q = function (s) { return root.querySelector(s); };
  var log = q('[data-demo-log]');
  var typed = q('[data-demo-typed]');
  var codeEl = q('[data-demo-code]');
  var fileEl = q('[data-demo-file]');
  var stage = q('[data-demo-stage]');
  var urlEl = q('[data-demo-url]');
  var deployBtn = q('[data-demo-deploy]');
  var appEl = q('[data-demo-app]');
  var sheetEl = q('[data-demo-sheet]');
  var exportBtn = q('[data-demo-export]');
  var toast = q('[data-demo-toast]');
  var waEl = q('[data-demo-wa]');
  var qrEl = q('[data-demo-qr]');
  var qrGrid = q('[data-demo-qr-grid]');
  var badge = q('[data-demo-badge]');
  var playBtn = q('[data-play]');
  var chips = Array.prototype.slice.call(root.querySelectorAll('[data-scene]'));
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var paused = false;
  var visible = false;
  var started = false;
  var runId = 0;
  var current = 'build';

  // ----- timing that respects pause / off-screen / cancellation -----
  function wait(ms, alive) {
    return new Promise(function (resolve) {
      var left = ms;
      var last = performance.now();
      (function tick() {
        if (alive && !alive()) return resolve();
        if (paused || !visible) { last = performance.now(); setTimeout(tick, 120); return; }
        var now = performance.now();
        left -= now - last;
        last = now;
        if (left <= 0) resolve();
        else setTimeout(tick, Math.min(left, 200));
      })();
    });
  }
  var d = function (ms) { return reduce ? Math.min(ms, 120) : ms; };

  // ----- chat -----
  function bubble(kind, text) {
    var el = document.createElement('div');
    el.className = 'bubble ' + kind;
    el.textContent = text;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
  }
  function agent(text) { bubble('agent', text); }
  function sys(text) { bubble('sys', text); }
  async function typeText(text, w, alive) {
    typed.textContent = '';
    for (var i = 0; i < text.length; i++) {
      if (!alive()) return;
      typed.textContent += text[i];
      await w(26);
    }
  }
  function sendUser(text) {
    typed.textContent = '';
    bubble('user', text);
  }

  // ----- stage -----
  function showPane(name) { stage.setAttribute('data-active', name); }

  function hl(line) {
    var esc = line.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; });
    var com = esc.match(/^(.*?)(\/\/.*)$/);
    var codePart = com ? com[1] : esc;
    codePart = codePart.replace(/('[^']*'|`[^`]*`)/g, '<span class="c-str">$1</span>');
    return codePart + (com ? '<span class="c-com">' + com[2] + '</span>' : '');
  }
  async function codeLines(file, lines, w, alive) {
    fileEl.textContent = file;
    codeEl.innerHTML = '';
    for (var i = 0; i < lines.length; i++) {
      if (!alive()) return;
      codeEl.insertAdjacentHTML('beforeend', '<span class="line">' + (hl(lines[i]) || '&nbsp;') + '</span>');
      await w(d(170));
    }
  }

  function habitApp() {
    return [
      '<div class="mock-app">',
      '  <h4>Habits</h4>',
      '  <p class="mock-sub">4 of 6 done today · 12 day streak</p>',
      '  <div class="mock-progress"><span style="width:66%"></span></div>',
      '  <div class="mock-item done"><span class="mock-check">✓</span><span>Drink water</span></div>',
      '  <div class="mock-item done"><span class="mock-check">✓</span><span>Read 20 pages</span></div>',
      '  <div class="mock-item done"><span class="mock-check">✓</span><span>Walk 5k steps</span></div>',
      '  <div class="mock-item done"><span class="mock-check">✓</span><span>No sugar</span></div>',
      '  <div class="mock-item"><span class="mock-check">✓</span><span>Stretch 10 min</span></div>',
      '  <div class="mock-item"><span class="mock-check">✓</span><span>Journal</span></div>',
      '</div>'
    ].join('');
  }

  async function deploy(url, w, alive) {
    deployBtn.textContent = 'Deploying…';
    await w(d(800));
    if (!alive()) return;
    deployBtn.textContent = 'Deployed ✓';
    deployBtn.classList.add('done');
    urlEl.textContent = url;
    await w(d(500));
  }

  var SHEET_ROWS = [
    ['Jan', '120', '24,000'],
    ['Feb', '146', '29,200'],
    ['Mar', '131', '26,200'],
    ['Apr', '168', '33,600'],
    ['May', '152', '30,400'],
    ['Jun', '171', '34,200']
  ];
  async function fillSheet(w, alive) {
    sheetEl.innerHTML = '<thead><tr><th>Month</th><th>Units</th><th>Revenue (KSh)</th></tr></thead><tbody></tbody>';
    var tbody = sheetEl.querySelector('tbody');
    for (var i = 0; i < SHEET_ROWS.length; i++) {
      if (!alive()) return;
      var r = SHEET_ROWS[i];
      tbody.insertAdjacentHTML('beforeend', '<tr><td>' + r[0] + '</td><td class="num">' + r[1] + '</td><td class="num">' + r[2] + '</td></tr>');
      await w(d(190));
    }
    tbody.insertAdjacentHTML('beforeend', '<tr class="total"><td>Total</td><td class="num">888</td><td class="num">177,600</td></tr>');
  }

  var WA = [
    { in: true, text: 'Hi, do you have the orange hoodie in M?', t: '10:02' },
    { in: false, text: 'Yes! M is in stock - KSh 2,400. Shall I reserve it?', t: '10:02' },
    { in: true, text: 'Yes please 🙏', t: '10:03' },
    { in: false, text: 'Reserved. Pay via M-Pesa till 123456 and it ships today.', t: '10:03' },
    { in: true, text: 'Paid ✅', t: '10:05' },
    { in: false, text: 'Confirmed - order #1042, receipt sent. Asante!', t: '10:05' }
  ];
  async function waMessages(w, alive) {
    for (var i = 0; i < WA.length; i++) {
      if (!alive()) return;
      var m = WA[i];
      waEl.insertAdjacentHTML('beforeend', '<div class="wa-msg ' + (m.in ? 'in' : 'out') + '">' + m.text + '<span class="t">' + m.t + ' ✓✓</span></div>');
      waEl.scrollTop = waEl.scrollHeight;
      await w(d(m.in ? 650 : 850));
    }
  }

  // ----- scenes -----
  var scenes = {
    build: async function (w, alive) {
      showPane('code');
      await typeText('Build me a habit tracker app', w, alive);
      if (!alive()) return;
      sendUser('Build me a habit tracker app');
      await w(d(550));
      agent('Plan: React + SQLite, 3 screens. Writing the code…');
      await w(d(350));
      await codeLines('server/api.ts', [
        "import { db } from './db'",
        "import { app } from './server'",
        "",
        "// create a habit",
        "app.post('/habits', (req, res) => {",
        "  const habit = db.habits.insert(req.body)",
        "  res.json(habit)",
        "})",
        "",
        "// today's progress",
        "app.get('/habits/today', (_req, res) => {",
        "  res.json(db.habits.today())",
        "})"
      ], w, alive);
      if (!alive()) return;
      await w(d(450));
      agent('Installing dependencies and starting the dev server…');
      await w(d(750));
      appEl.innerHTML = habitApp();
      urlEl.textContent = 'localhost:5173';
      showPane('preview');
      await w(d(850));
      agent('It runs - preview is live, no errors.');
      await w(d(550));
      await deploy('habit-tracker.spyro.app', w, alive);
      if (!alive()) return;
      agent('Deployed 🎉 Want me to add reminders next?');
      await w(d(1500));
    },

    sheet: async function (w, alive) {
      showPane('code');
      sys('New chat');
      await w(d(450));
      await typeText('Create a demo sales spreadsheet', w, alive);
      if (!alive()) return;
      sendUser('Create a demo sales spreadsheet');
      await w(d(500));
      agent('Building demo-sales.xlsx with 6 months of data…');
      await w(d(550));
      showPane('sheet');
      await fillSheet(w, alive);
      if (!alive()) return;
      agent('Done - 6 rows plus totals. Exporting for you…');
      await w(d(550));
      exportBtn.textContent = 'Exported ✓';
      toast.classList.add('show');
      await w(d(1300));
      agent('demo-sales.xlsx saved to your Downloads.');
      await w(d(1200));
    },

    wa: async function (w, alive) {
      showPane('code');
      await typeText('Build a WhatsApp sales agent for my shop', w, alive);
      if (!alive()) return;
      sendUser('Build a WhatsApp sales agent for my shop');
      await w(d(500));
      agent('Writing the webhook + sales agent…');
      await w(d(300));
      await codeLines('agent/whatsapp.ts', [
        "// WhatsApp webhook",
        "app.post('/wa', async (req, res) => {",
        "  const msg = parse(req.body)",
        "  const reply = await salesAgent(msg.text)",
        "  await wa.send(msg.from, reply)",
        "  res.sendStatus(200)",
        "})",
        "",
        "// the sales agent",
        "async function salesAgent(text) {",
        "  const item = await catalog.search(text)",
        "  return item.inStock",
        "    ? `Yes! ${item.price} - shall I reserve it?`",
        "    : 'Sold out - want a similar item?'",
        "}"
      ], w, alive);
      if (!alive()) return;
      await w(d(450));
      agent('Code is ready. Scan the QR to link your WhatsApp…');
      waEl.innerHTML = '';
      badge.classList.remove('show');
      qrEl.classList.remove('hide');
      showPane('phone');
      await w(d(1900));
      qrEl.classList.add('hide');
      await w(d(400));
      await waMessages(w, alive);
      if (!alive()) return;
      badge.classList.add('show');
      agent('Linked. 3 customers answered, 1 sale closed - KSh 2,400.');
      await w(d(1400));
    }
  };

  // ----- playback -----
  var order = ['build', 'sheet', 'wa'];

  function reset() {
    log.innerHTML = '';
    typed.textContent = '';
    codeEl.innerHTML = '';
    appEl.innerHTML = '';
    sheetEl.innerHTML = '';
    waEl.innerHTML = '';
    toast.classList.remove('show');
    exportBtn.textContent = 'Export XLSX';
    badge.classList.remove('show');
    qrEl.classList.remove('hide');
    stage.removeAttribute('data-active');
    urlEl.textContent = 'localhost:5173';
    deployBtn.textContent = 'Deploy';
    deployBtn.classList.remove('done');
  }

  function updateChips() {
    chips.forEach(function (c) { c.classList.toggle('active', c.getAttribute('data-scene') === current); });
  }

  async function run(id) {
    var my = ++runId;
    current = id;
    updateChips();
    reset();
    var alive = function () { return my === runId; };
    var w = function (ms) { return wait(ms, alive); };
    await scenes[id](w, alive);
    if (!alive()) return;
    await w(1100);
    if (!alive()) return;
    run(order[(order.indexOf(id) + 1) % order.length]);
  }

  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var id = c.getAttribute('data-scene');
      if (id !== current) run(id);
    });
  });

  playBtn.addEventListener('click', function () {
    paused = !paused;
    playBtn.textContent = paused ? '▶' : '❚❚';
    playBtn.setAttribute('aria-label', paused ? 'Play the demo' : 'Pause the demo');
  });

  // QR pattern
  for (var i = 0; i < 81; i++) {
    var cell = document.createElement('i');
    if (Math.random() < 0.45) cell.className = 'on';
    qrGrid.appendChild(cell);
  }

  // Start when scrolled into view
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && !started) { started = true; run('build'); }
    }, { threshold: 0.2 }).observe(root);
  } else {
    visible = true;
    started = true;
    run('build');
  }
})();
