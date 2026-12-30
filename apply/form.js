if (DGI_CONFIG.draft) document.documentElement.classList.add('is-draft');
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
    yes: function (v) { return v === 'No' ? 'This answer does not meet the eligibility requirements' : ''; },
    words: function (v, f) {
      var n = words(v), min = +f.dataset.min || 0, max = +f.dataset.max;
      if (v && n < min) return 'Write at least ' + min + ' words. The current length is ' + n;
      return n > max ? 'Reduce your answer to ' + max + ' words. The current length is ' + n : '';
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

  // The same list of countries for every form: any <select data-countries>. 193 UN members, the two UN observer states, Kosovo and Taiwan.
  var COUNTRIES = 'Afghanistan|Albania|Algeria|Andorra|Angola|Antigua and Barbuda|Argentina|Armenia|Australia|Austria|Azerbaijan|Bahamas|Bahrain|Bangladesh|Barbados|Belarus|Belgium|Belize|Benin|Bhutan|Bolivia|Bosnia and Herzegovina|Botswana|Brazil|Brunei|Bulgaria|Burkina Faso|Burundi|Cabo Verde|Cambodia|Cameroon|Canada|Central African Republic|Chad|Chile|China|Colombia|Comoros|Congo (Democratic Republic)|Congo (Republic)|Costa Rica|Côte d’Ivoire|Croatia|Cuba|Cyprus|Czechia|Denmark|Djibouti|Dominica|Dominican Republic|Ecuador|Egypt|El Salvador|Equatorial Guinea|Eritrea|Estonia|Eswatini|Ethiopia|Fiji|Finland|France|Gabon|Gambia|Georgia|Germany|Ghana|Greece|Grenada|Guatemala|Guinea|Guinea-Bissau|Guyana|Haiti|Honduras|Hungary|Iceland|India|Indonesia|Iran|Iraq|Ireland|Israel|Italy|Jamaica|Japan|Jordan|Kazakhstan|Kenya|Kiribati|Kosovo|Kuwait|Kyrgyzstan|Laos|Latvia|Lebanon|Lesotho|Liberia|Libya|Liechtenstein|Lithuania|Luxembourg|Madagascar|Malawi|Malaysia|Maldives|Mali|Malta|Marshall Islands|Mauritania|Mauritius|Mexico|Micronesia|Moldova|Monaco|Mongolia|Montenegro|Morocco|Mozambique|Myanmar|Namibia|Nauru|Nepal|Netherlands|New Zealand|Nicaragua|Niger|Nigeria|North Korea|North Macedonia|Norway|Oman|Pakistan|Palau|Palestine|Panama|Papua New Guinea|Paraguay|Peru|Philippines|Poland|Portugal|Qatar|Romania|Russia|Rwanda|Saint Kitts and Nevis|Saint Lucia|Saint Vincent and the Grenadines|Samoa|San Marino|São Tomé and Príncipe|Saudi Arabia|Senegal|Serbia|Seychelles|Sierra Leone|Singapore|Slovakia|Slovenia|Solomon Islands|Somalia|South Africa|South Korea|South Sudan|Spain|Sri Lanka|Sudan|Suriname|Sweden|Switzerland|Syria|Taiwan|Tajikistan|Tanzania|Thailand|Timor-Leste|Togo|Tonga|Trinidad and Tobago|Tunisia|Türkiye|Turkmenistan|Tuvalu|Uganda|Ukraine|United Arab Emirates|United Kingdom|United States|Uruguay|Uzbekistan|Vanuatu|Vatican City|Venezuela|Vietnam|Yemen|Zambia|Zimbabwe|Other';
  $$('[data-countries]').forEach(function (s) { COUNTRIES.split('|').forEach(function (c) { s.add(new Option(c, c)); }); });

  /* The first section asks whether the person can apply at all, and answers at once. The rest of the form stays
     closed until every answer fits and "Proceed to application" is pressed. If an answer is changed later so
     that it no longer fits, the form closes again; nothing already written is lost.
     judge() returns { done: every question is answered, why: [reasons they cannot apply], more: a helpful link }. */
  function gate(form, judge) {
    var box = document.getElementById('verdict'), opened = false, shown = null;
    function draw() {
      var j = judge(), no = j.why.length > 0, ok = j.done && !no, state = no ? 'no' + j.why.join() + j.more : ok ? 'ok' + opened : 'wait';
      form.classList.toggle('locked', !(ok && opened));
      if (state === shown) return;
      shown = state; box.className = 'verdict' + (no ? ' no' : ok ? ' yes' : ''); box.textContent = '';
      if (!no && !ok) return;
      var h = document.createElement('h3'); h.textContent = no ? 'You do not meet the eligibility requirements' : 'You meet the eligibility requirements'; box.append(h);
      if (no) {
        j.why.forEach(function (t) { var p = document.createElement('p'); p.textContent = t; box.append(p); });
        var m = document.createElement('p'); m.innerHTML = (j.more ? j.more + ' ' : '') + 'For enquiries, please contact <a href="mailto:summerprogramme@academy.bt">summerprogramme@academy.bt</a>.'; box.append(m);
      } else if (!opened) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = 'Proceed to application';
        b.onclick = function () {
          opened = true; draw(); form.dispatchEvent(new Event('input', { bubbles: true }));
          var next = $$('.part', form)[1];
          next.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); next.querySelector('h2').focus({ preventScroll: true });
        };
        box.append(b);
      }
    }
    form.addEventListener('submit', function (e) { if (form.classList.contains('locked')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    draw();
    return { draw: draw, open: function (on) { opened = on; draw(); } };
  }
  /* Once the form is in view, the bar names the section being completed,
     draws how far along it is, and opens a list of every section, with a tick for each complete one.
     Returns a function that works the ticks out again. */
  function sections(form, problems) {
    var parts = $$('.part', form), where = document.getElementById('where'), list = document.getElementById('parts'), line = document.getElementById('lineOn'),
        calm = matchMedia('(prefers-reduced-motion: reduce)'), picked = -1, waiting = false, bar = where.closest('.bar');
    function jump(el, focus) { el.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); focus.focus({ preventScroll: true }); }
    function menu(on) { list.hidden = !on; where.setAttribute('aria-expanded', on); }
    var ticks = parts.map(function (s, i) {
      var li = document.createElement('li'), b = document.createElement('button'), t = document.createElement('span'), h = s.querySelector('h2');
      b.type = 'button'; b.textContent = h.textContent;
      t.className = 'tick'; t.textContent = '✓'; t.setAttribute('role', 'img'); t.setAttribute('aria-label', 'complete'); t.hidden = true;
      b.onclick = function () { picked = i; menu(false); spy(); jump(s, h); };
      b.append(t); li.append(b); list.append(li); return t;
    });
    where.onclick = function () { menu(list.hidden); if (!list.hidden) (list.querySelector('[aria-current]') || list.querySelector('button')).focus({ preventScroll: true }); };
    document.addEventListener('click', function (e) { if (!list.hidden && !bar.contains(e.target)) menu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !list.hidden) { menu(false); where.focus(); } });
    list.addEventListener('focusout', function (e) { if (e.relatedTarget && !bar.contains(e.relatedTarget)) menu(false); });
    document.getElementById('begin').onclick = function () {
      // Shown only to someone who returns: it goes to the first section that still needs an answer.
      var next = form.classList.contains('locked') ? parts[0] : parts.filter(function (s, i) { return ticks[i].hidden; })[0] || parts[parts.length - 1];
      jump(next, next.querySelector('h2'));
    };
    // The reading line is a third of the way down. Near the end of the page it slides to the bottom, so the short last sections each get their turn.
    function spy() {
      var on = !form.hidden && !form.classList.contains('locked') && parts[0].getBoundingClientRect().top < innerHeight * .5;
      where.classList.toggle('on', on); if (!on && !list.hidden) menu(false);
      var now = 0, left = document.documentElement.scrollHeight - innerHeight - scrollY, read = innerHeight * .35 + Math.max(0, innerHeight * .65 - left);
      parts.forEach(function (s, i) { if (s.getBoundingClientRect().top <= read) now = i; });
      if (picked >= 0) now = picked;
      $$('button', list).forEach(function (b, i) { if (i === now) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      where.children[0].textContent = parts[now].querySelector('h2').textContent;
      where.children[1].textContent = (now + 1) + ' of ' + parts.length;
      line.style.transform = 'scaleX(' + (on ? (now + 1) / parts.length : 0) + ')';
    }
    function onScroll() { if (!waiting) { waiting = true; requestAnimationFrame(function () { waiting = false; spy(); }); } }
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
    ['wheel', 'touchmove', 'keydown'].forEach(function (e) { addEventListener(e, function () { picked = -1; }, { passive: true }); });
    function progress() {
      parts.forEach(function (s, i) { var ok = !problems(s).length; ticks[i].hidden = !ok; s.querySelector('h2').classList.toggle('ok', ok); });
      spy();
    }
    progress();
    return progress;
  }
  // After sending, only the thank-you is left.
  function finish() {
    document.getElementById('open').hidden = document.getElementById('start').hidden = true;
    document.getElementById('where').hidden = document.getElementById('lineOn').hidden = document.getElementById('parts').hidden = true;
    scrollTo(0, 0);
  }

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
  return { call: call, $$: $$, value: value, words: words, rules: rules, validate: validate, showErrors: showErrors, mark: mark, counters: counters, sections: sections, gate: gate, finish: finish };
})();
