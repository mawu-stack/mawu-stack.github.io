// Content that repeats: edit here to add a project, a lab or a gallery card.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

// Runs fn(time) every frame, only while el is on screen.
function loop(el, fn) {
  let on = false, id = 0;
  const tick = t => { fn(t); id = on ? requestAnimationFrame(tick) : 0; };
  const seen = new IntersectionObserver(e => { on = e[e.length - 1].isIntersecting; if (on && !id) id = requestAnimationFrame(tick); });
  seen.observe(el);
}

// Spiral gallery cards
const cards = [
  ['anirecall', 'AniRecall', '#anirecall'], ['titan', 'Titan Clash 3D', '#titan'], ['cadence', 'Cadence', '#cadence'],
  ['sentry', 'SentrySim attack lab', '#security'], ['hoops', 'Basket Hoops', '#hoops'], ['ddos', 'DDoS research video', '#ddos'],
  ['stride', 'STRIDE threat matrix', '#security'], ['cadence-notes', 'Cadence, the notes', '#cadence'], ['kean', 'K.E.A.N. AI security lab', '#security'], ['old', 'My previous site', '#security'],
];

// Computer parts: name, project, link, label offset from the part in pixels
const parts = {
  board: ['Motherboard', 'Security workbench', '#security', -40, -96],
  ram: ['Memory', 'AniRecall', '#anirecall', 10, -74],
  gpu: ['Graphics card', 'Titan Clash', '#titan', 60, 66],
  sound: ['Sound card', 'Cadence', '#cadence', -30, 80],
  net: ['Network card', 'DDoS research', '#ddos', -60, 84],
  disk: ['Hard drive', 'Matchday Tactics', '#matchday', 70, -50],
  fan: ['Fan', 'Basket Hoops', '#hoops', 0, -92],
  psu: ['Power supply', 'The shock', '#about', 40, 84],
};

const labs = [
  ['AuthGuard', 'Type a password and see how long it would hold out against guessing. It compares two ways of measuring strength and shows the assumptions behind each.', '#ff4a26', '#17130b',
    '<circle cx="170" cy="120" r="70" fill="none" stroke="#17130b" stroke-width="34"/><rect x="60" y="130" width="220" height="180" rx="18" fill="#ffd21f"/><path d="M280 148v144a18 18 0 0 1-18 18H78l197-175z" fill="#f0b400"/><circle cx="170" cy="205" r="24"/><path d="M158 210h24l10 62h-44z"/>'],
  ['SentrySim', 'Eight simulated attacks run through five layers of a system. Switch a defense on or off and watch where the attack gets stopped.', '#2a2af0', '#fff',
    [0, 1, 2, 3, 4].map(i => `<path d="M${40 + i * 56} ${70 + i * 14}h34v${240 - i * 28}h-34z" fill="${['#cdbcff', '#cdbcff', '#cdbcff', '#ffd21f', '#fff'][i]}"/>`).join('') + '<path d="M-20 190h210" stroke="#ff4a26" stroke-width="16"/><path d="m186 160 38 30-38 30z" fill="#ff4a26"/>'],
  ['K.E.A.N. assistant', 'A voice assistant that explains the labs and drives the site by voice. It has built-in answers, and you can plug in your own Gemini or Claude key.', '#cdbcff', '#17130b',
    '<path d="M50 60h240a24 24 0 0 1 24 24v140a24 24 0 0 1-24 24H150l-60 62v-62H50a24 24 0 0 1-24-24V84a24 24 0 0 1 24-24z" fill="#17130b"/>' + [40, 90, 130, 70, 110, 50].map((h, i) => `<rect x="${66 + i * 36}" y="${154 - h / 2}" width="18" height="${h}" rx="9" fill="${i % 2 ? '#ff4a26' : '#ffd21f'}"/>`).join('')],
  ['STRIDE matrix', 'Six kinds of threat, from impersonation to denial of service, each matched to the control that answers it.', '#ffd21f', '#17130b',
    ['#17130b', '#2a2af0', '#ff4a26', '#17130b', '#2a2af0', '#ff4a26'].map((c, i) => `<path d="M170 170 170 30 291 100z" fill="${c}" transform="rotate(${i * 60} 170 170) translate(5 -9)"/>`).join('') + '<circle cx="170" cy="170" r="34" fill="#fff"/>'],
];

const resumeProjects = [
  ['AniRecall', 'AI search that identifies an anime from a half-remembered scene, using three agents that search, review and revise. Team of two.', '#anirecall'],
  ['Titan Clash 3D', 'Online 3D fighting game with a server that decides every hit, and a three-agent AI service that tunes the computer opponent. Team of two.', '#titan'],
  ['Cybersecurity workbench and DDoS detection research', 'Interactive security labs, plus a paper comparing ten machine learning classifiers on 98,748 network flows.', '#security'],
  ['Cadence', 'Browser app that turns speech into an instrumental.', '#cadence'],
  ['Matchday Tactics', 'Flask and SQLite planner that recommends a formation and explains why. Team of two.', '#matchday'],
  ['Footy Tracker', 'A football analyst AI agent, refined over five prompt versions and tested with a cross-model audit and peer red-teaming.'],
  ['Employee database dashboard', 'MySQL database and SQL queries, run on XAMPP and phpMyAdmin.'],
  ['Roblox scavenger hunt', 'Game logic, gem mechanics and win conditions in Lua.'],
];

$('#cvp').innerHTML = resumeProjects.map(([n, d, h]) => `<div><dt>${h ? `<a href="${h}">${n}</a>` : n}</dt><dd>${d}</dd></div>`).join('');
$('#parts').innerHTML = Object.entries(parts).map(([k, p]) => `<a class="part" data-k="${k}" href="${p[2]}">${p[0]} <b>${p[1]}</b></a>`).join('');
$('#wires').innerHTML = Object.keys(parts).map(k => `<line data-k="${k}"/>`).join('');
$('#rotor').innerHTML = cards.map(([f, n, h]) => `<a href="${h}" draggable="false"><img src="img/${f}.jpg" alt="${n}" draggable="false"></a>`).join('');
$('#acc').innerHTML = labs.map(([n, d, c, f, art], i) => `<div class="${i ? '' : 'on'}" style="--c:${c};--f:${f}"><svg viewBox="0 0 340 340" aria-hidden="true">${art}</svg><button id="lab${i}" aria-expanded="${!i}"><span>${n}</span></button><p>${d}</p></div>`).join('');
