/**
 * The inline script that registers the service worker (docs/adr/ADR-009: under 1 KB gzip, counted in
 * a normal visit; e2e/offline.spec.ts measures it). Root scope only. A failure is logged once and
 * never shown. The layout includes it only in a production build.
 */
export const SW_REGISTER_SCRIPT =
  'if("serviceWorker"in navigator)addEventListener("load",function(){' +
  'navigator.serviceWorker.register("/sw.js",{scope:"/"}).catch(function(e){' +
  'console.warn("Offline support is not available:",e&&e.message)})})';
