'use strict';

module.exports = function () {
  return {
    cdnBase: (process.env.CLIPSAT_CDN_BASE || '').replace(/\/+$/, ''),
    // Set CLIPSAT_ADSENSE_CLIENT_ID (e.g. "ca-pub-1234567890123456") or configure directly once issued by Google AdSense.
    adsenseClientId: (process.env.CLIPSAT_ADSENSE_CLIENT_ID || '').trim(),
  };
};
