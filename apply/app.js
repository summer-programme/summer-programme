/* DGI Summer Programme 2027 application: saving on the device, checks, video and sending. */
(function () {
  'use strict';

  var CONFIG = {
    draft: DGI_CONFIG.draft,
    maxSeconds: 120,
    maxUploadMB: 200,                     // keep the same as MAX_VIDEO_MB in google/Code.gs
    programmeStart: new Date(2027, 6, 4), // applicants must be 14 to 18 on this day
    minAge: 14, maxAge: 18
  };

  /* Sends the answers, then the video in pieces, to google/Code.gs. If the connection drops, pressing Submit again
     carries on from the last piece that arrived, because the same key is used each time. */
  var CHUNK = 8 * 1024 * 1024;   // 8 MB pieces: half the round trips of 4 MB (a multiple of 256 KB, as Drive requires)
  async function sendApplication(data, clip, progress) {
    if (CONFIG.draft) return;
    var key = sendKey(data, clip), size = clip.blob.size;
    var r = await DGIForm.call({ action: 'start', key: key, answers: data, video: { size: size, seconds: Math.round(clip.seconds), type: clip.type || 'video/mp4' } });
    for (var stuck = 0, last = -1; !r.complete; last = r.received) {
      if (r.received <= last && ++stuck > 5) throw new Error('Upload is not moving');
      progress(r.received / size);
      var piece = clip.blob.slice(r.received, r.received + CHUNK);
      r = await DGIForm.call({ action: 'chunk', key: key, offset: r.received, data: await base64(piece) });
    }
    return r.id;   // the application number
  }
  function base64(blob) {
    return new Promise(function (ok, no) {
      var f = new FileReader();
      f.onload = function () { ok(f.result.slice(f.result.indexOf(',') + 1)); };
      f.onerror = function () { no(f.error); };
      f.readAsDataURL(blob);
    });
  }
  // A random key for this application, kept in memory. Changing an answer or the video after a failed try makes a new one.
  var sent = null;
  function sendKey(data, clip) {
    var print = JSON.stringify(data);
    if (!sent || sent.print !== print || sent.clip !== clip) {
      sent = { print: print, clip: clip, key: Array.from(crypto.getRandomValues(new Uint8Array(24)), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('') };
    }
    return sent.key;
  }

  var F = DGIForm, $$ = F.$$, value = F.value;
  function $(id) { return document.getElementById(id); }
  var form = $('form'), parts = $$('[data-part]');
  var KEY = 'dgi-sp-2027', video = null, finished = false, sending = false;

  /* ---------- dates and ages ---------- */
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  MONTHS.forEach(function (m, i) { $('dobMonth').add(new Option(m, i + 1)); });
  for (var d = 1; d <= 31; d++) $('dobDay').add(new Option(d, d));
  for (var y = 2015; y >= 2003; y--) $('dobYear').add(new Option(y, y));   // wider than the age limit, so that others see why they cannot apply

  // 193 UN members, the two UN observer states, Kosovo and Taiwan
  var COUNTRIES = 'Afghanistan|Albania|Algeria|Andorra|Angola|Antigua and Barbuda|Argentina|Armenia|Australia|Austria|Azerbaijan|Bahamas|Bahrain|Bangladesh|Barbados|Belarus|Belgium|Belize|Benin|Bhutan|Bolivia|Bosnia and Herzegovina|Botswana|Brazil|Brunei|Bulgaria|Burkina Faso|Burundi|Cabo Verde|Cambodia|Cameroon|Canada|Central African Republic|Chad|Chile|China|Colombia|Comoros|Congo (Democratic Republic)|Congo (Republic)|Costa Rica|Côte d’Ivoire|Croatia|Cuba|Cyprus|Czechia|Denmark|Djibouti|Dominica|Dominican Republic|Ecuador|Egypt|El Salvador|Equatorial Guinea|Eritrea|Estonia|Eswatini|Ethiopia|Fiji|Finland|France|Gabon|Gambia|Georgia|Germany|Ghana|Greece|Grenada|Guatemala|Guinea|Guinea-Bissau|Guyana|Haiti|Honduras|Hungary|Iceland|India|Indonesia|Iran|Iraq|Ireland|Israel|Italy|Jamaica|Japan|Jordan|Kazakhstan|Kenya|Kiribati|Kosovo|Kuwait|Kyrgyzstan|Laos|Latvia|Lebanon|Lesotho|Liberia|Libya|Liechtenstein|Lithuania|Luxembourg|Madagascar|Malawi|Malaysia|Maldives|Mali|Malta|Marshall Islands|Mauritania|Mauritius|Mexico|Micronesia|Moldova|Monaco|Mongolia|Montenegro|Morocco|Mozambique|Myanmar|Namibia|Nauru|Nepal|Netherlands|New Zealand|Nicaragua|Niger|Nigeria|North Korea|North Macedonia|Norway|Oman|Pakistan|Palau|Palestine|Panama|Papua New Guinea|Paraguay|Peru|Philippines|Poland|Portugal|Qatar|Romania|Russia|Rwanda|Saint Kitts and Nevis|Saint Lucia|Saint Vincent and the Grenadines|Samoa|San Marino|São Tomé and Príncipe|Saudi Arabia|Senegal|Serbia|Seychelles|Sierra Leone|Singapore|Slovakia|Slovenia|Solomon Islands|Somalia|South Africa|South Korea|South Sudan|Spain|Sri Lanka|Sudan|Suriname|Sweden|Switzerland|Syria|Taiwan|Tajikistan|Tanzania|Thailand|Timor-Leste|Togo|Tonga|Trinidad and Tobago|Tunisia|Türkiye|Turkmenistan|Tuvalu|Uganda|Ukraine|United Arab Emirates|United Kingdom|United States|Uruguay|Uzbekistan|Vanuatu|Vatican City|Venezuela|Vietnam|Yemen|Zambia|Zimbabwe|Other';
  $$('[data-countries]').forEach(function (s) { COUNTRIES.split('|').forEach(function (c) { s.add(new Option(c, c)); }); });
  function dob() {
    var d = +value('dobDay'), m = +value('dobMonth'), y = +value('dobYear'), t = new Date(y, m - 1, d);
    return y > 1900 && m && t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d ? t : null;
  }
  function ageOn(b, day) {
    var a = day.getFullYear() - b.getFullYear();
    return day < new Date(day.getFullYear(), b.getMonth(), b.getDate()) ? a - 1 : a;
  }
  F.rules.dob = function () {
    if (!value('dobDay') && !value('dobMonth') && !value('dobYear')) return 'Select your date of birth';
    var b = dob(); if (!b) return 'Select a valid day, month and year of birth';
    var a = ageOn(b, CONFIG.programmeStart);
    return a < CONFIG.minAge || a > CONFIG.maxAge ? 'The programme is for students who are 14 to 18 years old on 4 July 2027' : '';
  };
  F.rules.grade = function (v) { return !v || /^Grade \d/.test(v) ? '' : 'The programme is for students in grades 9 to 12'; };
  // The answer to "Can I apply?", from the date of birth and the grade at the start.
  function eligible() {
    var b = dob(), a = b && ageOn(b, CONFIG.programmeStart), why = [], more = '', g = value('grade');
    if (b && (a < CONFIG.minAge || a > CONFIG.maxAge)) why.push('You will be ' + a + ' on 4 July 2027. The programme is for students aged 14 to 18 on that day.');
    if (g && F.rules.grade(g)) why.push('The programme is for students in grades 9 to 12.');
    if (b && a >= 18 && why.length) more = 'Applicants aged 18 or older may be eligible for an internship. Please see the <a href="internship.html">internship application</a>.';
    return { done: !!b && !!g, why: why, more: more };
  }
  F.rules.guardianEmail = function (v) { return v && v.toLowerCase() === value('email').toLowerCase() ? 'Enter your parent or guardian’s own email address, not yours' : ''; };
  F.rules.refEmail = function (v) {
    v = v.toLowerCase();
    return v && (v === value('email').toLowerCase() || v === value('guardianEmail').toLowerCase()) ? 'Enter your referee’s own email address, not yours or your parent’s' : '';
  };
  // Applicants who are already 18 agree for themselves.
  function setConsent() {
    var b = dob(), adult = !!b && ageOn(b, new Date()) >= 18;
    $$('[data-minor]').forEach(function (e) { e.hidden = adult; });
  }

  /* ---------- saving on this device ---------- */
  function answers() {
    var o = {};
    $$('input[name],select[name],textarea[name]', form).forEach(function (e) { o[e.name] = value(e.name); });
    if ($('guardianConsent').closest('[hidden]:not(.step):not([data-screen])')) o.guardianConsent = '';
    return o;
  }
  function save() {
    if (finished) return;
    try { localStorage.setItem(KEY, JSON.stringify({ a: answers() })); }
    catch (e) { $('saved').textContent = 'Your progress cannot be saved in this browser. Please complete the form in one session.'; }
  }
  function fill(a) {
    Object.keys(a).forEach(function (k) {
      $$('[name="' + k + '"]', form).forEach(function (e) {
        if (e.type === 'radio' || e.type === 'checkbox') e.checked = e.value === a[k]; else e.value = a[k];
      });
    });
    F.counters(); setConsent();
  }
  // Videos are too big for localStorage, so they go in IndexedDB.
  function store(mode, run) {
    return new Promise(function (ok, no) {
      var r = indexedDB.open(KEY, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('v'); };
      r.onerror = function () { no(r.error); };
      r.onsuccess = function () {
        var db = r.result, t = db.transaction('v', mode), q = run(t.objectStore('v'));
        t.oncomplete = function () { db.close(); ok(q.result); };
        t.onerror = t.onabort = function () { db.close(); no(t.error); };
      };
    });
  }
  function keepVideo() {
    store('readwrite', function (s) { return video ? s.put(video, 'video') : s.delete('video'); })
      .catch(function () { if (video) $('clipInfo').append(' The video cannot be saved in this browser if you close the page.'); });
  }
  function wipe() {
    try { localStorage.removeItem(KEY); } catch (e) { /* nothing saved */ }
    return store('readwrite', function (s) { return s.delete('video'); }).catch(function () {});
  }

  function problems(part, show) {
    var list = F.validate(part, show);
    if (part.dataset.part === 'video') {
      if (!video) list.push({ message: 'Record or upload your video', target: $('record').hidden ? $('upload') : $('record') });
      if (show) clipError(video ? '' : 'Record or upload your video');
    }
    return list;
  }
  function refresh() {
    gate.draw();
    var all = [];
    parts.forEach(function (s) { all = all.concat(problems(s)); });
    progress();
    if (form.querySelector('.errors')) F.showErrors(form, all, true);
  }

  var gate = F.gate(form, eligible);
  var progress = F.sections(form, function (s) { return problems(s); });

  function lock(on) {
    sending = on; $('send').disabled = on; $('clear').disabled = on;
    parts.forEach(function (s) { s.inert = on; });
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    var list = parts.reduce(function (all, s) { return all.concat(problems(s, true)); }, []);
    F.showErrors(form, list);
    if (list.length) return;
    lock(true); $('send').textContent = 'Submitting…';
    sendApplication(answers(), video, function (p) { $('send').textContent = 'Sending video, ' + Math.round(p * 100) + '%'; }).then(function (id) {
      $('doneRef').textContent = value('refName');
      if (id) { $('doneId').textContent = id; $('doneId').closest('li').hidden = false; }
      summary($('doneSummary')); paper(id);
      finished = true; wipe(); closeCamera();
      form.hidden = true; F.finish(); $('done').hidden = false; document.title = 'Application complete | DGI Summer Programme 2027';
      $('done').querySelector('h1').focus({ preventScroll: true });
    }).catch(function (e) {
      F.showErrors(form, [{ message: e && e.shown ? e.message : 'Your application could not be sent. Please check your connection and submit again. Your answers have been saved.', target: $('send') }]);
    }).finally(function () { lock(false); $('send').textContent = 'Submit application'; });
  });
  // Pressing Enter in a box should not submit a long form that is only half complete.
  form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches('input')) e.preventDefault(); });
  function changed(e) { if (/^dob/.test(e.target.name)) { setConsent(); if (value('dobDay') && value('dobMonth') && value('dobYear') && !dob()) F.mark($('dob'), F.rules.dob()); } save(); refresh(); }
  form.addEventListener('input', changed);
  form.addEventListener('change', changed);
  $('print').onclick = function () { window.print(); };
  $('clear').onclick = function () { $('clearBox').showModal(); };
  $('clearNo').onclick = function () { $('clearBox').close(); };
  $('clearYes').onclick = function () { finished = true; wipe().then(function () { location.replace(location.pathname); }); };

  /* ---------- the copy of the answers: on the thank-you page, and as a document to print or save ---------- */
  function groups() {
    var a = answers(), b = dob();
    return [
      ['Personal information', [['Full name', a.fullName], ['Date of birth', b ? b.getDate() + ' ' + MONTHS[b.getMonth()] + ' ' + b.getFullYear() : ''], ['Gender', a.gender],
        ['Country of citizenship', a.citizenship], ['Email address', a.email], ['Phone number', a.phone]]],
      ['Academic background', [['Current school', a.school], ['City or town', a.schoolCity], ['Country', a.schoolCountry], ['Grade level in July 2027', a.grade], ['Language of instruction', a.language], ['Curriculum', a.curriculum || 'Not provided']]],
      ['Parent or guardian', [['Full name', a.guardianName], ['Relationship to applicant', a.guardianRelation], ['Email address', a.guardianEmail], ['Phone number', a.guardianPhone]]
        .concat($('guardianConsent').closest('.field').hidden ? [] : [['Parental consent', a.guardianConsent ? 'Given' : '']])],
      ['Statement and video', [['Statement of interest', a.why, true], ['Video introduction', video ? 'Received' + (video.seconds ? ', ' + clock(video.seconds) + ' minutes' : '') : '']]],
      ['Reference', [['Full name', a.refName], ['Relationship to applicant', a.refRelation], ['School or organisation', a.refOrg], ['Email address', a.refEmail]]]
    ];
  }
  function summary(box) {
    box.replaceChildren.apply(box, groups().map(function (g) {
      var sec = document.createElement('section'), head = document.createElement('header'), h = document.createElement('h2'), dl = document.createElement('dl');
      sec.className = 'sum'; h.textContent = g[0]; head.append(h);
      g[1].forEach(function (r) {
        var d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
        if (r[2]) d.className = 'long';
        dt.textContent = r[0]; dd.textContent = r[1] || 'Missing'; if (!r[1]) dd.className = 'none';
        d.append(dt, dd); dl.append(d);
      });
      sec.append(head, dl); return sec;
    }));
  }
  // The printed document. It is never seen on the page itself: style.css shows it only on paper or in a saved PDF.
  function paper(id) {
    var now = new Date(), name = value('fullName'), box = $('paper');
    function put(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
    var facts = box.querySelector('.facts'), body = box.querySelector('.body');
    facts.replaceChildren.apply(facts, [['Applicant', name], ['Application number', id], ['Submitted', now.getDate() + ' ' + MONTHS[now.getMonth()] + ' ' + now.getFullYear()]].filter(function (f) { return f[1]; }).map(function (f) {
      var d = put('div'); d.append(put('b', '', f[1]), put('span', '', f[0])); return d;
    }));
    var list = groups();
    list.push(['Additional information', [['How the applicant heard of us', value('heard')], ['Privacy notice', 'Read and understood'], ['Applicant declaration', 'Read and agreed']]]);
    body.replaceChildren.apply(body, list.map(function (g) {
      var sec = put('section'), dl = put('dl');
      sec.append(put('h2', '', g[0]));
      g[1].forEach(function (r) {
        var d = put('div', r[2] ? 'long' : ''), dd = put('dd');
        // a long answer is set in paragraphs, so that a page never begins or ends with a single line
        if (r[2]) r[1].split(/\n+/).forEach(function (t) { if (t.trim()) dd.append(put('p', '', t.trim())); }); else dd.textContent = r[1];
        d.append(put('dt', '', r[0]), dd); dl.append(d);
      });
      sec.append(dl); return sec;
    }));
    // The saved file takes its name from the title of the page.
    addEventListener('beforeprint', function () { document.title = name + ', application, DGI Summer Programme 2027'; });
    addEventListener('afterprint', function () { document.title = 'Application complete | DGI Summer Programme 2027'; });
  }

  /* ---------- video ---------- */
  var camBox = $('cam'), cam = $('camVideo'), stream = null, rec = null, chunks = [], take = null, opening = 0, began = 0, ended = 0, tick = 0, clipUrl = '', takeUrl = '';
  $('camQuestions').innerHTML = $('questions').innerHTML;
  var canRecord = !!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  $('record').hidden = !canRecord;
  if (!canRecord) $('upload').classList.remove('line');

  function clock(s) { if (!s) return ''; s = Math.round(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function clipError(msg) { $('clipErr').textContent = msg; $('clipErr').hidden = !msg; $('clip').classList.toggle('bad', !!msg); }
  function showClip() {
    if (clipUrl) { URL.revokeObjectURL(clipUrl); clipUrl = ''; }
    $('clipEmpty').hidden = !!video; $('clipHas').hidden = !video;
    if (!video) { $('clipVideo').removeAttribute('src'); return; }
    clipUrl = URL.createObjectURL(video.blob); $('clipVideo').src = clipUrl;
    var b = document.createElement('b'); b.textContent = 'Your video is ready';
    $('clipInfo').replaceChildren(b, [clock(video.seconds), Math.max(1, Math.round(video.blob.size / 1e6)) + ' MB'].filter(Boolean).join(', ') + '. Play it back to check the picture and sound.');
  }
  function setVideo(v) { video = v; clipError(''); showClip(); keepVideo(); refresh(); }
  $('replace').onclick = function () { setVideo(null); ($('record').hidden ? $('upload') : $('record')).focus(); };

  $('upload').onclick = function () { $('file').click(); };
  $('file').addEventListener('change', function () {
    var f = this.files[0]; this.value = '';
    if (!f) return;
    if (f.type && f.type.indexOf('video/') !== 0) return clipError('Choose a video file');
    if (f.size > CONFIG.maxUploadMB * 1e6) return clipError('This file is larger than ' + CONFIG.maxUploadMB + ' MB. Record it at a lower quality, or use “Record video”');
    var probe = document.createElement('video'), url = URL.createObjectURL(f), settled = false;
    function finish(sec) {
      if (settled) return; settled = true; URL.revokeObjectURL(url);
      if (sec > CONFIG.maxSeconds + 3) return clipError('This video is ' + clock(sec) + ' long. The maximum length is 2 minutes');
      setVideo({ blob: f, seconds: sec, name: f.name, type: f.type });
    }
    probe.preload = 'metadata';
    probe.onloadedmetadata = function () { finish(isFinite(probe.duration) ? probe.duration : 0); };
    probe.onerror = function () { finish(0); };   // some phone formats do not play in every browser; accept them anyway
    setTimeout(function () { finish(0); }, 8000);
    probe.src = url;
  });

  function camState(s) {   // wait, ready, recording, review, blocked, failed
    $('camStop').disabled = false; camBox.dataset.state = s; awake(s === 'recording');
    var show = { camStart: s === 'ready', camStop: s === 'recording', camUse: s === 'review', camAgain: s === 'review' || s === 'failed', camClose: s !== 'recording' };
    Object.keys(show).forEach(function (k) { $(k).hidden = !show[k]; });
    $('clock').hidden = s === 'blocked' || s === 'wait' || s === 'review' || s === 'failed'; $('clock').classList.toggle('on', s === 'recording');
    cam.controls = s === 'review'; cam.muted = s !== 'review'; cam.classList.toggle('mirror', s !== 'review');
  }
  // A phone dims and locks itself after a while without a touch, which would end the recording. This keeps it on while recording.
  var lamp = null;
  function awake(on) {
    if (!on) { if (lamp) lamp.release().catch(function () {}); lamp = null; return; }
    if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { if (rec && rec.state === 'recording') lamp = l; else l.release(); }).catch(function () {});
  }
  function dropTake() { if (takeUrl) URL.revokeObjectURL(takeUrl); takeUrl = ''; take = null; }
  function stopCamera() {
    clearInterval(tick);
    if (rec && rec.state !== 'inactive') { rec.onstop = null; rec.stop(); }
    rec = null;
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    stream = null; cam.srcObject = null;
  }
  function openCamera() {
    var turn = ++opening;   // ignore a camera that arrives after this window was closed or reopened
    dropTake(); cam.removeAttribute('src'); $('camMsg').textContent = 'Allow the camera and microphone when your browser asks.'; camState('wait');
    $('clock').textContent = '0:00 / ' + clock(CONFIG.maxSeconds);
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: true }).then(function (s) {
      if (turn !== opening) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
      stream = s; cam.srcObject = s; cam.muted = true; cam.play().catch(function () {});
      $('camMsg').textContent = ''; camState('ready'); $('camStart').focus();
    }).catch(function () {
      if (turn !== opening) return;
      $('camMsg').textContent = 'The camera or microphone is not available. Allow access in your browser settings, or close this window and select “Upload video”.'; camState('blocked');
    });
  }
  $('record').onclick = function () { camBox.showModal(); openCamera(); };
  $('camStart').onclick = function () {
    // About 1.5 Mbit/s: clear enough to see and hear, and about 24 MB for 2 minutes on a slow connection.
    var type = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].filter(function (t) { return MediaRecorder.isTypeSupported(t); })[0];
    var o = { videoBitsPerSecond: 1000000, audioBitsPerSecond: 96000 }; if (type) o.mimeType = type;
    chunks = [];
    try { rec = new MediaRecorder(stream, o); }
    catch (e) { stopCamera(); $('camMsg').textContent = 'This browser cannot record video. Close this window and select “Upload video”.'; return camState('blocked'); }
    rec.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
    var own = rec;
    rec.onstop = function () {
      if (rec !== own) return;   // already dealt with, or the window was closed
      clearInterval(tick); if (ended < began) ended = Date.now();   // stopped by a phone call or another app
      var sec = Math.min((ended - began) / 1000, CONFIG.maxSeconds), mime = (rec.mimeType || 'video/webm').split(';')[0], blob = new Blob(chunks, { type: mime });
      stopCamera();
      if (!blob.size) { $('camMsg').textContent = 'The recording could not be saved. Please record it again, or close this window and select “Upload video”.'; camState('failed'); return; }
      take = { blob: blob, seconds: sec, name: 'video.' + (mime === 'video/mp4' ? 'mp4' : 'webm'), type: mime };
      takeUrl = URL.createObjectURL(blob); cam.src = takeUrl; camState('review'); $('camUse').focus();
    };
    rec.start(1000); began = Date.now(); camState('recording'); $('camStop').focus();
    tick = setInterval(function () {
      var s = (Date.now() - began) / 1000;
      $('clock').textContent = (clock(s) || '0:00') + ' / ' + clock(CONFIG.maxSeconds);
      if (s >= CONFIG.maxSeconds) stopRec();
    }, 250);
  };
  // If the browser does not hand the recording over within a few seconds, what has arrived so far is used.
  function stopRec() {
    if (!rec || rec.state === 'inactive') return;
    var r = rec; clearInterval(tick); ended = Date.now(); $('camStop').disabled = true;
    r.stop(); setTimeout(function () { if (rec === r) r.onstop(); }, 5000);
  }
  $('camStop').onclick = stopRec;
  $('camAgain').onclick = openCamera;
  $('camUse').onclick = function () { var t = take; closeCamera(); setVideo(t); $('replace').focus(); };
  function closeCamera() { opening++; stopCamera(); awake(false); cam.pause(); cam.removeAttribute('src'); dropTake(); if (camBox.open) camBox.close(); }
  $('camClose').onclick = closeCamera;
  // Escape closes the window, except while recording.
  camBox.addEventListener('cancel', function (e) { e.preventDefault(); if (!rec || rec.state !== 'recording') closeCamera(); });
  camBox.addEventListener('close', function () { if (!camBox.open && stream) closeCamera(); });

  /* ---------- draft only: made-up answers, so reviewers can click straight through ---------- */
  function sampleVideo() {
    return new Promise(function (ok) {
      var c = document.createElement('canvas'), x = c.getContext('2d'), n = 0; c.width = 640; c.height = 360;
      if (!window.MediaRecorder || !c.captureStream) return ok(null);
      var r = new MediaRecorder(c.captureStream(10)), parts = [], t = setInterval(function () {
        x.fillStyle = '#0D0B0A'; x.fillRect(0, 0, 640, 360); x.fillStyle = '#E5606F'; x.fillRect(0, 352, 640 * (++n / 15), 8);
        x.fillStyle = '#fff'; x.font = '700 34px Helvetica,Arial'; x.textAlign = 'center'; x.fillText('Sample video', 320, 190);
      }, 100);
      r.ondataavailable = function (e) { if (e.data.size) parts.push(e.data); };
      r.onstop = function () { var m = (r.mimeType || 'video/webm').split(';')[0]; ok({ blob: new Blob(parts, { type: m }), seconds: 2, name: 'sample', type: m }); };
      r.start(); setTimeout(function () { clearInterval(t); r.stop(); }, 1600);
    });
  }
  $('sample').onclick = function () {
    var b = this; b.disabled = true;
    fill({ fullName: 'Sample Student', dobDay: '12', dobMonth: '3', dobYear: '2011', gender: 'Female', citizenship: 'Bhutan', email: 'student@example.com', phone: '+000 000 0000', heard: 'School or teacher', privacy: 'Yes',
      school: 'Sample School', schoolCity: 'Thimphu', schoolCountry: 'Bhutan', grade: 'Grade 10', language: 'English', curriculum: '', guardianName: 'Sample Parent', guardianRelation: 'Legal guardian', guardianEmail: 'parent@example.com', guardianPhone: '+000 000 0000', guardianConsent: 'Yes',
      refName: 'Sample Teacher', refRelation: 'Teacher', refOrg: 'Sample School', refEmail: 'teacher@example.com',
      why: 'This is sample text to show how a written answer looks. Last year I started a small repair table at school because people kept throwing away things that only needed a screw or some glue. I was not very good at it. A younger student taught me how to solder, and I learned that asking for help early saves a lot of broken radios. I would like to spend time with people who have grown up differently from me and make something useful together.' });
    sampleVideo().then(function (v) { if (v) setVideo(v); gate.open(true); save(); refresh(); b.disabled = false; $('begin').click(); });
  };

  /* ---------- start ---------- */
  if (!CONFIG.draft) $$('[data-draft]').forEach(function (e) { e.remove(); });
  try {
    var s = JSON.parse(localStorage.getItem(KEY));
    if (s) { fill(s.a); gate.open(!!s.a.fullName); if (s.a.fullName) $('begin').hidden = false; }
  } catch (e) { /* start fresh */ }
  store('readonly', function (st) { return st.get('video'); }).then(function (v) { if (v && !video) { video = v; showClip(); refresh(); } }).catch(function () {});
  setConsent(); refresh();
})();
