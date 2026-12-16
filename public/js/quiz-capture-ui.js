/**
 * ClipSAT Quiz → Google Forms UI v1.2
 * Incremental minimal OAuth scopes: forms.body always; optional drive.file only when
 * rendering complex math/diagram PNGs with explicit educator consent.
 */
(function () {
  'use strict';

  function configured() { return !!(window.ClipSATGoogle && window.ClipSATGoogle.configured); }

  function log(msg) { if (window.CLIPSAT_GOOGLE_DEBUG) { try { console.log('[ClipSATQuizUI]', msg); } catch (e) {} } }

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  var _quizzes = {};
  var _quizSeq = 0;

  var CREATED_KEY = 'clipsat_created_forms';
  function getCreatedForms() {
    try { return JSON.parse(sessionStorage.getItem(CREATED_KEY) || '[]'); } catch (e) { return []; }
  }
  function saveCreatedForm(entry) {
    var list = getCreatedForms();
    list.unshift(entry);
    if (list.length > 20) list = list.slice(0, 20);
    try { sessionStorage.setItem(CREATED_KEY, JSON.stringify(list)); } catch (e) {}
  }

  // ══════════════════════════ Toolbar injection ══════════════════════════

  function toolbarHtmlFor(quizId, source, questions) {
    var frqCount = questions.filter(function (q) { return q.type === 'frq' || q.type === 'spr'; }).length;
    var note = '';
    if (frqCount > 0) {
      note = '<span class="cs-gform-note">Includes ' + frqCount + ' free-response / short-answer question' + (frqCount === 1 ? '' : 's') + '.</span>';
    }
    return '<div class="cs-gform-toolbar" data-quiz-id="' + quizId + '">'
      + '<button type="button" class="btn primary cs-studio-launch-btn" onclick="window.ClipSATQuizUI.openInStudio(this)">👩‍🏫 Teacher Studio (Print / Assign / Export)</button>'
      + '<button type="button" class="btn ghost cs-gform-btn" onclick="window.ClipSATQuizUI.openCreateForm(this)">📝 Google Form</button>'
      + note
      + '</div>';
  }

  function handleQuizReady(e) {
    var d = e.detail || {};
    if (!d.outEl || !d.questions || !d.questions.length) return;
    var quizId = 'q' + (++_quizSeq);
    _quizzes[quizId] = { title: d.title || 'ClipSAT Quiz', trackId: d.trackId, source: d.source, questions: d.questions };

    /* Only show toolbar when Teacher Mode is explicitly active — keeps student quizzes clean & clutter-free */
    var isTeacher = typeof document !== 'undefined' && document.body && document.body.classList.contains('teacher-mode');
    if (!isTeacher) return;

    var existing = d.outEl.nextElementSibling;
    if (existing && existing.classList && existing.classList.contains('cs-gform-toolbar')) {
      existing.outerHTML = toolbarHtmlFor(quizId, d.source, d.questions);
    } else {
      d.outEl.insertAdjacentHTML('afterend', toolbarHtmlFor(quizId, d.source, d.questions));
    }
  }

  document.addEventListener('clipsat:quiz-ready', handleQuizReady);

  // ══════════════════════════ google-auth-modal ══════════════════════════

  var _pendingConnect = null; // {needsImages, onDone}

  function setModalVisible(m, visible) {
    if (!m) return;
    if (visible) {
      m.inert = false;
      m.removeAttribute('inert');
      m.classList.add('show');
    } else {
      m.classList.remove('show');
      m.inert = true;
      m.setAttribute('inert', '');
    }
  }

  window.openGoogleAuthModal = function (explainHtml, opts, onDone) {
    if (window.__csEnsureShellModals) window.__csEnsureShellModals();
    var m = document.getElementById('google-auth-modal');
    if (!m) return;
    var body = document.getElementById('google-auth-explain');
    if (body) body.innerHTML = explainHtml;
    var needsImages = !!(opts && opts.needsImages);
    var consentCheck = document.getElementById('cs-gform-consent-check');
    if (consentCheck) {
      consentCheck.checked = needsImages && (window.ClipSATGoogleFormsConsent === true);
    }
    var status = document.getElementById('google-auth-status');
    if (status) status.textContent = '';
    _pendingConnect = { needsImages: needsImages, onDone: onDone };
    setModalVisible(m, true);
  };
  window.closeGoogleAuthModal = function () {
    setModalVisible(document.getElementById('google-auth-modal'), false);
    _pendingConnect = null;
  };
  window.googleAuthContinue = function () {
    if (!_pendingConnect) return;
    var consentCheck = document.getElementById('cs-gform-consent-check');
    var includeDriveImages = false;
    if (_pendingConnect.needsImages) {
      includeDriveImages = !!(consentCheck && consentCheck.checked);
      window.ClipSATGoogleFormsConsent = includeDriveImages;
    }
    var status = document.getElementById('google-auth-status');
    if (status) status.textContent = 'Opening Google sign-in…';
    var pending = _pendingConnect;
    var formOnly = (window.ClipSATForms && window.ClipSATForms.FORM_ONLY_SCOPES) || ['https://www.googleapis.com/auth/forms.body'];
    var fullScopes = (window.ClipSATForms && window.ClipSATForms.SCOPES) || formOnly;
    var scopesToRequest = includeDriveImages ? fullScopes : formOnly;
    window.ClipSATGoogle.ensureScopes(scopesToRequest).then(function () {
      window.closeGoogleAuthModal();
      pending.onDone();
    }).catch(function (err) {
      if (status) status.textContent = err.message || 'Sign-in failed. Please try again.';
    });
  };

  function buildExplainHtml(rawImageCount) {
    var base = '<p>ClipSAT requests permission from Google directly from your browser to create a new Google Form in your account with these questions and grading keys. Access tokens live only in temporary browser memory for this tab — ClipSAT never sees your Google password, never accesses existing Forms or student responses, and nothing passes through a ClipSAT server.</p>';
    if (rawImageCount > 0) {
      return base
        + '<div style="margin-top:12px; padding:12px; background:var(--panel, #f8fafc); border:1px solid var(--line, #e2e8f0); border-radius:8px;">'
        + '<label style="display:flex; align-items:flex-start; gap:8px; font-size:0.84rem; cursor:pointer; user-select:none; line-height:1.45;">'
        + '<input type="checkbox" id="cs-gform-consent-check" style="margin-top:3px;min-width:16px;min-height:16px">'
        + '<span><strong>Optional — Math Diagrams &amp; Equation Images (' + rawImageCount + '):</strong> Check to also request limited <code>drive.file</code> access so ClipSAT can save rendered PNG diagrams/equations to your Drive (touching only files ClipSAT creates) and make them link-viewable for Google Forms. Leave unchecked to export cleanly as plain text using <code>forms.body</code> only.</span>'
        + '</label></div>';
    }
    return base
      + '<p style="font-size:0.82rem; color:var(--muted); margin-top:8px;"><strong>Minimal Permission (<code>forms.body</code> only):</strong> This quiz renders cleanly as text, so zero Google Drive permissions will be requested.</p>'
      + '<input type="checkbox" id="cs-gform-consent-check" style="display:none" aria-hidden="true">';
  }

  // ══════════════════════════ gform-panel-modal ══════════════════════════

  function openPanel(innerHtml) {
    if (window.__csEnsureShellModals) window.__csEnsureShellModals();
    var m = document.getElementById('gform-panel-modal');
    var body = document.getElementById('gform-panel-body');
    if (!m || !body) return;
    body.innerHTML = innerHtml;
    setModalVisible(m, true);
  }
  window.closeGformPanel = function () {
    setModalVisible(document.getElementById('gform-panel-modal'), false);
  };

  function mathNoteHtml(textOnlyOptOut) {
    if (textOnlyOptOut) {
      return '<p class="cs-gform-mathnote">Exported as clean Unicode text using only Google Forms permission (<code>forms.body</code>) — Google Drive access was not requested or used.</p>';
    }
    return '<p class="cs-gform-mathnote">Note: Google Forms can’t render LaTeX natively, so complex equations or geometric figures got a rendered PNG attached (saved via <code>drive.file</code> in your Google Drive); simple expressions were formatted as clean text.</p>';
  }

  function imageFailureNoteHtml(failedImages, totalImages) {
    if (!failedImages) return '';
    return '<p class="cs-gform-mathnote" style="border-color:#dc2626;color:#991b1b">⚠ ' + failedImages + ' of ' + totalImages
      + ' rendered image' + (totalImages === 1 ? '' : 's') + ' failed to upload and fell back to plain text — that question/choice'
      + (failedImages === 1 ? ' still works, it' : 's still work, they') + ' just show as text instead of a picture. '
      + 'Open your browser console for the specific reason (usually a Drive quota or a transient network error) — regenerating the form often fixes it.</p>';
  }

  function renderCreatedView(entry) {
    var hasQuestions = (entry.quizData.questions || []).length > 0;
    var textOnlyOptOut = entry.rawImageCount > 0 && entry.totalImages === 0;
    var html = '<h3>✅ Form created</h3>'
      + '<p><strong>' + esc(entry.title) + '</strong></p>'
      + imageFailureNoteHtml(entry.failedImages, entry.totalImages)
      + (hasQuestions ? mathNoteHtml(textOnlyOptOut) : '')
      + '<label class="cs-gform-linklabel">Shareable link — works with Google Classroom, Canvas, Moodle, etc.</label>'
      + '<div class="cs-gform-linkrow"><input type="text" readonly value="' + esc(entry.responderUri) + '" id="cs-gform-link-input" onclick="this.select()">'
      + '<button type="button" class="btn ghost" onclick="window.ClipSATQuizUI.copyLink()">Copy</button></div>'
      + '<div class="cs-gform-actions">'
      + '<a class="btn ghost" href="' + esc(entry.editUri) + '" target="_blank" rel="noopener">✏️ Edit in Google Forms</a>'
      + '<a class="btn ghost" href="' + esc(entry.editUri) + '#responses" target="_blank" rel="noopener">📊 View Responses in Google Forms</a>'
      + '<button type="button" class="btn ghost" onclick="window.ClipSATQuizUI.disconnectGoogle()">🔌 Disconnect Google</button>'
      + '</div>';
    openPanel(html);
  }

  // ── Create-form flow (shared by the toolbar path and the worksheet path) ──

  function estimateImageCount(quizData) {
    var mi = window.ClipSATMathImage;
    if (window.ClipSATForms && typeof window.ClipSATForms.countImageJobs === 'function') {
      return window.ClipSATForms.countImageJobs(quizData);
    }
    var mathCount = 0;
    (quizData.questions || []).forEach(function (q) {
      var fig = q.figure || q.fig || q.table || null;
      var fHtml = q.figureHtml || null;
      if (mi && mi.needsImage(q.text, fig, fHtml)) mathCount++;
      if (q.choices && q.choices.length) {
        q.choices.forEach(function (c, ci) {
          var cFig = (typeof c === 'object' && c !== null) ? (c.figure || c.fig || (c.type ? c : null)) : ((q.choiceFigures && q.choiceFigures[ci]) || null);
          var cHtml = (typeof c === 'string' && c.indexOf('<svg') !== -1) ? c : ((typeof c === 'object' && c && (c.figureHtml || c.svg)) ? (c.figureHtml || c.svg) : null);
          var cRaw = (typeof c === 'object' && c !== null) ? (c.text || c.label || '') : String(c != null ? c : '');
          if (cFig || cHtml) mathCount++;
          else if (mi && (mi.needsChoiceImage ? mi.needsChoiceImage(cRaw) : mi.needsImage(cRaw))) mathCount++;
        });
      }
    });
    return mathCount;
  }

  function hasRequiredScopes(needed) {
    if (!window.ClipSATGoogle || !window.ClipSATGoogle.isSignedIn()) return false;
    var granted = typeof window.ClipSATGoogle.grantedScopes === 'function' ? window.ClipSATGoogle.grantedScopes() : [];
    return needed.every(function (s) { return granted.indexOf(s) !== -1; });
  }

  function beginCreateFlow(quizData) {
    var rawImageCount = estimateImageCount(quizData);
    function proceed() {
      var activeImages = (window.ClipSATGoogleFormsConsent === true) ? rawImageCount : 0;
      openPanel('<h3>Creating your form…</h3><p class="cs-gform-note" id="cs-gform-progress">'
        + (activeImages ? ('Preparing ' + activeImages + ' diagram' + (activeImages === 1 ? '' : 's') + ' &amp; equations…')
                        : 'Creating Google Form…') + '</p>');
      window.ClipSATForms.createFromQuiz(quizData, function (done, total, stage) {
        var p = document.getElementById('cs-gform-progress');
        if (p) p.textContent = stage || (total ? ('Uploading diagrams & equations… ' + done + ' / ' + total) : 'Creating Google Form…');
      }).then(function (res) {
        var entry = {
          formId: res.formId, responderUri: res.responderUri, editUri: res.editUri,
          title: quizData.title, createdAt: Date.now(), quizData: quizData,
          rawImageCount: rawImageCount,
          failedImages: res.failedImages || 0, totalImages: res.totalImages || 0
        };
        saveCreatedForm(entry);
        renderCreatedView(entry);
      }).catch(function (err) {
        openPanel('<h3>Something went wrong</h3><p class="cs-gform-note" style="color:#dc2626">' + esc(err.message) + '</p>'
          + '<button type="button" class="btn ghost" onclick="window.closeGformPanel()">Close</button>');
      });
    }
    var formOnly = (window.ClipSATForms && window.ClipSATForms.FORM_ONLY_SCOPES) || ['https://www.googleapis.com/auth/forms.body'];
    var fullScopes = (window.ClipSATForms && window.ClipSATForms.SCOPES) || formOnly;
    var needed = (rawImageCount > 0 && window.ClipSATGoogleFormsConsent === true) ? fullScopes : formOnly;
    if (window.ClipSATGoogle.isSignedIn() && hasRequiredScopes(needed) && (rawImageCount === 0 || window.ClipSATGoogleFormsConsent !== undefined)) {
      proceed();
      return;
    }
    window.openGoogleAuthModal(buildExplainHtml(rawImageCount), { needsImages: rawImageCount > 0 }, proceed);
  }

  window.ClipSATQuizUI = {
    beginCreateFlow: beginCreateFlow,
    openInStudio: function (btn) {
      var wrap = btn.closest('.cs-gform-toolbar');
      var quizId = wrap && wrap.getAttribute('data-quiz-id');
      var quiz = quizId && _quizzes[quizId];
      if (!quiz) return;
      (window._ensureTeacherMode ? window._ensureTeacherMode() : Promise.resolve()).then(function () {
        if (window.CSTeacherStudio) {
          window.CSTeacherStudio.openWithQuestions(quiz.questions.map(function (q) {
            return {
              text: q.text,
              choices: q.choices || [],
              answer: q.correctIndex,
              ans: q.ans,
              sol: q.sol,
              type: q.type,
              figure: q.figure,
              figureHtml: q.figureHtml,
              _trackId: quiz.trackId
            };
          }), { trackId: quiz.trackId, title: quiz.title, tab: 'build' });
        }
      });
    },
    openCreateForm: function (btn) {
      var wrap = btn.closest('.cs-gform-toolbar');
      var quizId = wrap && wrap.getAttribute('data-quiz-id');
      var quiz = quizId && _quizzes[quizId];
      if (!quiz) return;
      beginCreateFlow(quiz);
    },

    copyLink: function () {
      var input = document.getElementById('cs-gform-link-input');
      if (!input) return;
      input.select();
      try {
        navigator.clipboard.writeText(input.value);
      } catch (e) {
        document.execCommand('copy');
      }
    },

    disconnectGoogle: function () {
      if (window.ClipSATGoogle && typeof window.ClipSATGoogle.signOut === 'function') {
        window.ClipSATGoogle.signOut();
      }
      window.ClipSATGoogleFormsConsent = undefined;
      openPanel('<h3>🔌 Google Account Disconnected</h3>'
        + '<p class="cs-gform-note">Your temporary browser access token has been revoked and cleared from memory.</p>'
        + '<p class="cs-gform-note">You can also review or remove app permissions anytime in <a href="https://myaccount.google.com/permissions" target="_blank" rel="noopener">Google Account Permissions</a>.</p>'
        + '<div class="cs-gform-actions"><button type="button" class="btn ghost" onclick="window.closeGformPanel()">Close</button></div>');
    }
  };

  // ══════════════════════════ Worksheet fast-follow ══════════════════════════

  // Called from the worksheet-library "Create Google Form" trigger
  // (renderLibrary() in engine.js). Fetches the worksheet's topic JSON and
  // filters to questions that actually carry an MCQ choices/correct pair —
  // most worksheets are free-response only, and this deliberately does NOT
  // fabricate MCQs for those; it tells the teacher plainly instead.
  window.ClipSATWorksheetForm = function (trackId, num, lang, title, worksheetFile) {
    if (!configured()) return;
    var isFullExam = (worksheetFile && /-exam(?:-ar)?\.html$/i.test(worksheetFile)) || /^EX\.\d+/i.test(String(num || ''));
    if (isFullExam) {
      openPanel('<h3>Loading full practice exam…</h3>');
      var examIdx = parseInt(String(num || '1').replace(/^EX\./i, ''), 10) || 1;
      var padIdx = String(examIdx).padStart(2, '0');
      var examFile = worksheetFile || (trackId + '-full-exam-' + padIdx + (lang === 'ar' ? '-ar' : '') + '-exam.html');
      var cdnPrefix = String(window.CLIPSAT_CDN_BASE || '').replace(/\/+$/, '');
      var localExamUrl = cdnPrefix + '/downloads/' + encodeURIComponent(trackId) + '/' + encodeURIComponent(examFile);
      var rawExamUrl = 'https://raw.githubusercontent.com/mohammedamy/ClipSAT/main/public/downloads/' + encodeURIComponent(trackId) + '/' + encodeURIComponent(examFile);
      var primaryUrl = localExamUrl;
      var fallbackUrl = rawExamUrl;
      fetch(primaryUrl).then(function (r) {
        if (!r.ok) return fetch(fallbackUrl);
        return r;
      }).then(function (r) {
        if (!r.ok) throw new Error('Full exam file not found (HTTP ' + r.status + ').');
        return r.text();
      }).then(function (htmlText) {
        var doc = new DOMParser().parseFromString(htmlText, 'text/html');
        var payloadEl = doc.getElementById('clipsat-cbt-payload');
        var payload = payloadEl ? JSON.parse(payloadEl.textContent) : null;
        var questions = [];
        if (payload && Array.isArray(payload.questions)) {
          payload.questions.forEach(function (meta) {
            var qEl = doc.getElementById('fep-q-' + meta.n);
            var solEl = doc.getElementById('fep-sol-' + meta.n);
            var figEl = qEl ? qEl.querySelector('.fep-figure') : null;
            var qBodyEl = qEl ? qEl.querySelector('.fep-qbody') : null;
            var choiceEls = qEl ? qEl.querySelectorAll('.fep-choice .fep-ctext') : [];
            var solBodyEl = solEl ? solEl.querySelector('.fep-sol-body') : null;
            var isMcq = meta.type === 'mcq' && choiceEls.length > 0;
            var choices = isMcq ? Array.prototype.slice.call(choiceEls).map(function (el) { return el.innerHTML; }) : [];
            var correctIdx = isMcq
              ? (typeof meta.correctIndex === 'number' && meta.correctIndex >= 0
                  ? meta.correctIndex
                  : ['A', 'B', 'C', 'D', 'E'].indexOf(String(meta.ans || '').trim().toUpperCase()))
              : null;
            questions.push({
              text: qBodyEl ? qBodyEl.innerHTML : '',
              choices: choices,
              correctIndex: correctIdx,
              type: isMcq ? 'mcq' : (meta.type === 'spr' ? 'spr' : 'frq'),
              points: Number(meta.marks) || 1,
              ans: !isMcq ? String(meta.ans || '') : '',
              sol: solBodyEl ? solBodyEl.innerHTML : '',
              figure: null,
              figureHtml: figEl ? figEl.innerHTML : null
            });
          });
        } else {
          var items = doc.querySelectorAll('.fep-item');
          Array.prototype.slice.call(items).forEach(function (qEl, idx) {
            var figEl = qEl.querySelector('.fep-figure');
            var qBodyEl = qEl.querySelector('.fep-qbody');
            var choiceEls = qEl.querySelectorAll('.fep-choice .fep-ctext');
            var isMcq = choiceEls.length > 0;
            questions.push({
              text: qBodyEl ? qBodyEl.innerHTML : ('Question ' + (idx + 1)),
              choices: isMcq ? Array.prototype.slice.call(choiceEls).map(function (el) { return el.innerHTML; }) : [],
              correctIndex: null,
              type: isMcq ? 'mcq' : 'frq',
              points: 1,
              ans: '',
              sol: '',
              figure: null,
              figureHtml: figEl ? figEl.innerHTML : null
            });
          });
        }
        if (!questions.length) {
          openPanel('<h3>No questions found</h3><p class="cs-gform-note">Could not extract questions from this exam paper.</p><button type="button" class="btn ghost" onclick="window.closeGformPanel()">Close</button>');
          return;
        }
        window.closeGformPanel();
        beginCreateFlow({ title: title || (payload && payload.examTitle) || ('Full Exam ' + num), trackId: trackId, source: 'full-exam', questions: questions });
      }).catch(function (err) {
        openPanel('<h3>Couldn’t load exam</h3><p class="cs-gform-note" style="color:#dc2626">' + esc(err.message) + '</p><button type="button" class="btn ghost" onclick="window.closeGformPanel()">Close</button>');
      });
      return;
    }

    openPanel('<h3>Checking worksheet…</h3>');
    var file = '/worksheet-data/' + trackId + '/' + num + (lang === 'ar' ? '-ar' : '') + '.json';
    fetch(file).then(function (r) {
      if (!r.ok) throw new Error('Worksheet data not found (HTTP ' + r.status + ').');
      return r.json();
    }).then(function (data) {
      var questions = [];
      (data.sections || []).forEach(function (sec) {
        (sec.questions || []).forEach(function (q) {
          var isMcq = Array.isArray(q.choices) && q.choices.length > 0 && typeof q.correct === 'number' && q.qtype !== 'FRQ' && q.question_type !== 'FRQ';
          if (isMcq) {
            questions.push({
              text: q.q || q.text || '',
              choices: q.choices.slice(),
              correctIndex: q.correct,
              type: 'mcq',
              points: Number(q.marks || q.points) || 1,
              sol: q.explanation || q.answer || '',
              figure: q.figure || q.fig || null,
              figureHtml: q.figureHtml || null
            });
          } else {
            var stem = String(q.q || q.text || '');
            if (Array.isArray(q.parts) && q.parts.length && stem.indexOf('(a)') === -1) {
              stem += '\n' + q.parts.join('\n');
            }
            var rawAns = q.answer != null ? String(q.answer) : (Array.isArray(q.answers) && q.answers.length ? q.answers.join(' | ') : '');
            var rawSol = q.explanation != null ? String(q.explanation) : rawAns;
            questions.push({
              text: stem,
              parts: q.parts || null,
              choices: [],
              correctIndex: null,
              type: 'frq',
              points: Number(q.marks || q.points) || 1,
              ans: rawAns,
              sol: rawSol,
              figure: q.figure || q.fig || null,
              figureHtml: q.figureHtml || null
            });
          }
        });
      });
      if (!questions.length) {
        openPanel('<h3>No questions found</h3><p class="cs-gform-note">This worksheet has no questions available for Google Forms.</p><button type="button" class="btn ghost" onclick="window.closeGformPanel()">Close</button>');
        return;
      }
      window.closeGformPanel();
      beginCreateFlow({ title: title || (data.title || ('Worksheet ' + num)), trackId: trackId, source: 'worksheet', questions: questions });
    }).catch(function (err) {
      openPanel('<h3>Couldn’t load worksheet</h3><p class="cs-gform-note" style="color:#dc2626">' + esc(err.message) + '</p><button type="button" class="btn ghost" onclick="window.closeGformPanel()">Close</button>');
    });
  };

  // Google Forms auth is strictly on-demand: when a teacher clicks "Create Google Form",
  // beginCreateFlow() checks window.ClipSATGoogle.isSignedIn(), and if not, opens the
  // explanation modal where the user explicitly clicks "Continue with Google".
  // Never trigger any automatic auth or silent restore on page load or track navigation.
})();
