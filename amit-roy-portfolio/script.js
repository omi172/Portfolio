(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Theme toggle */
  var root = document.documentElement;
  $('#theme').addEventListener('click', function () {
    var dark = root.getAttribute('data-theme') === 'dark' ||
      (!root.getAttribute('data-theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    root.setAttribute('data-theme', dark ? 'light' : 'dark');
  });

  /* Toast */
  var toast = $('#toast'), toastTimer;
  function say(msg) {
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }

  /* Copy with fallback */
  function copyText(text, label, source) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      if (ok) { say(label + ' copied'); }
      else {
        if (source) {
          var r = document.createRange(); r.selectNodeContents(source);
          var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
        }
        say('Press Ctrl+C or Cmd+C to copy ' + label.toLowerCase());
      }
    }
    try {
      navigator.clipboard.writeText(text).then(function () { say(label + ' copied'); }, fallback);
    } catch (e) { fallback(); }
  }
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      copyText(b.getAttribute('data-copy'), b.getAttribute('data-label') || 'Text', b.previousElementSibling && b.previousElementSibling.querySelector('.v'));
    });
  });

  /* Scroll reveal (transform only; content is always visible) */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('pre'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top > window.innerHeight) { el.classList.add('pre'); io.observe(el); }
    });
  }

  /* Active nav link */
  var links = $$('nav.main a');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id ? 'true' : 'false'); });
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    ['projects', 'stack', 'contact'].forEach(function (id) { spy.observe(document.getElementById(id)); });
  }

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
