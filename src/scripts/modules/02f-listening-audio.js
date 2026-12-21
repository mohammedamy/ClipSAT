/* Universal Pre-Generated Listening Audio Player (TV / Phone / Tablet / Web) */
(function () {
  'use strict';
  if (typeof window === 'undefined') return;

  var _audio = null;
  var _activePlayer = null;
  var _activeBtn = null;
  var _activeSrc = '';
  var _blobCache = {};
  var _fallbackTried = {};

  function _isArUI(langOpt) {
    if (langOpt === 'ar') return true;
    if (langOpt === 'en') return false;
    return !!(
      (window.i18n && typeof window.i18n.getLocale === 'function' && window.i18n.getLocale() === 'ar') ||
      (typeof document !== 'undefined' && document.documentElement && (document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl'))
    );
  }

  function _escAttr(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function _fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) return '0:00';
    var s = Math.floor(sec);
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function resolveUrl(qOrPath) {
    if (!qOrPath) return '';
    var p = '';
    if (typeof qOrPath === 'string') {
      p = qOrPath.trim();
    } else if (typeof qOrPath === 'object') {
      if (typeof qOrPath.audio === 'string' && qOrPath.audio.trim()) {
        p = qOrPath.audio.trim();
      } else if (typeof qOrPath.id === 'string' && /^step-listening-(?:dialog|talks)-\d{3}$/.test(qOrPath.id)) {
        p = '/audio/step/' + qOrPath.id + '.mp3';
      }
    }
    if (!p) return '';
    if (/^https?:\/\//i.test(p) || /^blob:/i.test(p)) return p;
    p = p.charAt(0) === '/' ? p : ('/' + p);
    if (window.STANDALONE_ANDROID && /^\/audio\/.+\.mp3$/i.test(p)) {
      p = p.replace(/\.mp3$/i, '.m4a');
    }
    return p;
  }

  function _setPlayBtnState(btn, playing, isAr) {
    if (!btn) return;
    btn.classList.toggle('is-playing', !!playing);
    btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    var ic = btn.querySelector('.cs-listen-ic, .cbt-listen-ic');
    var lb = btn.querySelector('.cs-listen-lbl, .cbt-listen-lbl');
    if (ic) ic.textContent = playing ? '⏸' : '▶';
    if (lb) lb.textContent = playing ? (isAr ? 'إيقاف مؤقت' : 'Pause') : (isAr ? 'استماع للصوت' : 'Play Audio');
  }

  function _updateProgress() {
    if (!_audio || !_activePlayer) return;
    var dur = _audio.duration;
    var cur = _audio.currentTime || 0;
    var fill = _activePlayer.querySelector('.cs-listen-fill');
    var tm = _activePlayer.querySelector('.cs-listen-time');
    if (fill) {
      var pct = (isFinite(dur) && dur > 0) ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;
      fill.style.width = pct.toFixed(1) + '%';
    }
    if (tm) {
      tm.textContent = (isFinite(dur) && dur > 0) ? (_fmtTime(cur) + ' / ' + _fmtTime(dur)) : _fmtTime(cur);
    }
  }

  function _resetActiveUI() {
    if (_activePlayer) {
      _activePlayer.classList.remove('is-playing');
      var fill = _activePlayer.querySelector('.cs-listen-fill');
      if (fill) fill.style.width = '0%';
      var pBtn = _activePlayer.querySelector('.cs-listen-play');
      _setPlayBtnState(pBtn, false, _isArUI(_activePlayer.getAttribute('data-lang') || ''));
    } else if (_activeBtn) {
      _setPlayBtnState(_activeBtn, false, _isArUI());
    }
  }

  function stop() {
    if (_audio) {
      try {
        _audio.pause();
        _audio.currentTime = 0;
      } catch (_) {}
    }
    _resetActiveUI();
    _activePlayer = null;
    _activeBtn = null;
    _activeSrc = '';
  }

  function _tryFallbackOrFail(src) {
    if (!src || _fallbackTried[src]) {
      stop();
      return;
    }
    _fallbackTried[src] = 1;
    var cdn = (!window.STANDALONE_ANDROID && window.CLIPSAT_CDN_BASE) ? String(window.CLIPSAT_CDN_BASE).replace(/\/+$/, '') : '';
    if (cdn && src.charAt(0) === '/') {
      _playSrc(cdn + src, src);
      return;
    }
    if (typeof fetch === 'function' && typeof Blob === 'function' && window.URL && typeof window.URL.createObjectURL === 'function') {
      fetch(src).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.arrayBuffer();
      }).then(function (buf) {
        var mime = /\.m4a$/i.test(src) ? 'audio/mp4' : 'audio/mpeg';
        var burl = window.URL.createObjectURL(new Blob([buf], { type: mime }));
        _blobCache[src] = burl;
        if (_activeSrc === src) _playSrc(burl, src);
      }).catch(function () {
        stop();
      });
      return;
    }
    stop();
  }

  function _ensureAudio() {
    if (_audio) return _audio;
    if (typeof Audio !== 'function') return null;
    _audio = new Audio();
    _audio.preload = 'none';
    _audio.addEventListener('timeupdate', _updateProgress);
    _audio.addEventListener('loadedmetadata', _updateProgress);
    _audio.addEventListener('ended', function () {
      stop();
    });
    _audio.addEventListener('error', function () {
      if (_activeSrc) _tryFallbackOrFail(_activeSrc);
    });
    return _audio;
  }

  function _playSrc(actualUrl, canonicalSrc) {
    var el = _ensureAudio();
    if (!el) return false;
    try {
      el.src = actualUrl;
      var rate = 1;
      if (_activePlayer) {
        var rVal = parseFloat(_activePlayer.getAttribute('data-rate') || '1');
        if (isFinite(rVal) && rVal > 0.5 && rVal <= 1.5) rate = rVal;
      }
      el.playbackRate = rate;
      var pr = el.play();
      if (pr && typeof pr.catch === 'function') {
        pr.catch(function () {
          if (_activeSrc === canonicalSrc) _tryFallbackOrFail(canonicalSrc);
        });
      }
      return true;
    } catch (_) {
      stop();
      return false;
    }
  }

  function playUrl(url, triggerBtn, playerEl) {
    var src = resolveUrl(url);
    if (!src) return false;
    var el = _ensureAudio();
    if (!el) return false;

    var sameTarget = (_activeSrc === src && ((playerEl && _activePlayer === playerEl) || (!playerEl && triggerBtn && _activeBtn === triggerBtn)));
    if (sameTarget && !el.paused) {
      try { el.pause(); } catch (_) {}
      var isArP = _isArUI(playerEl && playerEl.getAttribute('data-lang'));
      if (playerEl) playerEl.classList.remove('is-playing');
      _setPlayBtnState(triggerBtn || (playerEl && playerEl.querySelector('.cs-listen-play')), false, isArP);
      return true;
    }
    if (sameTarget && el.paused && el.currentTime > 0 && (!isFinite(el.duration) || el.currentTime < el.duration)) {
      var isArR = _isArUI(playerEl && playerEl.getAttribute('data-lang'));
      if (playerEl) playerEl.classList.add('is-playing');
      _setPlayBtnState(triggerBtn || (playerEl && playerEl.querySelector('.cs-listen-play')), true, isArR);
      try {
        var prResume = el.play();
        if (prResume && typeof prResume.catch === 'function') prResume.catch(function () { stop(); });
      } catch (_) { stop(); }
      return true;
    }

    stop();
    _activePlayer = playerEl || null;
    _activeBtn = triggerBtn || (playerEl && playerEl.querySelector('.cs-listen-play')) || null;
    _activeSrc = src;
    var isAr = _isArUI(playerEl && playerEl.getAttribute('data-lang'));
    if (_activePlayer) _activePlayer.classList.add('is-playing');
    _setPlayBtnState(_activeBtn, true, isAr);

    var targetUrl = _blobCache[src] || src;
    return _playSrc(targetUrl, src);
  }

  function toggle(btn) {
    if (!btn) return false;
    var playerEl = btn.closest ? btn.closest('.cs-listen-player') : btn.parentElement;
    var src = (playerEl && playerEl.getAttribute('data-audio-src')) || btn.getAttribute('data-audio-src') || '';
    if (!src) return false;
    return playUrl(src, btn, playerEl);
  }

  function rewind(btn, seconds) {
    var playerEl = btn && btn.closest ? btn.closest('.cs-listen-player') : null;
    if (!_audio || !playerEl || _activePlayer !== playerEl) return;
    var delta = typeof seconds === 'number' ? seconds : 5;
    try {
      _audio.currentTime = Math.max(0, (_audio.currentTime || 0) - delta);
      _updateProgress();
    } catch (_) {}
  }

  function cycleRate(btn) {
    if (!btn) return;
    var playerEl = btn.closest ? btn.closest('.cs-listen-player') : null;
    var cur = parseFloat((playerEl && playerEl.getAttribute('data-rate')) || btn.getAttribute('data-rate') || '1');
    var next = (cur > 0.9) ? 0.85 : 1.0;
    if (playerEl) playerEl.setAttribute('data-rate', String(next));
    btn.setAttribute('data-rate', String(next));
    btn.textContent = next === 1.0 ? '1.0×' : '0.85×';
    if (_audio && playerEl && _activePlayer === playerEl) {
      try { _audio.playbackRate = next; } catch (_) {}
    }
  }

  function renderPlayer(audioSrc, opts) {
    var src = resolveUrl(audioSrc);
    if (!src) return '';
    var o = opts || {};
    var isAr = _isArUI(o.lang);
    var playLbl = isAr ? 'استماع للصوت' : 'Play Audio';
    var playAria = isAr ? 'تشغيل التسجيل الصوتي للسؤال' : 'Play pre-recorded listening audio';
    var rwAria = isAr ? 'إرجاع 5 ثوانٍ' : 'Rewind 5 seconds';
    var spdAria = isAr ? 'تبديل سرعة الصوت' : 'Toggle playback speed';
    var qIdxAttr = (typeof o.qIdx === 'number') ? (' data-qidx="' + o.qIdx + '"') : '';
    var langAttr = o.lang ? (' data-lang="' + _escAttr(o.lang) + '"') : '';
    var extraCls = o.extraClass ? (' ' + o.extraClass) : '';
    return '<div class="cs-listen-player no-print' + extraCls + '" data-audio-src="' + _escAttr(src) + '" data-rate="1"' + langAttr + ' role="group" aria-label="' + _escAttr(isAr ? 'مشغل الصوت لقسم الاستماع' : 'Listening audio player') + '">'
      + '<button type="button" class="cs-listen-play cbt-listen-btn"' + qIdxAttr + ' onclick="window.CSListeningAudio&&window.CSListeningAudio.toggle(this)" aria-pressed="false" aria-label="' + _escAttr(playAria) + '">'
      + '<span class="cs-listen-ic cbt-listen-ic" aria-hidden="true">▶</span>'
      + '<span class="cs-listen-lbl cbt-listen-lbl">' + playLbl + '</span>'
      + '</button>'
      + '<button type="button" class="cs-listen-rw" onclick="window.CSListeningAudio&&window.CSListeningAudio.rewind(this,5)" aria-label="' + _escAttr(rwAria) + '">↺ 5s</button>'
      + '<button type="button" class="cs-listen-rate" data-rate="1" onclick="window.CSListeningAudio&&window.CSListeningAudio.cycleRate(this)" aria-label="' + _escAttr(spdAria) + '">1.0×</button>'
      + '<div class="cs-listen-track" aria-hidden="true"><div class="cs-listen-fill"></div></div>'
      + '<span class="cs-listen-time">0:00</span>'
      + '</div>';
  }

  function _wrapTranscriptHtml(scriptHtml, questionHtml, isAr) {
    var sum = isAr ? '📜 إظهار النص المسموع (اختياري)' : '📜 Show Listening Transcript (Optional)';
    return '<details class="cs-listen-transcript"><summary class="cs-listen-summary">' + sum + '</summary>'
      + '<div class="cs-listen-script-body" dir="ltr" lang="en">' + scriptHtml + '</div></details>'
      + (questionHtml ? ('<div class="cs-listen-question">' + questionHtml + '</div>') : '');
  }

  function formatStemWithTranscript(htmlStr, hasAudio, isAr) {
    if (!hasAudio || !htmlStr || typeof htmlStr !== 'string') return htmlStr || '';
    if (htmlStr.indexOf('cs-listen-transcript') !== -1) return htmlStr;

    var ar = typeof isAr === 'boolean' ? isAr : _isArUI();
    var s = htmlStr;

    // 1. Standard bank format: 🎙️ [Listening ...] ... (<br><br> or \n\n) ... Question prompt
    var markerIdx = s.indexOf('🎙️');
    if (markerIdx !== -1) {
      var prefix = s.slice(0, markerIdx);
      var rest = s.slice(markerIdx);
      var splitMatch = rest.match(/((?:<br\s*\/?>\s*){2,}|\n\s*\n)/i);
      if (splitMatch && typeof splitMatch.index === 'number') {
        var scriptPart = rest.slice(0, splitMatch.index).trim();
        var afterPart = rest.slice(splitMatch.index + splitMatch[0].length).trim();
        if (scriptPart && afterPart) {
          return prefix + _wrapTranscriptHtml(scriptPart, afterPart, ar);
        }
      }
    }

    // 2. Inline dialogue / announcement in IX drills or lesson blocks:
    // e.g. Woman: "..." Man: "..." What does he mean?
    var qTail = s.match(/^(.*(?:["”']|\.)\s+)((?:What|Where|When|Who|Which|Why|How)\b[^<]*\?\s*)$/i);
    if (qTail && /(?:Woman|Man|Announcement|Lecture|Mini-Lecture|Campus\s+notice|Broadcast|IT\s+Alert|Voicemail|Orientation\s+schedule)\s*:/i.test(qTail[1])) {
      return _wrapTranscriptHtml(qTail[1].trim(), qTail[2].trim(), ar);
    }

    return s;
  }

  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('clipsat:view-change', stop);
    document.addEventListener('clipsat:chapter-change', stop);
  }
  if (window.addEventListener) {
    window.addEventListener('pagehide', stop);
    window.addEventListener('popstate', stop);
  }

  window.CSListeningAudio = {
    resolveUrl: resolveUrl,
    renderPlayer: renderPlayer,
    formatStemWithTranscript: formatStemWithTranscript,
    playUrl: playUrl,
    toggle: toggle,
    rewind: rewind,
    cycleRate: cycleRate,
    stop: stop
  };
})();
