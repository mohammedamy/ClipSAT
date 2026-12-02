/**
 * ClipSAT Google Integration — client-side GIS OAuth 2.0 core v1.1
 * Holds short-lived (~1h) Bearer tokens in memory only; never persisted to
 * localStorage, cookies, or ClipSAT servers. Scopes are requested on demand.
 */
(function () {
  'use strict';

  var CFG = window.CLIPSAT_GOOGLE_CONFIG;
  if (!CFG || !CFG.clientId || CFG.clientId.indexOf('YOUR-CLIENT-ID') !== -1) {
    window.ClipSATGoogle = { configured: false };
    return;
  }

  var SESSION_FLAG = 'clipsat_google_connected_session';
  var GIS_SRC = 'https://accounts.google.com/gsi/client';

  var _token = null;          // short-lived access token, in-memory only
  var _tokenScopes = [];      // scopes granted for the current token
  var _tokenClient = null;    // google.accounts.oauth2 token client, created lazily
  var _gisReady = null;       // Promise resolving once GIS script loads

  function log(msg) { if (window.CLIPSAT_GOOGLE_DEBUG) { try { console.log('[ClipSATGoogle]', msg); } catch (e) {} } }

  function emitAuthChanged() {
    try {
      if (typeof CustomEvent === 'function' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('clipsat:google-auth-changed', {
          detail: { signedIn: !!_token, scopes: _tokenScopes.slice() }
        }));
      }
    } catch (e) {}
  }

  function loadGIS() {
    if (_gisReady) return _gisReady;
    _gisReady = new Promise(function (resolve, reject) {
      if (window.google && window.google.accounts && window.google.accounts.oauth2) { resolve(); return; }
      var s = document.createElement('script');
      s.src = GIS_SRC;
      s.async = true;
      s.defer = true;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error('Failed to load Google Identity Services — check your connection.')); };
      document.head.appendChild(s);
    });
    return _gisReady;
  }

  function scopesCovered(have, need) {
    return need.every(function (s) { return have.indexOf(s) !== -1; });
  }

  function getTokenClient(scopeStr) {
    if (_tokenClient && _tokenClient._scopeStr === scopeStr) return _tokenClient;
    var client = window.google.accounts.oauth2.initTokenClient({
      client_id: CFG.clientId,
      scope: scopeStr,
      callback: ''
    });
    client._scopeStr = scopeStr;
    _tokenClient = client;
    return client;
  }

  function requestToken(scopes, silent) {
    if (silent) return Promise.resolve(null);
    return loadGIS().then(function () {
      return new Promise(function (resolve, reject) {
        var scopeStr = scopes.join(' ');
        var client = getTokenClient(scopeStr);
        client.callback = function (resp) {
          if (resp && resp.error) {
            reject(new Error(resp.error === 'popup_closed_by_user' || resp.error === 'access_denied'
              ? 'Sign-in was cancelled.'
              : ('Google sign-in failed: ' + resp.error)));
            return;
          }
          _token = resp.access_token;
          _tokenScopes = scopeStr.split(' ').filter(Boolean);
          try { sessionStorage.setItem(SESSION_FLAG, '1'); } catch (e) {}
          log('token acquired for scopes: ' + scopeStr);
          emitAuthChanged();
          resolve(_token);
        };
        client.error_callback = function (err) {
          reject(new Error('Google sign-in failed: ' + (err && err.type ? err.type : 'unknown error')));
        };
        client.requestAccessToken({});
      });
    });
  }

  window.ClipSATGoogle = {
    configured: true,

    isSignedIn: function () { return !!_token; },

    isConnected: function () { return !!_token; },

    grantedScopes: function () { return _tokenScopes.slice(); },

    getToken: function () { return _token; },

    ensureScopes: function (scopes) {
      var list = Array.isArray(scopes) ? scopes.filter(Boolean) : [];
      if (_token && scopesCovered(_tokenScopes, list)) {
        return Promise.resolve(_token);
      }
      var union = list.slice();
      _tokenScopes.forEach(function (s) { if (union.indexOf(s) === -1) union.push(s); });
      return requestToken(union, false);
    },

    trySilentRestore: function () {
      return Promise.resolve(null);
    },

    signOut: function () {
      if (_token && window.google && window.google.accounts && window.google.accounts.oauth2) {
        try { window.google.accounts.oauth2.revoke(_token, function () { log('token revoked'); }); } catch (e) {}
      }
      _token = null;
      _tokenScopes = [];
      try { sessionStorage.removeItem(SESSION_FLAG); } catch (e) {}
      emitAuthChanged();
    }
  };
})();
