'use strict';

/**
 * src/_data/tracksManifest.js — Backward-compatible alias for platformManifest.js.
 * Exposes the exact same canonical build-time object as `tracksManifest` for all
 * existing templates, build.js, and verification suites.
 */

const platformManifest = require('./platformManifest');

module.exports = function () {
  return platformManifest();
};
module.exports.computeTracksManifest = platformManifest.computePlatformManifest;
module.exports.computePlatformManifest = platformManifest.computePlatformManifest;
