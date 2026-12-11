(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var hasIO = 'IntersectionObserver' in window;

  /* Theme toggle */
  $('#theme').addEventListener('click', function () {
    var dark = root.getAttribute('data-theme') === 'dark' ||
      (!root.getAttribute('data-theme') && !window.matchMedia('(prefers-color-scheme: light)').matches);
    root.setAttribute('data-theme', dark ? 'light' : 'dark');
  });

  /* Toast and copy */
  var toast = $('#toast'), toastTimer;
  function say(msg) {
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }
  function copyText(text, label, source) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      if (ok) { say(label + ' copied'); return; }
      if (source) {
        var r = document.createRange(); r.selectNodeContents(source);
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      }
      say('Press Ctrl+C or Cmd+C to copy ' + label.toLowerCase());
    }
    try { navigator.clipboard.writeText(text).then(function () { say(label + ' copied'); }, fallback); }
    catch (e) { fallback(); }
  }
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      copyText(b.getAttribute('data-copy'), b.getAttribute('data-label') || 'Text', b.previousElementSibling && b.previousElementSibling.querySelector('.v'));
    });
  });

  /* Scroll reveal (only elements below the fold get a start offset) */
  if (hasIO && !reduce.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('pre'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add('pre'); io.observe(el); }
    });
  }

  /* Active nav link */
  var links = $$('nav.main a');
  if (hasIO) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id ? 'true' : 'false'); });
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    ['projects', 'stack', 'contact'].forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* Scroll progress and timeline fill */
  var prog = $('#progress'), tl = $('#timeline'), ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var max = root.scrollHeight - window.innerHeight;
      prog.style.setProperty('--sp', max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)).toFixed(4) : 0);
      if (tl) {
        var r = tl.getBoundingClientRect();
        tl.style.setProperty('--p', Math.min(1, Math.max(0, (window.innerHeight * 0.7 - r.top) / r.height)).toFixed(4));
      }
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* Count-up numbers (only those below the fold; the rest keep their final value) */
  function countUp(el) {
    var t = parseFloat(el.getAttribute('data-count')), start = performance.now();
    (function step(now) {
      var k = Math.min(1, (now - start) / 1100), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(t * e);
      if (k < 1) requestAnimationFrame(step);
    })(start);
  }
  if (hasIO && !reduce.matches) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) cio.observe(el);
    });
  }

  /* Rotating headline word and status value */
  function cycle(el, words, every, fade) {
    var i = 0;
    setInterval(function () {
      if (document.hidden) return;
      el.classList.add('out');
      setTimeout(function () { i = (i + 1) % words.length; el.textContent = words[i]; el.classList.remove('out'); }, fade);
    }, every);
  }
  var sw = $('#swap');
  if (sw && !reduce.matches) cycle(sw, sw.getAttribute('data-words').split('|'), 2800, 350);
  var st = $('#status');
  if (st && !reduce.matches) {
    var vals = ['shipping', 'testing', 'reviewing', 'deploying'], si = 0;
    setInterval(function () { if (!document.hidden) { si = (si + 1) % vals.length; st.textContent = vals[si]; } }, 2200);
  }

  /* Pointer spotlight on cards and tiles, subtle tilt on project cards */
  $$('.card, .tile').forEach(function (c) {
    var isCard = c.classList.contains('card');
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
      if (isCard && fine.matches && !reduce.matches) {
        c.style.setProperty('--ry', ((x / r.width - 0.5) * 5).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((0.5 - y / r.height) * 4).toFixed(2) + 'deg');
      }
    });
    c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });

  /* Hero network graph */
  (function () {
    var cv = $('#net'), hero = $('.hero');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), w = 0, h = 0, nodes = [], mouse = { x: -9999, y: -9999 };
    var col = { a: '#43E0C8', b: '#FF8566' }, raf = 0, visible = true;
    function colors() {
      var cs = getComputedStyle(root);
      col.a = cs.getPropertyValue('--accent').trim() || col.a;
      col.b = cs.getPropertyValue('--accent-2').trim() || col.b;
    }
    function size() {
      var r = hero.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(18, Math.min(64, Math.round(w * h / 21000)));
      nodes = [];
      for (var i = 0; i < n; i++) {
        nodes.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28, r: 1 + Math.random() * 1.5, hot: Math.random() < 0.13 });
      }
    }
    function draw(move) {
      ctx.clearRect(0, 0, w, h);
      var D = Math.min(150, Math.max(90, w / 9)), D2 = D * D, DM = D * 1.5, DM2 = DM * DM, t = performance.now() / 600, i, j, a, b, dx, dy, d2;
      if (move) {
        for (i = 0; i < nodes.length; i++) {
          a = nodes[i]; a.x += a.vx; a.y += a.vy;
          if (a.x < 0 || a.x > w) a.vx *= -1;
          if (a.y < 0 || a.y > h) a.vy *= -1;
        }
      }
      ctx.lineWidth = 1;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j]; dx = a.x - b.x; dy = a.y - b.y; d2 = dx * dx + dy * dy;
          if (d2 < D2) {
            ctx.globalAlpha = (1 - d2 / D2) * 0.38; ctx.strokeStyle = (a.hot || b.hot) ? col.b : col.a;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        dx = a.x - mouse.x; dy = a.y - mouse.y; d2 = dx * dx + dy * dy;
        if (d2 < DM2) {
          ctx.globalAlpha = (1 - d2 / DM2) * 0.75; ctx.strokeStyle = col.a;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i]; ctx.globalAlpha = 0.9; ctx.fillStyle = a.hot ? col.b : col.a;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.hot ? a.r * (1.5 + 0.5 * Math.sin(t + i)) : a.r, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function frame() { draw(true); raf = (visible && !reduce.matches && !document.hidden) ? requestAnimationFrame(frame) : 0; }
    function start() { if (!raf && !reduce.matches) raf = requestAnimationFrame(frame); }
    colors(); size(); draw(false); start();
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      mouse.x = x; mouse.y = y; hero.style.setProperty('--hx', x + 'px'); hero.style.setProperty('--hy', y + 'px');
    });
    hero.addEventListener('pointerleave', function () { mouse.x = mouse.y = -9999; });
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); draw(false); }, 150); });
    new MutationObserver(function () { colors(); if (!raf) draw(false); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    window.matchMedia('(prefers-color-scheme: light)').addEventListener && window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', function () { colors(); if (!raf) draw(false); });
    if (hasIO) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) start(); }).observe(hero);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
  })();

  /* Contact form */
  var form = $('#contact-form'), result = $('#result');
  var rules = {
    name: function (v) { return v.trim().length < 2 ? 'Enter your name (at least 2 characters).' : ''; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter a valid email address, like name@example.com.'; },
    message: function (v) { return v.trim().length < 20 ? 'Write at least 20 characters so I know how to help (' + v.trim().length + ' so far).' : ''; }
  };
  function check(id) {
    var el = document.getElementById(id), msg = rules[id](el.value);
    document.getElementById(id + '-err').textContent = msg;
    if (msg) { el.setAttribute('aria-invalid', 'true'); } else { el.removeAttribute('aria-invalid'); }
    return !msg;
  }
  Object.keys(rules).forEach(function (id) {
    var el = document.getElementById(id);
    el.addEventListener('blur', function () { check(id); });
    el.addEventListener('input', function () { if (el.getAttribute('aria-invalid')) check(id); });
  });
  var draftText = '';
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = Object.keys(rules).filter(function (id) { return !check(id); });
    if (bad.length) { document.getElementById(bad[0]).focus(); say('Fix ' + bad.length + (bad.length > 1 ? ' fields' : ' field') + ' to continue'); return; }
    var n = $('#name').value.trim(), em = $('#email').value.trim(), m = $('#message').value.trim();
    draftText = 'From: ' + n + ' <' + em + '>\n\n' + m;
    $('#draft').textContent = draftText;
    $('#mailto').href = 'mailto:amitroy4556@gmail.com?subject=' + encodeURIComponent('Portfolio message from ' + n) + '&body=' + encodeURIComponent(m + '\n\n' + n + ' (' + em + ')');
    form.hidden = true; result.hidden = false; result.focus();
  });
  $('#copy-draft').addEventListener('click', function () { copyText(draftText, 'Message', $('#draft')); });
  $('#edit').addEventListener('click', function () { result.hidden = true; form.hidden = false; $('#message').focus(); });
})();
