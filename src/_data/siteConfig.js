'use strict';

module.exports = function () {
  var standaloneAndroid = process.env.CLIPSAT_STANDALONE_ANDROID === '1';
  return {
    standaloneAndroid: standaloneAndroid,
    cdnBase: standaloneAndroid ? '' : (process.env.CLIPSAT_CDN_BASE || '').replace(/\/+$/, ''),
    // Set CLIPSAT_ADSENSE_CLIENT_ID (e.g. "ca-pub-1234567890123456") or configure directly once issued by Google AdSense.
    adsenseClientId: standaloneAndroid ? '' : (process.env.CLIPSAT_ADSENSE_CLIENT_ID || '').trim(),
  };
};
