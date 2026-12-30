/* Country Fit: finds the phone's location for punch in. Shared by the website and the one-tap page.
   iPhones often fail the first request or start with a rough reading, so this keeps listening until the reading is good. */
window.CFLocate = (() => {
  const PLACES = {Bavdhan: [18.519432, 73.77845], Kothrud: [18.5087174, 73.8227228]}, NEAR = 150, ua = navigator.userAgent;
  const apple = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), chrome = /CriOS/.test(ua);
  const dist = (b, x) => { const k = Math.PI / 180, p = PLACES[b], u = Math.sin((x.lat - p[0]) * k / 2), v = Math.sin((x.lng - p[1]) * k / 2); return 12742000 * Math.asin(Math.sqrt(u * u + Math.cos(x.lat * k) * Math.cos(p[0] * k) * v * v)); };
  const at = (b, x) => x.acc <= 1000 && dist(b, x) - Math.min(x.acc, 100) <= NEAR, near = (x) => Object.keys(PLACES).sort((a, b) => dist(a, x) - dist(b, x))[0];
  const far = (b, x) => { const m = dist(b, x); return m < 950 ? Math.round(m / 50) * 50 + ' m' : (m / 1000).toFixed(m < 9950 ? 1 : 0) + ' km'; };
  /* answers as soon as a reading is at a studio; otherwise gives readings 12 seconds to improve. Gives up only after a minute with none */
  const find = (slow) => new Promise((yes, no) => {
    if (!navigator.geolocation) return no(new Error('place'));
    let id = null, last = null, over = false, settle, again; const end = (f, v) => { if (over) return; over = true; navigator.geolocation.clearWatch(id); [settle, again, hint, stop].forEach(clearTimeout); f(v); };
    const hint = setTimeout(() => slow?.(), 6000), stop = setTimeout(() => last ? end(yes, last) : end(no, new Error('place')), 60000);
    const got = (p) => { const old = Date.now() - p.timestamp; if (old > 12e4 && old < 2592e6) return; const x = {lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy}; if (!last || x.acc <= last.acc * 1.5) last = x; if (at(near(x), x)) return end(yes, x); settle ??= setTimeout(() => end(yes, last), 12000); };
    const bad = (e) => { if (over) return; if (e.code === 1) return end(no, new Error('denied')); navigator.geolocation.clearWatch(id); clearTimeout(again); again = setTimeout(go, 1200); };
    const go = () => { if (!over) id = navigator.geolocation.watchPosition(got, bad, {enableHighAccuracy: true, timeout: 20000, maximumAge: 0}); };
    go();
  });
  const app = chrome ? 'Chrome' : 'Safari Websites';
  const help = {
    denied: apple ? `Your iPhone is not sharing its location. Please check these:\n1. Open Settings, then Privacy & Security, then Location Services, and turn it on.\n2. On the same page tap ${app}. Choose While Using the App and turn on Precise Location.\n3. Come back to this page. Tap the menu beside the website address, then Website Settings, and set Location to Allow.\n4. Refresh the page and punch in again.` : 'Punch in needs your location. Tap the icon to the left of the website address, open Permissions, allow Location, then try again.',
    place: apple ? `Your iPhone could not find your location. Please tap Punch in once more. If it still fails, open Settings, Privacy & Security, Location Services, tap ${app} and choose While Using the App.` : 'We could not find your location. Please turn on location on your phone and try again.',
    rough: apple ? `Your iPhone is sharing only a rough location. Open Settings, Privacy & Security, Location Services, tap ${app} and turn on Precise Location. Then try again.` : 'Your phone gave only a rough location. Please turn on precise location and try again.'
  };
  return {PLACES, NEAR, at, near, far, find, help};
})();
