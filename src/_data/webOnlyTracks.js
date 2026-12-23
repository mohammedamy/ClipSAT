'use strict';

/**
 * src/_data/webOnlyTracks.js — Single Source of Truth for Web-Only Curriculum Tracks
 *
 * Tracks listed in WEB_ONLY_TRACKS ship in full on the Website (_site/, https://clipsat.org)
 * and are completely excluded from Standalone Android builds (CLIPSAT_STANDALONE_ANDROID=1,
 * _android_public/, _site_android/, android/app/src/main/assets/www/).
 */

const WEB_ONLY_TRACKS = new Set([]);

function isStandaloneAndroidBuild() {
  return process.env.CLIPSAT_STANDALONE_ANDROID === '1';
}

function isWebOnlyTrack(slug) {
  return WEB_ONLY_TRACKS.has(String(slug || '').trim());
}

function shouldIncludeTrackInCurrentBuild(slug) {
  return !(isStandaloneAndroidBuild() && isWebOnlyTrack(slug));
}

module.exports = {
  WEB_ONLY_TRACKS,
  isStandaloneAndroidBuild,
  isWebOnlyTrack,
  shouldIncludeTrackInCurrentBuild,
};
