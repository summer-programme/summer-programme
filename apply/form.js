/* Checks shared by the application and the referee form. */
var DGIForm = (function () {
  'use strict';
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function value(name) {
    var els = $$('[name="' + name + '"]');
    if (!els.length) return '';
    if (els[0].type === 'radio' || els[0].type === 'checkbox') {
      var on = els.filter(function (e) { return e.checked; })[0];
      return on ? on.value : '';
    }
    return els[0].value.trim();
  }
  function words(text) { var t = text.trim(); return t ? t.split(/\s+/).length : 0; }

  // Each rule gets the field's value and its wrapper, and returns an error message or ''.
  var rules = {
    email: function (v) { return !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter a full email address, such as name@example.com'; },
    phone: function (v) { return !v || /^\+[\d\s().-]{7,22}$/.test(v) ? '' : 'Enter the phone number with its country code, starting with +'; },
    words: function (v, f) {
      var n = words(v), min = +f.dataset.min || 0, max = +f.dataset.max;
      if (v && n < min) return 'Write at least ' + min + ' words. You have ' + n + ' so far';
      return n > max ? 'Shorten your answer to ' + max + ' words. It is ' + n + ' now' : '';
    }
  };
  function isHidden(f) { return !!f.closest('[hidden]') && !f.closest('[hidden]').matches('.step, [data-screen]'); }
  function check(f) {
    if (isHidden(f)) return '';
    var input = f.querySelector('input,select,textarea'), v = value(input.name);
    if (f.dataset.required && !v) return f.dataset.required;
    return (f.dataset.rule || '').split(' ').filter(Boolean).reduce(function (m, r) { return m || rules[r](v, f); }, '');
  }
  function mark(f, msg) {
    var p = f.querySelector(':scope > .err'), inputs = $$('input,select,textarea', f);
    f.classList.toggle('bad', !!msg);
    if (!msg) { if (p) p.remove(); inputs.forEach(function (i) { i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby'); }); return; }
    if (!p) { p = document.createElement('p'); p.className = 'err'; p.id = 'err-' + inputs[0].name; f.appendChild(p); }
    p.textContent = msg;
    inputs.forEach(function (i) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', p.id); });
  }
  // Returns a list of {message, target}.
  function validate(root, show) {
    var out = [];
    $$('.field', root).forEach(function (f) {
      var msg = check(f);
      if (show) mark(f, msg);
      if (msg) out.push({ message: msg, target: f.querySelector('input,select,textarea') });
    });
    return out;
  }
  // The list goes into [data-errors] if the page has one, otherwise under the heading. "quiet" updates it without moving the page.
  function showErrors(root, list, quiet) {
    var old = root.querySelector('.errors'); if (old) old.remove();
    if (!list.length) return;
    var box = document.createElement('div'), h = document.createElement('h2'), ul = document.createElement('ul');
    box.className = 'errors'; box.tabIndex = -1; box.setAttribute('role', 'alert');
    h.textContent = list.length === 1 ? '1 item requires your attention' : list.length + ' items require your attention';
    list.forEach(function (e) {
      var li = document.createElement('li'), a = document.createElement('a');
      a.href = '#'; a.textContent = e.message;
      a.onclick = function (ev) { ev.preventDefault(); e.target.scrollIntoView({ block: 'center' }); e.target.focus({ preventScroll: true }); };
      li.appendChild(a); ul.appendChild(li);
    });
    box.appendChild(h); box.appendChild(ul);
    var place = root.querySelector('[data-errors]');
    if (place) place.append(box); else root.querySelector('h1').insertAdjacentElement('afterend', box);
    if (quiet) return;
    box.focus({ preventScroll: true }); box.scrollIntoView({ block: 'center' });
  }
  // Once a field is marked wrong, clear the message as soon as it is fixed.
  document.addEventListener('input', function (e) {
    var f = e.target.closest && e.target.closest('.field');
    if (f && f.classList.contains('bad')) mark(f, check(f));
    counters();
  });
  function counters() {
    $$('[data-words]').forEach(function (p) {
      var f = p.closest('.field'), n = words(value(p.dataset.words)), max = +f.dataset.max;
      p.textContent = n + ' of ' + max + ' words'; p.classList.toggle('over', n > max);
    });
  }
  counters();

  // Late applications are accepted, so a reference date that has passed is replaced.
  $$('[data-until]').forEach(function (el) {
    if (Date.now() >= Date.parse(el.dataset.until)) el.textContent = 'as soon as possible';
  });

  // Talks to google/Code.gs. Tries three times, because mobile connections drop. Messages sent by the script are safe to show.
  async function call(body) {
    for (var n = 1; ; n++) {
      try {
        var res = await fetch(DGI_CONFIG.endpoint, { method: 'POST', body: JSON.stringify(body) });
        var out = await res.json();
        if (out.error) { var bad = new Error(out.error); bad.shown = true; bad.retry = out.retry; throw bad; }
        return out;
      } catch (e) {
        if ((e.shown && !e.retry) || n === 3) throw e;
        await new Promise(function (ok) { setTimeout(ok, 1500 * n); });
      }
    }
  }
  return { call: call, $$: $$, value: value, words: words, rules: rules, validate: validate, showErrors: showErrors, mark: mark, counters: counters };
})();
