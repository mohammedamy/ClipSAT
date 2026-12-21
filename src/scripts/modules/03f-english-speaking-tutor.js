/* Web-Only English Speaking Practice & AI Tutor Evaluation Engine
 * Strictly excluded from Android Phone/Tablet/TV standalone builds via
 * EXCLUDED_STUDY_HUB_SOURCES in scripts/standalone-build-helpers.js.
 * Routes spoken recordings through ClipSAT's authenticated AI Tutor API (ai-proxy). */
(function () {
  'use strict';
  if (typeof window === 'undefined' || window.STANDALONE_ANDROID) return;

  var _sessions = {};

  function _isArUI() {
    return !!(
      (window.i18n && typeof window.i18n.getLocale === 'function' && window.i18n.getLocale() === 'ar') ||
      (typeof document !== 'undefined' && document.documentElement && (document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl'))
    );
  }

  function _esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function _fmtSec(s) {
    var sec = Math.max(0, Math.floor(s || 0));
    var m = Math.floor(sec / 60);
    var r = sec % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function _pickRecorderMime() {
    if (typeof window.MediaRecorder === 'undefined' || typeof window.MediaRecorder.isTypeSupported !== 'function') {
      return '';
    }
    var candidates = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/ogg;codecs=opus',
      'audio/ogg'
    ];
    for (var i = 0; i < candidates.length; i++) {
      try {
        if (window.MediaRecorder.isTypeSupported(candidates[i])) return candidates[i];
      } catch (_) {}
    }
    return '';
  }

  function _blobToBase64(blob) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onloadend = function () {
        var res = String(reader.result || '');
        var idx = res.indexOf(',');
        resolve(idx >= 0 ? res.slice(idx + 1) : res);
      };
      reader.onerror = function () {
        reject(new Error('Could not encode audio recording.'));
      };
      reader.readAsDataURL(blob);
    });
  }

  function _setStatus(card, msg, isErr) {
    var el = card && card.querySelector('.cs-spk-status');
    if (!el) return;
    el.textContent = msg || '';
    el.style.color = isErr ? '#dc2626' : '';
  }

  function _formatFeedback(rawText) {
    var safe = _esc(rawText || '');
    safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    safe = safe.replace(/^###\s+(.+)$/gm, '<h4 style="margin:10px 0 4px;font-size:.96rem">$1</h4>');
    safe = safe.replace(/\n{2,}/g, '<br><br>').replace(/\n/g, '<br>');
    return safe;
  }

  function _stopActiveRec(taskId) {
    var st = _sessions[taskId];
    if (!st) return;
    if (st.timer) {
      clearInterval(st.timer);
      st.timer = null;
    }
    if (st.recog) {
      try { st.recog.stop(); } catch (_) {}
      st.recog = null;
    }
    if (st.recorder && st.recorder.state !== 'inactive') {
      try { st.recorder.stop(); } catch (_) {}
    }
    if (st.stream) {
      try {
        st.stream.getTracks().forEach(function (t) { t.stop(); });
      } catch (_) {}
      st.stream = null;
    }
  }

  function toggleRecord(btn) {
    var card = btn && btn.closest ? btn.closest('.cs-speaking-task') : null;
    if (!card) return;
    var taskId = card.getAttribute('data-speaking-id') || 'spk-default';
    var maxSec = parseInt(card.getAttribute('data-speak-seconds') || '60', 10) || 60;
    var ar = _isArUI();
    var existing = _sessions[taskId];

    if (existing && existing.recording) {
      existing.recording = false;
      _stopActiveRec(taskId);
      btn.classList.remove('is-recording');
      btn.textContent = ar ? '🎙️ إعادة التسجيل' : '🎙️ Re-record Response';
      return;
    }

    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function' || typeof window.MediaRecorder === 'undefined') {
      _setStatus(card, ar
        ? 'متصفحك لا يدعم تسجيل الميكروفون المباشر. استخدم Chrome أو Safari أو Edge على الموقع.'
        : 'Direct microphone recording is not supported in this browser. Please use Chrome, Safari, or Edge on the website.', true);
      return;
    }

    var evalBtn = card.querySelector('.cs-spk-eval-btn');
    var timerEl = card.querySelector('.cs-spk-timer');
    var prevWrap = card.querySelector('.cs-spk-preview');
    if (evalBtn) evalBtn.disabled = true;

    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var mime = _pickRecorderMime();
      var chunks = [];
      var recorder = mime ? new window.MediaRecorder(stream, { mimeType: mime }) : new window.MediaRecorder(stream);
      var st = {
        recording: true,
        stream: stream,
        recorder: recorder,
        recog: null,
        transcript: '',
        blob: null,
        mime: mime || recorder.mimeType || 'audio/webm',
        startedAt: Date.now(),
        timer: null
      };
      _sessions[taskId] = st;

      // Optional parallel Web Speech recognition to provide supplementary transcript hint
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (typeof SR === 'function') {
        try {
          var recog = new SR();
          recog.lang = 'en-US';
          recog.continuous = true;
          recog.interimResults = false;
          recog.onresult = function (ev) {
            var parts = [];
            for (var i = 0; i < ev.results.length; i++) {
              if (ev.results[i][0] && ev.results[i][0].transcript) {
                parts.push(ev.results[i][0].transcript.trim());
              }
            }
            st.transcript = parts.join(' ').trim();
          };
          recog.onerror = function () {};
          recog.start();
          st.recog = recog;
        } catch (_) {}
      }

      recorder.ondataavailable = function (ev) {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = function () {
        st.recording = false;
        if (st.timer) { clearInterval(st.timer); st.timer = null; }
        var actualMime = (chunks[0] && chunks[0].type) || st.mime || 'audio/webm';
        st.mime = actualMime;
        st.blob = new Blob(chunks, { type: actualMime });
        if (st.previewUrl && window.URL && window.URL.revokeObjectURL) {
          try { window.URL.revokeObjectURL(st.previewUrl); } catch (_) {}
        }
        if (window.URL && window.URL.createObjectURL && prevWrap) {
          st.previewUrl = window.URL.createObjectURL(st.blob);
          prevWrap.innerHTML = '<audio controls preload="metadata" src="' + _esc(st.previewUrl) + '"></audio>';
          prevWrap.hidden = false;
        }
        if (evalBtn) evalBtn.disabled = !(st.blob && st.blob.size > 500);
        btn.classList.remove('is-recording');
        btn.textContent = ar ? '🎙️ إعادة التسجيل' : '🎙️ Re-record Response';
        _setStatus(card, ar
          ? 'تم حفظ التسجيل بنجاح. يمكنك الاستماع له ثم الضغط على «تقييم عبر AI Tutor».'
          : 'Recording ready. Preview your response or click "Evaluate with AI Tutor".', false);
      };

      recorder.start(250);
      btn.classList.add('is-recording');
      btn.textContent = ar ? '⏹ إيقاف التسجيل' : '⏹ Stop Recording';
      _setStatus(card, ar ? 'جارٍ التسجيل… تحدّث بوضوح باللغة الإنجليزية.' : 'Recording live… speak clearly in English.', false);

      st.timer = setInterval(function () {
        var elapsed = Math.floor((Date.now() - st.startedAt) / 1000);
        if (timerEl) timerEl.textContent = _fmtSec(elapsed) + ' / ' + _fmtSec(maxSec);
        if (elapsed >= maxSec) {
          _stopActiveRec(taskId);
        }
      }, 250);
    }).catch(function () {
      _setStatus(card, ar
        ? 'يرجى السماح بصلاحية الميكروفون في المتصفح لتسجيل إجابتك الشفهية.'
        : 'Please allow microphone access in your browser settings to record your spoken response.', true);
    });
  }

  function evaluate(btn) {
    var card = btn && btn.closest ? btn.closest('.cs-speaking-task') : null;
    if (!card) return;
    var taskId = card.getAttribute('data-speaking-id') || 'spk-default';
    var st = _sessions[taskId];
    var ar = _isArUI();
    var fbEl = card.querySelector('.cs-spk-feedback');

    if (!st || !st.blob || st.blob.size < 500) {
      _setStatus(card, ar ? 'سجّل إجابتك الصوتية أولاً قبل التقييم.' : 'Please record your spoken response first.', true);
      return;
    }
    if (typeof window._openrouterChatMessages !== 'function') {
      _setStatus(card, ar ? 'خدمة AI Tutor غير محمّلة بعد — أعد تحميل الصفحة.' : 'AI Tutor API is unavailable right now — please refresh the page.', true);
      return;
    }

    var promptEl = card.querySelector('.cs-spk-prompt');
    var promptText = promptEl ? (promptEl.textContent || '').replace(/\s+/g, ' ').trim() : '';
    var rubricEls = card.querySelectorAll('.cs-spk-rubric li');
    var rubricItems = [];
    for (var i = 0; i < rubricEls.length; i++) {
      var rtxt = (rubricEls[i].textContent || '').trim();
      if (rtxt) rubricItems.push(rtxt);
    }

    btn.disabled = true;
    _setStatus(card, ar ? 'جارٍ إرسال التسجيل الصوتي إلى AI Tutor للتقييم…' : 'Sending your spoken recording to ClipSAT AI Tutor for rubric evaluation…', false);

    _blobToBase64(st.blob).then(function (b64) {
      var sysMsg = [
        'You are the ClipSAT English Proficiency Speaking Examiner (STEP / CEFR A2–C1 speaking evaluator).',
        'Listen carefully to the student audio attachment and evaluate their actual spoken English performance.',
        'Return a clear, encouraging structured evaluation with these exact sections:',
        '1. **Transcript (What You Said):** accurate verbatim transcription of the student audio.',
        '2. **Score & Estimated CEFR Level:** score out of 10 + CEFR band (A2 / B1 / B2 / C1), with brief sub-scores for Pronunciation & Intelligibility, Fluency & Coherence, Grammar Accuracy, and Vocabulary/Pragmatics.',
        '3. **Strengths & Key Corrections:** 2–3 concrete improvements (phrasing, pronunciation stress, or grammar fixes).',
        '4. **Upgraded Model Response (Band C1):** a concise natural spoken upgrade.',
        ar ? 'Provide concise bilingual English + Arabic coaching explanations.' : 'Write clear, student-friendly English feedback.'
      ].join('\n');

      var userMsg = 'Evaluate this English speaking task recording.\n'
        + 'Task Prompt: ' + promptText.slice(0, 600)
        + (rubricItems.length ? ('\nRubric Criteria: ' + rubricItems.join(' | ')) : '');

      return window._openrouterChatMessages(
        [
          { role: 'system', content: sysMsg },
          { role: 'user', content: userMsg }
        ],
        {
          temperature: 0.3,
          maxTokens: 1400,
          attachment: {
            type: 'audio',
            mime_type: st.mime || 'audio/webm',
            data: b64,
            extracted_text: st.transcript || ''
          }
        }
      );
    }).then(function (reply) {
      if (fbEl) {
        fbEl.innerHTML = _formatFeedback(reply);
        fbEl.hidden = false;
      }
      _setStatus(card, ar ? 'اكتمل تقييم التحدث عبر AI Tutor.' : 'AI Tutor speaking evaluation complete.', false);
    }).catch(function (err) {
      var msg = String((err && err.message) || err || '');
      if (msg.indexOf('NOT_SIGNED_IN') !== -1) {
        _setStatus(card, ar
          ? 'يرجى تسجيل الدخول مجاناً في الموقع لاستخدام تقييم التحدث عبر AI Tutor.'
          : 'Please sign in free on clipsat.org to evaluate your spoken English with the AI Tutor.', true);
      } else {
        _setStatus(card, msg || (ar ? 'تعذر إتمام التقييم الآن.' : 'Could not complete speaking evaluation right now.'), true);
      }
    }).finally(function () {
      btn.disabled = false;
    });
  }

  function renderSpeakingWidget(item, opts) {
    if (window.STANDALONE_ANDROID || !item) return '';
    var ar = _isArUI();
    var id = _esc(item.id || ('spk-' + Math.random().toString(36).slice(2, 8)));
    var speakSec = parseInt(item.speakingSeconds || item.speakSeconds || 60, 10) || 60;
    var promptText = ar && item.speakingPrompt_ar ? item.speakingPrompt_ar : (item.speakingPrompt || item.text || '');
    return '<div class="cs-spk-card cs-speaking-task no-print" data-speaking-id="' + id + '" data-speak-seconds="' + speakSec + '">'
      + '<div class="cs-spk-head"><h3 class="cs-spk-title">🎤 ' + (ar ? 'سؤال تحدث تفاعلي — تقييم عبر AI Tutor' : 'Interactive Speaking Question — AI Tutor Evaluation') + '</h3>'
      + '<div class="cs-spk-badges"><span class="cs-spk-badge">' + (ar ? 'الويب فقط' : 'Web Only') + '</span><span class="cs-spk-badge">⏱ ' + speakSec + 's</span></div></div>'
      + '<div class="cs-spk-prompt">' + _esc(promptText) + '</div>'
      + '<div class="cs-spk-controls">'
      + '<button type="button" class="cs-spk-rec-btn" onclick="window.CSSpeakingTutor&&window.CSSpeakingTutor.toggleRecord(this)">' + (ar ? '🎙️ ابدأ التسجيل' : '🎙️ Start Recording') + '</button>'
      + '<button type="button" class="cs-spk-eval-btn" disabled onclick="window.CSSpeakingTutor&&window.CSSpeakingTutor.evaluate(this)">' + (ar ? '✨ تقييم عبر AI Tutor' : '✨ Evaluate with AI Tutor') + '</button>'
      + '<span class="cs-spk-timer">0:00 / ' + _fmtSec(speakSec) + '</span>'
      + '</div>'
      + '<div class="cs-spk-preview" hidden></div>'
      + '<div class="cs-spk-status" role="status" aria-live="polite"></div>'
      + '<div class="cs-spk-feedback" hidden></div>'
      + '</div>';
  }

  window.__csRenderSpk = renderSpeakingWidget;
  window.CSSpeakingTutor = {
    toggleRecord: toggleRecord,
    evaluate: evaluate,
    renderSpeakingWidget: renderSpeakingWidget
  };
})();
