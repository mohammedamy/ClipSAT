/* Deferred Loader for CBT Mock Exam Simulator (17-mock-exam-mode.js -> /js/mock-exam.js)
   Keeps public/js/engine.js strictly under the 350 KB CI budget while loading
   the full CBT simulator transparently on first click. */
(function(){
  'use strict';

  window.__csTryWebCBTFullscreen = function () {
    if (window.STANDALONE_ANDROID) return;
    if (document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('device-tv')) return;
    if (document.fullscreenElement || document.webkitFullscreenElement) return;
    if (!(typeof navigator !== 'undefined' && navigator.userActivation && navigator.userActivation.isActive)) return;
    try {
      var el = document.documentElement;
      var req = el && (el.requestFullscreen || el.webkitRequestFullscreen);
      if (typeof req === 'function') {
        var res = req.call(el);
        if (res && typeof res.catch === 'function') res.catch(function () {});
      }
    } catch (_e) {}
  };

  var _promise = null;
  function _ensureMockExam(){
    if (window._mockExamLoaded) return Promise.resolve();
    if (_promise) return _promise;
    _promise = new Promise(function(resolve, reject){
      var s = document.createElement('script');
      s.src = '/js/mock-exam.js?v=20261223e';
      s.onload = function(){
        window._mockExamLoaded = true;
        resolve();
      };
      s.onerror = function(){
        _promise = null;
        reject(new Error('mock-exam.js failed to load'));
      };
      document.head.appendChild(s);
    });
    return _promise;
  }
  window._ensureMockExam = _ensureMockExam;

  var _LAUNCH_METHODS = {
    openMockExam: 1,
    openCustomCBT: 1,
    openDownloadExamCBT: 1,
    openSatBankCBT: 1,
    openSatrwBankCBT: 1,
    openQudratBankCBT: 1,
    openTahsiliBankCBT: 1,
    openBookPackCBT: 1
  };

  function _forward(methodName){
    var stub = function(){
      var args = Array.prototype.slice.call(arguments);
      if (_LAUNCH_METHODS[methodName] && typeof window.__csTryWebCBTFullscreen === 'function') {
        window.__csTryWebCBTFullscreen();
      }
      return _ensureMockExam().then(function(){
        if (typeof window[methodName] === 'function' && window[methodName] !== stub){
          return window[methodName].apply(window, args);
        }
      });
    };
    window[methodName] = stub;
  }

  _forward('openMockExam');
  _forward('openCustomCBT');
  _forward('openDownloadExamCBT');
  _forward('openSatBankCBT');
  _forward('openSatrwBankCBT');
  _forward('openQudratBankCBT');
  _forward('openTahsiliBankCBT');
  _forward('openBookPackCBT');
  _forward('closeMockExam');
  _forward('exitMockExam');
  _forward('submitMockExam');
  _forward('retakeCurrentCBTExam');
  _forward('cbtFilterReview');
  _forward('cbtCheckCurrentAnswer');
  _forward('cbtTogglePracticeMode');
})();
