/* Country Fit — page behaviour */
{
/* SETTING: paste the Google Apps Script web app URL (ends in /exec) between the quotes.
   It turns on live reviews and attendance on countryfit.in. While empty, both go by WhatsApp there. */
const API = "https://script.google.com/macros/s/AKfycbxBNjOIT4kEYL9jE-U7HlSXsoaCTcWvNsBHuMh7n6swYkFynP83JsLttIekWBB5Mqf78w/exec";
const WA = '917709507570';
const $ = (id) => document.getElementById(id);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
const wa = (t) => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mem = {get: (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }};

/* menu */
const nav = $('nav'), menu = $('menu'), setMenu = (on) => { nav.classList.toggle('on', on); menu.setAttribute('aria-expanded', on); };
menu.onclick = () => setMenu(!nav.classList.contains('on')); nav.addEventListener('click', () => setMenu(false));

/* classes */
const C = [['zumba', 'Zumba', 'Latin and Bollywood dance cardio'], ['aerobics', 'Aerobics', 'Heart-pumping step and floor routines'], ['core', 'Core Training', 'Abs, planks and a strong centre'], ['yoga', 'Yoga', 'Flexibility, balance and calm'], ['functional', 'Functional Training', 'Kettlebells, bands and circuits'], ['weight', 'Weight Training', 'Coach-guided strength and toning']];
$('cards').innerHTML = C.map(([k, t, d]) => `<article class="card" data-k="${k}"><div class="pic"><img src="img/${k}-poster.jpg" alt="" loading="lazy"><video muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video></div><button class="hit" aria-label="Play the ${t} video here" aria-pressed="false"></button><div class="t"><h3>${t}</h3><p>${d}</p></div><button class="play" aria-label="Play the ${t} video full screen"><svg width="22" height="22" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3l12 7-12 7z" fill="currentColor"/></svg></button></article>`).join('');
$('fc').innerHTML = C.map((c) => `<option>${c[1]}</option>`).join('') + '<option>Not sure yet</option>';

/* team: to add a photo, put the file in img/ and write its name in the first slot */
const T = [['sanim', 'Sanim Mariam', 'Head Trainer, Kothrud'], ['ashwin', 'Ashwin Zope', 'Head Trainer, Bavdhan'], ['devarth', 'Dev Chaudhary', 'Head Trainer'], ['amaan', 'Amaan Shaikh', 'Aerobics Coach'], ['poonam', 'Poonam Chormale', 'Zumba Instructor'], ['chandramauli', 'Chandramauli', 'Yoga Expert'], ['umesh', 'Umesh Gujjar', 'Zumba Instructor']];
$('coaches').innerHTML = T.map(([f, n, r]) => `<article class="coach">${f ? `<img src="img/${f}.jpg" alt="${n}" loading="lazy">` : `<div class="ph" aria-hidden="true"><span>${n[0]}</span></div>`}<div class="n"><b>${n}</b><span class="role">${r}</span></div></article>`).join('');

/* viewer for videos and photos */
const modal = $('modal'), mv = $('mv'), mf = $('mf'); let opener = null;
const show = (video) => { opener = document.activeElement; mv.hidden = !video; mf.hidden = video; modal.classList.add('on'); $('mx').focus(); };
const close = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); modal.classList.remove('on', 'gal'); $('mcount').textContent = ''; mprev.hidden = mnext.hidden = true; mv.pause(); mv.removeAttribute('src'); mv.load(); opener?.focus({preventScroll: true}); dispatchEvent(new Event('cf:closed')); };
/* class videos: hover plays them in the card on a computer, a tap does on a phone; the play icon opens full screen */
let playing = null, wait = 0, touch = false;
const stop = (c = playing) => { if (!c) return; clearTimeout(wait); c.classList.remove('on', 'load'); c.querySelector('.hit').setAttribute('aria-pressed', false); c.querySelector('video').pause(); if (playing === c) playing = null; };
const start = (c) => { if (playing === c) return; stop(); playing = c; const v = c.querySelector('video'); if (!v.src) v.src = `video/${c.dataset.k}.mp4`; c.classList.add('load'); c.querySelector('.hit').setAttribute('aria-pressed', true);
  v.play().then(() => { if (playing === c) { c.classList.remove('load'); c.classList.add('on'); } else v.pause(); }).catch(() => { if (playing === c) stop(c); }); };
const full = (c) => { const v = c.querySelector('video'), t = v.currentTime || 0; stop(); mv.src = `video/${c.dataset.k}.mp4`; mv.addEventListener('loadedmetadata', () => { mv.currentTime = t; }, {once: true}); show(true); mv.play().catch(() => {}); modal.requestFullscreen?.().catch(() => {}); };
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && modal.classList.contains('on')) close(); });
document.querySelectorAll('.card').forEach((c) => {
  c.addEventListener('pointerdown', (e) => { touch = e.pointerType !== 'mouse'; });
  c.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { clearTimeout(wait); wait = setTimeout(() => start(c), 120); } });
  c.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { clearTimeout(wait); stop(c); } });
  c.querySelector('.play').addEventListener('click', () => full(c));
  c.querySelector('.hit').addEventListener('click', (e) => { if (touch || e.detail === 0) playing === c ? stop(c) : start(c); else start(c); });
  new IntersectionObserver((es) => { if (!es.at(-1).isIntersecting) stop(c); }).observe(c);
});
$('mx').onclick = () => close(); modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (modal.classList.contains('on')) close(); setMenu(false); } });

/* ---------- photo albums ----------
   Each item is [file, caption] for a photo (img/g/ large, img/t/ small) or [file, caption, 'v'] for a clip in video/. */
const badge = '<span class="vb" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 20 20"><path d="M5 3l12 7-12 7z" fill="currentColor"/></svg></span>';
let set = [], at0 = 0; const mprev = $('mprev'), mnext = $('mnext');
const big = (f) => /^(data:image\/jpeg;base64,|\/_blob\/)/.test(f) ? f : `img/g/${f}.jpg`; /* clients' own photos come with their full address */
const view = (i) => { at0 = (i + set.length) % set.length; const [f, c, v] = set[at0]; mv.pause(); mv.hidden = !v; mf.hidden = !!v; $('mcount').textContent = (v ? c + '  ·  ' : '') + (set.length > 1 ? `${at0 + 1} of ${set.length}` : '');
  if (v) { mv.src = `video/${f}.mp4`; mv.play().catch(() => {}); } else { $('mi').src = big(f); $('mi').alt = c; $('mc').textContent = c; const n = set[(at0 + 1) % set.length]; if (!n[2]) new Image().src = big(n[0]); } };
const openSet = (items, i = 0) => { set = items; modal.classList.add('gal'); mprev.hidden = mnext.hidden = items.length < 2; show(!!items[i][2]); view(i); };
mprev.onclick = () => view(at0 - 1); mnext.onclick = () => view(at0 + 1);
document.addEventListener('keydown', (e) => { if (!modal.classList.contains('gal') || set.length < 2) return; if (e.key === 'ArrowRight') view(at0 + 1); if (e.key === 'ArrowLeft') view(at0 - 1); });
let sx = null; modal.addEventListener('touchstart', (e) => { sx = e.target.closest('video,button') ? null : e.touches[0].clientX; }, {passive: true}); modal.addEventListener('touchend', (e) => { if (sx === null || set.length < 2 || !modal.classList.contains('gal')) return; const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 45) view(at0 + (d < 0 ? 1 : -1)); });
const count = (L) => { const v = L.filter((x) => x[2]).length, p = L.length - v; return [p && `${p} photo${p > 1 ? 's' : ''}`, v && `${v} video${v > 1 ? 's' : ''}`].filter(Boolean).join(', '); };
/* an album card: [title, line, items, focus] ; the first item is the cover */
const albums = (el, A) => { el.innerHTML = A.map(([t, l, L, pos], i) => `<button class="album${L.length > 1 ? ' many' : ''}" data-i="${i}" aria-label="Open ${t}: ${count(L)}"><span class="ph0"><img src="img/t/${L[0][0]}.jpg" alt="" loading="lazy"${pos ? ` style="object-position:${pos}"` : ''}>${L[0][2] ? `<video src="video/${L[0][0]}.mp4" muted loop playsinline preload="none"></video>` : ''}</span><span class="n"><b>${t}</b><small>${l ? l + '. ' : ''}${count(L)}</small></span></button>`).join('');
  el.addEventListener('click', (e) => { const b = e.target.closest('.album'); if (b) openSet(A[+b.dataset.i][2]); });
  el.querySelectorAll('video').forEach((v) => { v.addEventListener('playing', () => { v.style.opacity = 1; }); if (!RM) new IntersectionObserver((es) => { es.at(-1).isIntersecting ? v.play().catch(() => {}) : v.pause(); }, {threshold: .4}).observe(v); }); };

/* contests: [photo, prize, name, focus]. Best Garba Dress Up winners, first to third */
const WIN = [['award2', '1st prize', 'Vrutika Tandel', '50% 22%', '#ffc21a', '#a36c00'], ['award4', '2nd prize', 'Gayatri Trivedi', '53% 50%', '#d5dde3', '#7d8890'], ['award3', '3rd prize', 'Anagha Upasani', '57% 50%', '#e79a5b', '#8a4a1c']];
const W = [...WIN.map(([f, n, who]) => [f, `${who}, ${n}, Best Garba Dress Up`]), ['award1', 'Applause for our winners'], ['award5', 'The whole batch at the prize giving']];
$('podium').innerHTML = WIN.map(([f, n, who, pos, m, d], i) => `<button class="win" data-i="${i}" style="--m:${m};--d:${d}" aria-label="Open photo: ${who}, ${n}"><img src="img/g/${f}.jpg" alt="" loading="lazy" style="object-position:${pos}"><span class="n"><i aria-hidden="true">${i + 1}</i><span><b>${who}</b><small>${n}, Best Garba Dress Up</small></span></span></button>`).join('');
$('felic').innerHTML = W.slice(3).map(([f, c], i) => `<button data-i="${i + 3}" aria-label="Open photo: ${c}"><img src="img/g/${f}.jpg" alt="" loading="lazy"></button>`).join('');
$('contests').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) openSet(W, +b.dataset.i); });

/* festives, one album per festival */
albums($('fgrid'), [
  ['Holi', 'Colours, petals and dance', [['holi1', 'Holi colours at the studio'], ['fest-dance', 'Holi dance in white and red', 'v'], ['holi2', 'Dupattas in the air'], ['holi3', 'The Holi dance group'], ['holi4', 'Gulal selfie'], ['holi5', 'Playing Holi with flower petals'], ['holi6', 'Petals everywhere']], '50% 62%'],
  ['Navratri', 'Dandiya and garba', [['nav1', 'Dandiya sticks up'], ['nav-dance1', 'Garba on the turf', 'v'], ['nav6', 'The morning batch, dressed for garba'], ['nav-group', 'Everyone in, before the music starts', 'v'], ['nav4', 'The evening batch in chaniya cholis'], ['nav-dance2', 'Garba with sunglasses on', 'v'], ['nav5', 'Our youngest dandiya dancer'], ['nav3', 'Sarees, kurtas and marigolds'], ['nav2', 'Festive colours, everyone in']]],
  ['Janmashtami', 'White kurtas and red sashes', [['jan1', 'Flutes up for Janmashtami'], ['jan-dance', 'The Janmashtami dance', 'v']]],
  ['Christmas', 'Santa caps and gifts', [['xmas3', 'Santa caps and pom-poms'], ['xmas1', 'Santa came to Country Fit'], ['xmas2', 'Christmas with the team'], ['xmas4', 'Everyone got a gift']]],
  ['Independence Day', 'The batch in tricolour', [['ind2', 'The tricolour, end to end'], ['ind1', 'Saffron, white and green']]],
  ['Republic Day', 'A salute from the studio', [['rep1', 'A salute from the studio'], ['rep2', 'Tricolour balloons on the turf'], ['rep3', 'I love India'], ['rep4', 'Saffron, white and green'], ['rep5', 'Namaste from the studio']]],
  ['Valentine’s Day', 'A workout with heart', [['val1', 'Balloons on the step platforms'], ['val2', 'Hearts out, knees up'], ['val-toss', 'Heart balloons in the air', 'v'], ['val3', 'Hand in hand in a circle'], ['val4', 'The batch in red and pink']]],
  ['Men’s Day', 'Handmade for our trainers', [['men1', 'Handmade Men’s Day figures']]]
]);

/* treks, newest first */
albums($('tgrid'), [
  ['Sunrise on the hill', '12 December 2026', [['trekE1', 'Sunrise on the hill']]],
  ['Up before the sun', '5 December 2026', [['trekD1', 'Sunrise at the top']], '50% 38%'],
  ['By the water', '28 November 2026', [['trekC1', 'A stop by the water'], ['trekC2', 'Selfie at the Krishna statue']]],
  ['City lights to lakeside', '21 November 2026', [['trekB1', 'Selfie by the lake'], ['trekB4', 'Ready to go before dawn'], ['trekB5', 'City lights behind us'], ['trekB2', 'On the trail'], ['trekB3', 'The whole group, and two new friends'], ['trekB6', 'Reflections'], ['trekB7', 'Made it to the water'], ['trekB8', 'Standing on the rock'], ['trekB9', 'Up a tree'], ['trekB10', 'A quiet minute by the water'], ['trekB11', 'Thumbs up from the rocks']]],
  ['Mist over the plateau', '2 November 2026', [['trek-mist', 'Mist over the plateau', 'v']]],
  ['Single file through the grass', '31 October 2026', [['trekA1', 'The group at the top'], ['trek-walk', 'Walking the trail', 'v'], ['trekA2', 'Single file through the grass'], ['trekA3', 'Rest stop']]]
]);

/* corporate sessions */
albums($('cgrid'), [
  ['Garba at the office', '', [['corp-garba', 'Garba session at an IT park'], ['corp-garba-clip', 'Garba in the office', 'v']]],
  ['Dance break', '', [['corp-dance2', 'Arms up, everyone', 'v'], ['corp-dance1', 'The whole floor joins in', 'v'], ['corp-dance3', 'Dancing between the desks', 'v']]],
  ['Desk stretches', '', [['corp-desk2', 'Side stretch from the office chair'], ['corp-desk1', 'Stretching at the workstations'], ['corp-talk', 'Leading the floor on the mic', 'v']]],
  ['Office yoga', '', [['corp-yoga1', 'The group after the yoga session'], ['corp-yoga', 'Child’s pose, all together', 'v'], ['corp-yoga2', 'Stretching out on the mats'], ['corp-yoga3', 'Kneeling back stretch']]],
  ['Clover Infotech', '', [['corp-clover', 'Seated wellness session at Clover Infotech']], '50% 0'],
  ['Team sessions', '', [['corp-team2', 'The full office team'], ['corp-team1', 'All smiles after the session']]]
]);

/* cards tilt towards the mouse */
if (fine && !RM) document.querySelectorAll('.card,.coach,.br,.win,.album').forEach((el) => { const k = /^(br|album|win)/.test(el.className) ? 9 : 16;
  el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); el.style.transform = `rotateY(${((e.clientX - r.left) / r.width - .5) * k}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * k}deg)`; });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; }); });

/* memories: two rings, workouts and birthdays (festivals live in Festives) */
const MEM = {
  workouts: [['work1', 'Dumbbell squad'], ['mem-zumba', 'Zumba smiles', 'v'], ['work2', 'Cobra pose, all together'], ['work4', 'Post-workout poses'], ['mem-weight', 'Lifting day', 'v'], ['work3', 'Holding the boat pose'], ['work5', 'After a Zumba session'], ['mem-aerobics', 'Step by step', 'v'], ['work6', 'Hearts on the turf'], ['work11', 'Finding balance'], ['work8', 'Team selfie'], ['mem-core', 'Crunch time', 'v'], ['work12', 'The morning batch in pink and red'], ['mem-plank', 'Planks along the steppers', 'v'], ['work13', 'Mirror selfie after class'], ['mem-steps', 'Steppers and sticks', 'v'], ['work10', 'Core work on the turf'], ['mem-zumba2', 'Hands up in evening Zumba', 'v'], ['work7', 'Arms up after a workout'], ['work9', 'Reaching higher together']],
  birthdays: [['bday3', 'Birthday cake on the step stack'], ['bday1', 'First bite of cake'], ['bday4', 'Cake before the workout'], ['bday2', 'Birthday with the batch'], ['bday-cake', 'Cutting the cake', 'v'], ['bday7', 'Strawberries, flowers and friends'], ['bday5', 'Cake for Krishna Sir'], ['bday6', 'A bite for the birthday boy']]
};
const ring = $('ring'), box = $('ringbox'); let L = [], P = [], panels = [], stepA = 36, ang = 0, goal = 0, drag = null, moved = 0, idle = 0, vis = false, last = -1, clip = null;
/* the clip facing you plays by itself */
const ringClip = () => { const p = vis && !modal.classList.contains('on') && P[last]?.[2] ? panels[last] : null; if (p === clip) return; if (clip) { clip.querySelector('video').pause(); clip.classList.remove('on'); } clip = p; if (p && !RM) { const v = p.querySelector('video'); if (!v.src) v.src = `video/${P[last][0]}.mp4`; v.play().then(() => { if (clip === p) p.classList.add('on'); else v.pause(); }).catch(() => {}); } };
const layout = () => { const w = ring.offsetWidth, R = w / 2 / Math.tan(Math.PI / P.length) * 1.1; ring.dataset.r = R; ring.dataset.tilt = Math.min(7, Math.asin(Math.min(1, .28 * w / R)) * 180 / Math.PI); /* more photos = flatter tilt, so the caption stays clear */ panels.forEach((p, i) => { p.style.transform = `rotateY(${i * stepA}deg) translateZ(${R}px)`; }); spin(); };
const front = () => ((Math.round(-goal / stepA) % P.length) + P.length) % P.length;
function spin() { ring.style.transform = `translateZ(${-ring.dataset.r}px) rotateX(${-ring.dataset.tilt}deg) rotateY(${ang}deg)`; panels.forEach((p, i) => { const z = Math.cos((ang + i * stepA) * Math.PI / 180); p.style.filter = `brightness(${(.62 + .38 * z).toFixed(2)})`; }); const f = front(); if (f !== last) { last = f; $('memcap').textContent = P[f][1]; ringClip(); panels.forEach((p, i) => { p.tabIndex = i === f ? 0 : -1; }); } }
function load(k) { if (clip) { clip.querySelector('video').pause(); clip = null; } L = MEM[k]; P = [...L]; while (P.length < 8) P.push(...L); stepA = 360 / P.length; ang = goal = 0; last = -1;
  ring.innerHTML = P.map(([f, c, v], i) => `<button data-i="${i}" aria-label="Open ${v ? 'video' : 'photo'}: ${c}"><img src="img/t/${f}.jpg" alt="" loading="lazy" draggable="false">${v ? `<video muted loop playsinline preload="none" tabindex="-1"></video>${badge}` : ''}</button>`).join(''); panels = [...ring.children]; layout();
  document.querySelectorAll('#mtabs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k)); }
$('mtabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) load(b.dataset.k); });
const turn = (d) => { goal = Math.round(goal / stepA) * stepA - d * stepA; idle = performance.now() + 5000; if (RM) { ang = goal; spin(); } };
$('mp').onclick = () => turn(-1); $('mn').onclick = () => turn(1);
box.addEventListener('pointerdown', (e) => { drag = {x: e.clientX, a: goal}; moved = 0; });
addEventListener('pointermove', (e) => { if (!drag) return; const d = e.clientX - drag.x; moved = Math.max(moved, Math.abs(d)); goal = drag.a + d * .28; idle = performance.now() + 5000; if (RM) { ang = goal; spin(); } });
const drop = () => { if (drag) { drag = null; if (moved > 6) { goal = Math.round(goal / stepA) * stepA; if (RM) { ang = goal; spin(); } } } }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
ring.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || moved > 6) return; openSet(L, +b.dataset.i % L.length); ringClip(); });
addEventListener('resize', layout); addEventListener('cf:closed', () => ringClip()); load('workouts');
new IntersectionObserver((es) => { vis = es.at(-1).isIntersecting; ringClip(); if (vis && !RM) requestAnimationFrame(roll); }).observe(box);
let rolling = false; function roll() { if (rolling) return; rolling = true; let t0 = performance.now(); const f = (t) => { if (!vis) { rolling = false; return; } const dt = Math.min(50, t - t0); t0 = t; if (!drag && t > idle && !modal.classList.contains('on')) goal -= dt * .009; ang += (goal - ang) * Math.min(1, dt * .009); spin(); requestAnimationFrame(f); }; requestAnimationFrame(f); }

/* reviews already collected from members (they gave words, not star ratings) */
const R=[['Shruti Sant','I’ve never felt stronger or more confident! Country Fit helped me achieve my fitness goals and transform my body. It’s more than just a gym.'],['Deepti Kulkarni','When I started I was wearing XXL. Now I’m down to M, and I’ve never felt stronger. The variety keeps things exciting.'],['Aarti Sood','Well-maintained and clean, friendly management and wonderful trainers. I love the variety of activities and the flexible batch timings.'],['Prerana','1.3 years at the Bavdhan branch — weight loss, strength, stamina and higher energy levels. Three cheers to our trainers!'],['Sonal Sadafal','Upbeat, friendly trainers who genuinely care. I’ve seen incredible progress in my strength and stamina.'],['Priya Kulkarni','A member for 3 years. All types of workouts on one platform, and the trainers put in lots of effort for us.']];
const reel = $('reel'); let live = [];
const card = ({name, review, rating, date}, fresh) => `<figure class="rev${fresh ? ' new' : ''}">${rating ? `<div class="s" role="img" aria-label="${rating} out of 5 stars">${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}</div>` : ''}<blockquote>${esc(review)}</blockquote><figcaption>${esc(name)}${date ? `<small>${esc(date)}</small>` : ''}</figcaption></figure>`;
const clean = (x) => ({id: x.id, name: String(x.name || '').slice(0, 60), review: String(x.review || '').slice(0, 600), rating: Math.max(1, Math.min(5, Math.round(+x.rating) || 5)), date: String(x.date || '')});
let sig = null;
function paint() {
  const s = JSON.stringify(live); if (s === sig) return; const known = new Set((sig ? JSON.parse(sig) : live).map((x) => x.id)); sig = s;
  reel.innerHTML = live.map((x) => card(x, !known.has(x.id))).join('') + R.map(([name, review]) => card({name, review})).join('');
  const n = live.length; $('avg').hidden = !n; if (!n) return;
  $('avgn').textContent = (live.reduce((a, x) => a + x.rating, 0) / n).toFixed(1);
  $('bars').innerHTML = [5, 4, 3, 2, 1].map((k) => { const c = live.filter((x) => x.rating === k).length; return `<div><span>${k} ★</span><i style="--p:${c / n * 100}%"></i><span>${c}</span></div>`; }).join('');
}
paint();
const slide = (d) => reel.scrollBy({left: d * (reel.firstElementChild.offsetWidth + 20), behavior: 'smooth'}); $('rp').onclick = () => slide(-1); $('rx').onclick = () => slide(1);

/* ---------- personal goals: clients' own stories and photos ---------- */
let goals = [], gsig = null; const shots = new Map(), okId = (v) => /^[\w-]{8,100}$/.test(v || '') ? v : '';
const gclean = (x) => ({id: String(x.id), name: String(x.name || '').slice(0, 60), words: String(x.words || '').slice(0, 400), date: String(x.date || ''), before: okId(x.before), after: okId(x.after)});
const parts = (g) => [['Before', g.before], ['After', g.after]].filter((p) => p[1]);
function gpaint() {
  const s = JSON.stringify(goals); if (s === gsig) return; gsig = s;
  $('wall').innerHTML = goals.map((g, i) => `<article class="gcard">${parts(g).length ? `<button class="ps" data-g="${i}" aria-label="Open photos from ${esc(g.name)}">${parts(g).map(([l, id]) => `<span><img data-id="${id}" alt="">${g.before && g.after ? `<em>${l}</em>` : ''}</span>`).join('')}</button>` : ''}<div><b>${esc(g.name)}</b><p>${esc(g.words)}</p><small>${esc(g.date)}</small></div></article>`).join('') || '<p class="empty" style="grid-column:1/-1;max-width:none;margin:0">Be the first to share your goal</p>';
  document.querySelectorAll('#wall img').forEach((m) => { const id = m.dataset.id; if (shots.has(id)) m.src = shots.get(id); else see.observe(m); });
}
const see = new IntersectionObserver((es) => es.forEach(async (e) => { if (!e.isIntersecting) return; const m = e.target, id = m.dataset.id; see.unobserve(m); try { if (!shots.has(id)) shots.set(id, await store.photo(id)); m.src = shots.get(id); } catch {} }), {rootMargin: '300px'});
$('wall').addEventListener('click', (e) => { const b = e.target.closest('[data-g]'); if (!b) return; const g = goals[+b.dataset.g], L = parts(g).filter((p) => shots.has(p[1])).map(([l, id]) => [shots.get(id), g.before && g.after ? `${g.name}, ${l.toLowerCase()}` : g.name]); if (L.length) openSet(L); });
gpaint();
/* photos are made smaller in the browser first, which also removes the location stored inside them */
const shrink = async (file) => { const u = URL.createObjectURL(file), im = new Image(); try { im.src = u; await im.decode(); const k = Math.min(1, 1100 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return await new Promise((y, n) => c.toBlob((b) => b ? y(b) : n(new Error('photo')), 'image/jpeg', .82)); } finally { URL.revokeObjectURL(u); } };
const b64 = (b) => new Promise((y, n) => { const f = new FileReader(); f.onload = () => y(f.result.split(',')[1]); f.onerror = n; f.readAsDataURL(b); });
const shot = [null, null];
const put = (i, blob) => { shot[i] = blob; const box = $('g' + i).parentElement; const o = box.querySelector('img'); if (o) { URL.revokeObjectURL(o.src); o.remove(); box.querySelector('em').remove(); } if (blob) box.insertAdjacentHTML('beforeend', `<img src="${URL.createObjectURL(blob)}" alt=""><em>${i ? 'After' : 'Before'}</em>`); };
[0, 1].forEach((i) => $('g' + i).addEventListener('change', async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; $('gerr').textContent = ''; try { put(i, await shrink(f)); } catch { $('gerr').textContent = 'That photo could not be opened. Please try a JPG or PNG photo.'; } }));
const gbad = (ph) => !$('gn').value.trim() ? 'Please add your name.' : $('gt').value.trim().length < 3 ? 'Please write a few words about what you achieved.' : ph && !shot[0] && !shot[1] ? 'Please add at least one photo.' : !$('gc').checked ? 'Please tick the box so we have your permission.' : '';
$('gf').addEventListener('submit', async (e) => { e.preventDefault(); if (!store?.goal || !need($('gerr'))) return; $('gok').textContent = ''; const m = $('gerr').textContent = gbad(true); if (m) return; const b = $('ggo'); b.disabled = true; b.textContent = 'Sharing…';
  try { const d = $('ghp').value ? {} : await store.goal({name: $('gn').value.trim(), words: $('gt').value.trim(), photos: [...shot]}); $('gok').textContent = d.pending ? 'Thank you! Your story will appear here once our team has checked it.' : 'Thank you! Your story is now on the wall.'; $('gt').value = ''; $('gc').checked = false; put(0, null); put(1, null); }
  catch (x) { if (!lost(x)) $('gerr').textContent = 'That did not go through. Check your connection and try again.'; } b.disabled = false; who(); });
$('gwa').addEventListener('click', (e) => { const m = $('gerr').textContent = gbad(false); if (m) { e.preventDefault(); return; } $('gwa').href = wa(`Hi Country Fit! I'd like to share my transformation on the website.\nName: ${$('gn').value.trim()}\nWhat I achieved: ${$('gt').value.trim()}\nI am 18 or older, the photos are of me, and you may show them with my name.\n(My photos are below)`); });

/* ---------- accounts: open to everyone, email + 6-digit code ---------- */
let me = null, step = 1, mail = '', ticket = '', after = null, fresh = false; try { me = JSON.parse(mem.get('cf-me') || 'null'); } catch {}
const dlg = $('acct'), QT = {code: 'That code is not right. Please check it and try again.', expired: 'That code has expired. Please ask for a new one.', busy: 'Too many tries just now. Please wait a while and try again.', closed: 'This account has been turned off. Please message us on WhatsApp.', email: 'Please check your email address.', missing: 'Please check your details and try again.', google: 'Google could not confirm that account. Please try again, or use an email code below.', notgmail: 'Google can’t confirm that email address. Please use an email code below, or choose a Gmail account.'};
const GID = '703525242167-1kd8pfvhbtui85p0krclgdggc53u3ncj.apps.googleusercontent.com';
const keepMe = (u) => { me = u; mem.set('cf-me', u ? JSON.stringify(u) : ''); who(); };
/* a form that needs an account: fills in the member, or offers log in. On countryfit.in before the script is connected, the WhatsApp forms stay as they are */
function who() {
  const on = !!store, u = on ? me : null, first = u ? u.name.trim().split(/\s+/)[0] : '';
  document.querySelectorAll('[data-acc]').forEach((b) => { b.hidden = !on; }); document.querySelectorAll('[data-new]').forEach((b) => { b.hidden = !on || !!u; }); document.querySelectorAll('[data-out]').forEach((b) => { b.hidden = !u; }); $('accbar').hidden = !on; $('accbar').firstElementChild.textContent = u ? `Hi, ${first}` : 'Log in';
  const a = $('acc'); a.classList.toggle('in', !!u); a.textContent = u ? `Hi, ${first}` : 'Log in'; a.setAttribute('aria-label', u ? `Your account, ${u.name}` : 'Log in'); document.querySelector('.navacc').textContent = u ? `Your account: ${u.name}` : 'Log in';
  ['rn', 'gn', 'an', 'am'].forEach((id) => { $(id).parentElement.hidden = on; }); $('an').parentElement.parentElement.hidden = on;
  document.querySelectorAll('[data-asme]').forEach((p) => { p.hidden = !u; if (u) { p.textContent = 'Logged in as '; const b = document.createElement('b'); b.textContent = u.name; p.append(b); } });
  if (u) { $('rn').value = $('gn').value = $('an').value = u.name; $('am').value = u.last4; if (dirty !== u.email) { $('ab').value = u.branch; dirty = u.email; } }
  if (on) { $('rgo').textContent = u ? 'Post my review' : 'Log in to post'; $('ggo').textContent = u ? 'Share my transformation' : 'Log in to share'; $('ago').textContent = u ? 'Punch in' : 'Log in to punch in'; $('aagain').textContent = 'Back'; }
  $('mf2').hidden = !u; if (u) { if (!$('dn').value) $('dn').value = u.name; rshow(); }
  shut(); pshow();
}
let dirty = '', prog = null;
/* no punch in on Saturday and Sunday, by Pune time */
function shut() {
  const w = [0, 6].includes(new Date(today() + 'T00:00:00Z').getUTCDay()), h = $('hgo'), late = 'Punch in opens Monday'; $('aoff').hidden = !w;
  ['ago', 'awa', 'hgo'].forEach((id) => $(id).classList.toggle('off', w)); h.textContent = w ? 'Opens Monday' : 'Punch in'; if (w) { h.removeAttribute('href'); h.setAttribute('aria-disabled', 'true'); } else { h.href = '#attendance'; h.removeAttribute('aria-disabled'); }
  const b = $('ago'); if (w) { b.disabled = true; b.textContent = late; b.dataset.shut = 1; $('awa').hidden = true; if (!store) b.hidden = false; } else if (b.dataset.shut) { delete b.dataset.shut; b.disabled = false; mode(); }
}
/* days this month, consistent months in a row and rewards. Shown once the studio's script sends them */
function pshow() {
  /* the preview has no real attendance, so it shows sample numbers */
  if (me && !prog && store && !store.live) prog = {today: today(), days: 5, here: true, need: 20, streak: 2, sample: true, rewards: [[1, 'Your photo on the Studio Board'], [2, 'Free 1-day pass for a friend'], [3, 'Trophy and felicitation'], [6, '15 extra days on your next membership'], [12, 'A gift from the studio']]};
  const p = me && prog; $('prog').hidden = !p; if (!p) return;
  const [y, m, d] = p.today.split('-').map(Number), name = (k) => new Date(Date.UTC(y, m - 1 + k, 1)).toLocaleDateString('en-IN', {timeZone: 'UTC', month: 'long'}), left = p.need - p.days, end = new Date(Date.UTC(y, m, 0)).getUTCDate(), n = (x, w) => `${x} ${w}${x === 1 ? '' : 's'}`;
  let free = 0; for (let i = p.here ? d + 1 : d; i <= end; i++) if (new Date(Date.UTC(y, m - 1, i)).getUTCDay() % 6) free++;
  $('pn').textContent = p.days; $('pof').textContent = `of ${n(p.need, 'day')} in ${name(0)}`; $('pb').style.width = Math.min(100, p.days / p.need * 100) + '%';
  $('pmsg').textContent = left <= 0 ? `You did it! ${name(0)} is a consistent month.` : left <= free ? `${left <= 5 ? 'Just ' : ''}${n(left, 'more day')} to make ${name(0)} count. There ${free === 1 ? 'is 1 weekday' : `are ${free} weekdays`} left.` : `There aren’t enough weekdays left for ${name(0)} to count, but every workout still does. ${name(1)} is a fresh start!`;
  const done = p.streak * p.need + (left > 0 ? p.days : 0), next = p.rewards.find((r) => r[0] > p.streak); $('plist').replaceChildren(...p.rewards.map((r) => { const li = document.createElement('li'), got = r[0] <= p.streak, t = [['b', n(r[0], 'month')], ['span', r[1]], ['i', got ? '✓ Earned' : `${done} of ${r[0] * p.need} days`]]; li.className = got ? 'got' : r === next ? 'next' : ''; li.append(...t.map(([k, x]) => { const e = document.createElement(k); e.textContent = x; return e; })); const bar = document.createElement('div'), fill = document.createElement('u'); bar.className = 'pbar'; bar.setAttribute('aria-hidden', 'true'); fill.style.width = (got ? 100 : Math.min(100, done / (r[0] * p.need) * 100)) + '%'; bar.append(fill); li.append(bar); return li; }));
  $('prule').textContent = `A consistent month is ${p.need} days or more, Monday to Friday. Two punch ins on one day count as one. If a month falls short, the count starts again.${p.sample ? ' These are sample numbers for the preview.' : ''}`;
}
const go = (n) => { step = n; if (n === 1 || n === 3) { $('q' + n).prepend($('qd')); $('qd').hidden = n === 1 && !fresh; } $('qsend').textContent = fresh ? 'Create account' : 'Log in'; $('qswap').firstElementChild.textContent = fresh ? 'Already have an account?' : 'New here?'; $('qmode').textContent = fresh ? 'Log in' : 'Create account'; [1, 2, 3, 4].forEach((k) => { $('q' + k).hidden = k !== n; }); gshow(n); $('qerr').textContent = ''; $('qh').textContent = ['', fresh ? 'Create account' : 'Log in', 'Check your email', 'Create your account', 'Your account'][n];
  $('qp').textContent = n === 1 ? 'There is no password to remember.' : n === 2 ? `We sent a code to ${mail}. It works for 10 minutes. If you can’t see it, look in spam.` : n === 3 ? 'There is no account with this email yet. Add your details to create one.' : `${me?.name}, ${me?.email}, ${me?.branch}`; $(['', store?.live && GID.endsWith('.com') ? 'qh' : fresh ? 'qn' : 'qe', 'qc', $('qn').value ? 'qm' : 'qn', 'qout'][n]).focus(); };
/* "Continue with Google": the button is Google's own, loaded only when the login window opens */
let gsi = null;
function gshow(n) {
  const on = !!store?.live && GID.endsWith('.com'); $('qgoogle').hidden = true; if (!on || n !== 1) return; $('qor').textContent = fresh ? 'or sign up with an email code' : 'or log in with an email code';
  gsi ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok; s.onerror = no; document.head.append(s); }).then(() => google.accounts.id.initialize({client_id: GID, callback: gdone, ux_mode: 'popup', auto_select: false}));
  gsi.then(() => { if (step !== 1) return; $('qgoogle').hidden = false; $('qg').replaceChildren(); google.accounts.id.renderButton($('qg'), {type: 'standard', theme: 'outline', size: 'large', shape: 'rectangular', text: 'continue_with', logo_alignment: 'left', width: Math.min(400, Math.max(220, $('qgoogle').clientWidth))}); }).catch(() => { gsi = null; });
}
async function gdone(r) {
  if ($('q1').dataset.busy) return; $('q1').dataset.busy = 1; $('qerr').textContent = ''; $('qgnote').textContent = 'Logging you in…';
  try { const d = await store.google(r.credential); if (d.user) known(d); else { mail = d.email || ''; ticket = d.ticket; const f = fresh && details(); if (f && typeof f !== 'string') inside(await store.create({ticket, ...f})); else { if (!$('qn').value) $('qn').value = d.name || ''; go(3); $('qp').textContent = `Almost done! ${mail} is confirmed. Just add your details.`; } } }
  catch (x) { $('qerr').textContent = QT[x.message] || 'That did not go through. Check your connection and try again.'; }
  delete $('q1').dataset.busy; $('qgnote').textContent = 'No code needed. Works even if your mailbox is full.';
}
const login = (then, isNew = false) => { after = then || null; fresh = isNew; if (!dlg.open) dlg.showModal(); go(me ? 4 : 1); };
const need = (err) => { if (me) return true; login(() => { err.textContent = ''; }); return false; };
const lost = (e) => { if (e?.message !== 'login') return false; keepMe(null); login(); $('qerr').textContent = 'Please log in again.'; return true; };
/* the answer can arrive after a log out, or after someone else logs in: only use it for the login that asked */
const recheck = () => { const t = me; if (t) store.check().then((d) => { if (d.user && me === t) prog = d.progress || null; if (d.user && me === t) keepMe({...me, ...d.user}); }).catch((e) => { if (e.message === 'login' && me === t) keepMe(null); }); };
const inside = (d) => { prog = d.progress || null; keepMe({name: d.user.name, email: d.user.email, last4: d.user.last4, branch: d.user.branch, token: d.token || ''}); dlg.close(); after?.(); after = null; };
const known = (d) => { inside(d); if (fresh) { login(); $('qp').textContent = `You already had an account, so we logged you in. ${$('qp').textContent}`; } };
const ask = (id, busy, f) => $(id).addEventListener('submit', async (e) => { e.preventDefault(); const b = $(id).querySelector('.btn'), t = b.textContent; if (b.disabled) return; $('qerr').textContent = ''; b.disabled = true; b.textContent = busy;
  try { const m = await f(); if (m) $('qerr').textContent = m; } catch (x) { $('qerr').textContent = QT[x.message] || 'That did not go through. Check your connection and try again.'; } b.disabled = false; b.textContent = t; });
const details = () => { const name = $('qn').value.trim(), m = $('qm').value.replace(/\D/g, '').replace(/^(?:0|91)(?=\d{10}$)/, ''); return !name ? 'Please add your name.' : m.length !== 10 ? 'Please add your 10-digit mobile number.' : {name, mobile: m, branch: $('qb').value}; };
ask('q1', 'Sending…', async () => { if (fresh && typeof details() === 'string') return details(); mail = $('qe').value.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) return QT.email; const d = await store.code(mail); $('qc').value = ''; go(2); if (d.preview) $('qp').textContent = 'This is the preview, so no email is sent. Use the code 123456.'; });
ask('q2', 'Checking…', async () => { const c = $('qc').value; if (c.length !== 6) return 'Please enter all 6 digits.'; const d = await store.verify(mail, c); if (d.user) return known(d);
  ticket = d.ticket; if (!fresh) return go(3); try { inside(await store.create({ticket, ...details()})); } catch (x) { go(3); $('qp').textContent = 'Please check your details and try once more.'; throw x; } });
ask('q3', 'Creating…', async () => { const d = details(); if (typeof d === 'string') return d; inside(await store.create({ticket, ...d})); });
$('qc').addEventListener('input', () => { $('qc').value = $('qc').value.replace(/\D/g, '').slice(0, 6); });
$('qback').onclick = () => go(1); $('qx').onclick = () => dlg.close(); dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
const logout = () => { if (store?.live && said()) navigator.serviceWorker?.getRegistration().then(async (g) => { const sub = await g?.pushManager.getSubscription(); await sub?.unsubscribe(); }).catch(() => {}); mem.set('cf-remind', ''); ['dn', 'qn', 'qm', 'qe'].forEach((k) => { $(k).value = ''; }); keepMe(null); $('rn').value = $('gn').value = $('an').value = $('am').value = ''; ['cf-name', 'cf-last4'].forEach((k) => mem.set(k, '')); $('adone').hidden = true; $('af').hidden = false; if (dlg.open) dlg.close(); };
$('qout').onclick = logout; document.querySelectorAll('[data-out]').forEach((b) => b.addEventListener('click', logout));
document.querySelectorAll('[data-acc]').forEach((b) => b.addEventListener('click', () => login()));
document.querySelectorAll('[data-new]').forEach((b) => b.addEventListener('click', () => login(null, true)));
$('qmode').onclick = () => { fresh = !fresh; go(1); };

/* ---------- where live reviews, goals and attendance are kept ---------- */
const TZ = 'Asia/Kolkata', today = () => new Date().toLocaleDateString('en-CA', {timeZone: TZ}), clock = () => new Date().toLocaleTimeString('en-IN', {timeZone: TZ, hour: 'numeric', minute: '2-digit'});
const nice = (d) => new Date(d).toLocaleDateString('en-IN', {timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric'});
const hash = (s) => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const counts = (b, k) => { $('nB').textContent = b; $('nK').textContent = k; $('now').hidden = false; };
let store = null;
function apiStore() {
  const call = async (body) => { const r = await fetch(API, {method: 'POST', body: JSON.stringify({...body, token: me?.token || ''})}), d = await r.json(); if (!d.ok) throw new Error(d.error || 'failed'); return d; };
  const pull = async () => { const d = await (await fetch(API + '?t=' + Date.now())).json(); if (Array.isArray(d.reviews)) { live = d.reviews.map(clean); paint(); } if (Array.isArray(d.goals)) { goals = d.goals.map(gclean); gpaint(); } if (d.present) counts(+d.present.Bavdhan || 0, +d.present.Kothrud || 0); };
  const tick = () => { if (!document.hidden) pull().catch(() => {}); }; tick(); setInterval(tick, 20000); document.addEventListener('visibilitychange', tick);
  return {live: true, remind: (o) => call({type: 'remind', ...o}), code: (email) => call({type: 'code', email}), verify: (email, code) => call({type: 'verify', email, code}), google: (credential) => call({type: 'google', credential}), create: (d) => call({type: 'create', ...d}), check: () => call({type: 'me'}),
    photo: async (id) => { const d = await (await fetch(API + '?photo=' + encodeURIComponent(id))).json(); if (!d.ok) throw new Error('photo'); return 'data:image/jpeg;base64,' + d.data; },
    goal: async (g) => { const p = await Promise.all(g.photos.map((b) => b ? b64(b) : '')); const d = await call({type: 'goal', name: g.name, words: g.words, before: p[0], after: p[1]}); pull().catch(() => {}); return d; },
    review: async (r) => { await call({type: 'review', ...r}); await pull().catch(() => {}); }, punch: async (p) => { const d = await call({type: 'attendance', ...p}); if (d.progress) prog = d.progress; pull().catch(() => {}); return d; }};
}
function dbStore(db, assets) {
  db.collection('reviews').orderBy('at', 'desc').limit(60).onSnapshot((s) => { live = s.docs.map((d) => clean({...d.data(), id: d.id, date: nice(d.data().at)})); paint(); }, () => {});
  db.collection('goals').orderBy('at', 'desc').limit(24).onSnapshot((s) => { goals = s.docs.map((d) => gclean({...d.data(), id: d.id, date: nice(d.data().at)})); gpaint(); }, () => {});
  let day = '', off = null; const watch = () => { if (day === today()) return; day = today(); off?.(); off = db.collection('attendance').where('date', '==', day).onSnapshot((s) => { const n = {Bavdhan: 0, Kothrud: 0}; s.docs.forEach((d) => { n[d.data().branch]++; }); counts(n.Bavdhan, n.Kothrud); }, () => {}); }; watch(); setInterval(watch, 60000);
  /* the preview cannot send emails, so it always takes the code 123456 */
  const acct = (e) => db.doc('accounts/a' + hash(e)); let seen = '';
  return {code: async () => ({preview: true}),
    verify: async (email, code) => { if (code !== '123456') throw new Error('code'); seen = email; const s = await acct(email).get(); return s.exists ? {user: s.data()} : {ticket: 'preview'}; },
    create: async (d) => { const user = {name: d.name, email: seen, last4: d.mobile.slice(-4), branch: d.branch}; await acct(seen).set({...user, at: Date.now()}); return {user}; },
    check: async () => { const s = await acct(me.email).get(); if (!s.exists && !s.metadata?.fromCache) throw new Error('login'); return {user: s.exists ? s.data() : me}; },
    photo: async (id) => '/_blob/' + id,
    goal: assets && (async (g) => { const ids = []; for (const b of g.photos) ids.push(b ? (await assets.upload(b)).id : ''); await db.doc('goals/g' + Date.now().toString(36) + hash(g.name + Math.random())).set({name: g.name, words: g.words, before: ids[0], after: ids[1], at: Date.now()}); return {}; }),
    review: (r) => db.doc('reviews/r' + Date.now().toString(36) + hash(r.name + Math.random())).set({name: r.name, review: r.review, rating: r.rating, at: Date.now()}),
    punch: async (p) => { const ref = db.doc(`attendance/${today()}_${p.branch}_${p.batch}_${hash(p.name.toLowerCase() + p.last4)}`), s = await ref.get(); if (s.exists) return {already: true, time: s.data().time}; const time = clock(); await ref.set({...p, date: today(), time, at: Date.now()}); return {time}; }};
}
function mode() { const on = !!store, g = !!store?.goal; $('ggo').hidden = $('gphotos').hidden = !g; $('gwa').hidden = g; $('glead').textContent = g ? 'Reached a goal? Share your story and your transformation photos.' : 'Reached a goal? Write your story, then add your transformation photos in the WhatsApp chat that opens.'; $('rgo').hidden = $('ago').hidden = !on; $('rwa').hidden = $('awa').hidden = on; $('rlead').textContent = on ? 'Trained with us? Your rating and review appear here the moment you post.' : 'Trained with us? Send us your rating and review, and we’ll add it here.';  who(); }

/* rate and review */
let rate = 0; const pick = $('pick'), RL = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
pick.innerHTML = [1, 2, 3, 4, 5].map((n) => `<button type="button" role="radio" aria-checked="false" aria-label="${n} star${n > 1 ? 's' : ''}">★</button>`).join('');
const setRate = (n) => { rate = n; [...pick.children].forEach((b, i) => { b.classList.toggle('on', i < n); b.setAttribute('aria-checked', i + 1 === n); b.tabIndex = i + 1 === (n || 1) ? 0 : -1; }); $('plabel').textContent = n ? `${n} out of 5, ${RL[n].toLowerCase()}` : 'Tap a star'; }; setRate(0);
pick.addEventListener('click', (e) => { const i = [...pick.children].indexOf(e.target.closest('button')); if (i > -1) setRate(i + 1); });
pick.addEventListener('keydown', (e) => { const d = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1}[e.key]; if (d) { e.preventDefault(); setRate(Math.max(1, Math.min(5, rate + d))); pick.children[rate - 1].focus(); } });
const rname = $('rn'), rtext = $('rt');
const rbad = () => !rate ? 'Please choose a star rating.' : !rname.value.trim() ? 'Please add your name.' : rtext.value.trim().length < 3 ? 'Please write a few words about your experience.' : '';
$('rf').addEventListener('submit', async (e) => { e.preventDefault(); if (!store || !need($('rerr'))) return; $('rok').textContent = ''; const m = $('rerr').textContent = rbad(); if (m) return; const b = $('rgo'); b.disabled = true; b.textContent = 'Posting…';
  try { if (!$('rhp').value) await store.review({name: rname.value.trim(), review: rtext.value.trim(), rating: rate}); $('rok').textContent = 'Thank you! Your review is live below.'; rtext.value = ''; setRate(0); reel.scrollTo({left: 0}); }
  catch (x) { if (!lost(x)) $('rerr').textContent = 'That did not go through. Check your connection and try again.'; } b.disabled = false; who(); });
$('rwa').addEventListener('click', (e) => { const m = $('rerr').textContent = rbad(); if (m) { e.preventDefault(); return; } $('rwa').href = wa(`Hi Country Fit! My review for the website:\n${'★'.repeat(rate)}${'☆'.repeat(5 - rate)} (${rate}/5)\n${rtext.value.trim()}\n- ${rname.value.trim()}`); });

/* punch in works only near the studio. The same check runs again in the Google script */
const PLACES = {Bavdhan: [18.519432, 73.77845], Kothrud: [18.5087174, 73.8227228]}, NEAR = 150;
const PT = {weekend: () => 'Punch in is closed on Saturday and Sunday. See you on Monday!', denied: () => 'Punch in needs your location. Please allow location for this website in your phone’s browser settings, then try again.', place: () => 'We could not find your location. Please turn on location on your phone and try again.', rough: () => 'Your phone gave only a rough location. Please turn on precise location and try again.',
  far: (b) => `You don’t seem to be at the ${b} studio. Punch in works only when you’re there. If you are inside, step near a window or the entrance and try again.`, other: (b) => `You seem to be at the ${b === 'Bavdhan' ? 'Kothrud' : 'Bavdhan'} studio. Please change the branch and punch in again.`};
const away = (b, x) => { const k = Math.PI / 180, p = PLACES[b], u = Math.sin((x.lat - p[0]) * k / 2), v = Math.sin((x.lng - p[1]) * k / 2); return 12742000 * Math.asin(Math.sqrt(u * u + Math.cos(x.lat * k) * Math.cos(p[0] * k) * v * v)); };
const fix = (o) => new Promise((y, n) => navigator.geolocation ? navigator.geolocation.getCurrentPosition((p) => y({lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy}), (e) => n(new Error(e.code === 1 ? 'denied' : 'place')), o) : n(new Error('place')));
const where = async (b) => { let x; try { x = await fix({enableHighAccuracy: true, timeout: 15000, maximumAge: 0}); } catch (e) { if (e.message === 'denied') throw e; x = await fix({enableHighAccuracy: false, timeout: 10000, maximumAge: 60000}); }
  const ok = (c) => away(c, x) - Math.min(x.acc, 100) <= NEAR; if (x.acc > 1000) throw new Error('rough'); if (!ok(b)) throw new Error(ok(b === 'Bavdhan' ? 'Kothrud' : 'Bavdhan') ? 'other' : 'far'); return x; };

/* punch-in reminders: phone notifications, sent by the Google script */
const DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
$('mdays').innerHTML = DAY.slice(0, 5).map((d, i) => `<label class="chip"><input type="checkbox" value="${i + 1}" checked>${d}</label>`).join('');
const canPush = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window, apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const said = () => { try { return JSON.parse(mem.get('cf-remind') || 'null'); } catch { return null; } };
function rshow() { const r = said(), on = !!r && r.email === me?.email, no = store?.live && !canPush; $('mset').hidden = on || no; $('mgo').hidden = no; $('mgo').textContent = on ? 'Turn off reminders' : 'Turn on reminders';
  $('mstate').textContent = on ? `Reminders are on: ${new Date('2026-01-01T' + r.time).toLocaleTimeString('en-IN', {hour: 'numeric', minute: '2-digit'})}, ${[...r.days].filter((d) => d < 6).map((d) => DAY[d - 1]).join(', ')}. You won’t get one if you’ve already punched in.` : no ? (apple ? 'On iPhone, add this website to your Home Screen first: tap Share, then Add to Home Screen. Open it from there, log in and turn on reminders.' : 'This browser can’t show notifications. Please open countryfit.in in Chrome.') : 'We’ll send a notification to this phone if you haven’t punched in yet.'; }
$('mf2').addEventListener('submit', async (e) => { e.preventDefault(); const err = $('merr'), b = $('mgo'), was = said(); err.textContent = ''; if (!store?.live) { err.textContent = 'This is the preview. Reminders work on countryfit.in.'; return; } b.disabled = true;
  try { if (was && was.email === me.email) { const reg = await navigator.serviceWorker.getRegistration(), sub = await reg?.pushManager.getSubscription(); await store.remind({off: true, link: sub?.endpoint || ''}); await sub?.unsubscribe(); mem.set('cf-remind', ''); }
    else { const days = [...document.querySelectorAll('#mdays :checked')].map((x) => x.value).join(''), time = $('mt').value; if (!time || !days) { err.textContent = 'Please choose a time and at least one day.'; return; }
      b.textContent = 'Turning on…'; if (await Notification.requestPermission() !== 'granted') { err.textContent = 'Notifications are blocked. Please allow them for this website in your browser settings, then try again.'; return; }
      const {key} = await store.remind({}), reg = await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; const raw = Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
      await (await reg.pushManager.getSubscription())?.unsubscribe(); const sub = await reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: raw}); await store.remind({on: true, time, days, link: sub.endpoint}); mem.set('cf-remind', JSON.stringify({email: me.email, time, days})); } }
  catch (x) { if (!lost(x)) err.textContent = 'That did not go through. Check your connection and try again.'; } finally { b.disabled = false; rshow(); } });

/* attendance */
const an = $('an'), am = $('am'), ab = $('ab'), at = $('at'); an.value = mem.get('cf-name'); am.value = mem.get('cf-last4'); if (mem.get('cf-branch')) ab.value = mem.get('cf-branch');
at.value = +new Date().toLocaleString('en-GB', {timeZone: TZ, hour: '2-digit', hour12: false}) < 14 ? 'Morning' : 'Evening';
am.addEventListener('input', () => { am.value = am.value.replace(/\D/g, '').slice(0, 4); });
const abad = () => !an.value.trim() ? 'Please add your name.' : am.value.length !== 4 ? 'Please add the last 4 digits of your mobile, so we can tell apart members with the same name.' : '';
const keep = () => { mem.set('cf-name', an.value.trim()); mem.set('cf-last4', am.value); mem.set('cf-branch', ab.value); };
$('af').addEventListener('submit', async (e) => { e.preventDefault(); if (!store || !need($('aerr'))) return; const m = $('aerr').textContent = abad(); if (m) return; const b = $('ago'); b.disabled = true; b.textContent = 'Punching in…'; dispatchEvent(new Event('cf:punch'));
  try { const p = {name: an.value.trim(), last4: am.value, branch: ab.value, batch: at.value}; if (store.live) { b.textContent = 'Checking your location…'; Object.assign(p, await where(p.branch)); b.textContent = 'Punching in…'; } const d = await store.punch(p); keep(); $('atime').textContent = d.time; $('amsg').textContent = d.already ? `${p.name}, you had already punched in for the ${p.batch.toLowerCase()} batch at ${p.branch}.` : `${p.name}, you’re in for the ${p.batch.toLowerCase()} batch at ${p.branch}. Have a great workout!`; $('af').hidden = true; $('adone').hidden = false; $('adone').focus({preventScroll: true}); }
  catch (x) { if (PT[x.message]) $('aerr').textContent = PT[x.message](ab.value); else if (!lost(x)) $('aerr').textContent = 'That did not go through. Check your connection and try again.'; } b.disabled = false; who(); });
$('aagain').onclick = () => { if (!me) an.value = am.value = ''; $('adone').hidden = true; $('af').hidden = false; an.focus(); };
$('awa').addEventListener('click', (e) => { const m = $('aerr').textContent = abad(); if (m) { e.preventDefault(); return; } keep(); dispatchEvent(new Event('cf:punch')); $('awa').href = wa(`Attendance: ${an.value.trim()} (${am.value})\n${ab.value}, ${at.value} batch\n${nice(Date.now())}, ${clock()}`); });

/* diet form: the same questions as the studio's Google Form, sent to the diet number on WhatsApp */
const DIET = '919637159812', picked = (n) => [...document.querySelectorAll(`#df [name=${n}]:checked`)].map((x) => x.value).join(', ');
$('df').addEventListener('submit', (e) => { e.preventDefault(); $('dgo').click(); });
$('df').addEventListener('change', (e) => { if (e.target.name !== 'med' || !e.target.checked) return; document.querySelectorAll('#df [name=med]').forEach((x) => { if ((e.target.value === 'None') !== (x.value === 'None')) x.checked = false; }); });
$('dgo').addEventListener('click', (e) => { const v = (id) => $(id).value.trim(); $('derr').textContent = v('dn') ? '' : 'Please add your name.'; if (!v('dn')) { e.preventDefault(); $('dn').focus(); return; }
  const L = [['Name', v('dn')], ['Age', v('da')], ['Height (cm)', v('dh')], ['Weight (kg)', v('dw')], ['Diet Preference', picked('food')], ['Medical Conditions', picked('med')], ['Allergies', v('dl')], ['Target Weight (kg)', v('dt')], ['Your Membership', picked('plan')], ['Fitness Goal', picked('aim')]];
  $('dgo').href = `https://wa.me/${DIET}?text=${encodeURIComponent('Hi Country Fit! I would like a diet plan.\n\n' + L.map(([k, x]) => `${k}: ${x || '-'}`).join('\n'))}`; });

/* trial booking */
$('tf').addEventListener('submit', (e) => { e.preventDefault(); $('fsend').click(); });
$('fsend').addEventListener('click', (e) => { const n = $('fn').value.trim(); $('ferr').textContent = n ? '' : 'Please add your name so we know who to expect.'; if (!n) { e.preventDefault(); $('fn').focus(); return; } $('fsend').href = wa(`Hi Country Fit! I'd like to book a trial class.\nName: ${n}\nBranch: ${$('fb').value}\nClass: ${$('fc').value}\nPreferred time: ${$('ft').value}`); });
$('yr').textContent = new Date().getFullYear();

/* ---------- start: keep this last, it uses everything above ---------- */
if (API) store = apiStore(); mode(); if (store) recheck(); if (/[?&]to=punch/.test(location.search)) { if (me) location.replace('/punch'); else login(() => { location.href = '/punch'; }); } setInterval(shut, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) shut(); });
if (!API && window.claude?.use) Promise.all([window.claude.use('db'), window.claude.use('assets').catch(() => null)]).then(([db, assets]) => { if (db) { store = dbStore(db, assets); mode(); recheck(); } }).catch(() => {});
}
