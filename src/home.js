import { $, $$, shell, ext, esc } from './shell.js'
import { ROLES, SHOWS, CIRCLES, TALKS, FAQ, WA } from './data.js'
import { createHouse, SEATS } from './house.js'
import { openMic, toLevel, applause } from './voice.js'
import { closing } from './when.js'
import { analyse, STEP } from './speech.js'
import { chart } from './chart.js'
import { SAMPLE, sampleLevels } from './sample.js'

shell('home')
let house = null
try { house = createHouse($('#house')) } catch (e) { console.warn('3D unavailable', e); document.body.classList.add('no3d') }
if (import.meta.env.DEV) window.house = house

const link = ([label, url], cls = '') => `<a class="btn ${cls}" href="${url}" ${url.startsWith('http') ? ext : ''}>${label}</a>`
const doing = (d, label, cls = '') => `<button class="btn ${cls}" data-do="${d}">${label}</button>`

/* the stage */
let mic = null, mode = 'idle', heard = 0, shown = -1, clock = 0, role = null, swap = 0
function act(title, sub, buttons, note = '') {
  const el = $('#act'); el.classList.add('out'); clearTimeout(swap)
  swap = setTimeout(() => { el.innerHTML = `<h1>${title}</h1><p>${sub}</p><div class="acts">${buttons}</div>${note ? `<p class="fine">${note}</p>` : ''}`; el.classList.remove('out') }, 220)
}
function full() {
  mode = 'full'; mic?.close(); mic = null
  if (house) { house.arrive = 1; house.level = 0; house.cheer = 1; house.setView('bow') }
  try { applause(4.5) } catch { /* sound is optional */ }
  setTimeout(() => { if (house) { house.cheer = 0; if (!role) house.setView('intro') } }, 6500)
  act('They came<br>to hear you.', 'That is the whole community, one figure each. Take a seat beside them, or take the mic.', link(['Join free', WA]) + link(['Practise first', './arena.html'], 'quiet'))
}
const fill = () => { mode = 'fill'; if (!house) full() }
async function hello(b) {
  b.disabled = true; b.textContent = 'Waiting for your mic'
  try {
    mic = await openMic(); mode = 'mic'; heard = 0
    act('Go on.<br>Say hello.', 'Keep talking. Every second you speak, a few more rows fill up.', doing('fill', 'Fill the rest for me', 'quiet'), 'Your voice only moves the model. Nothing is recorded.')
  } catch { act('No mic?<br>That’s fine.', 'The browser did not give us a microphone. You can still fill the room.', doing('fill', 'Fill the room')) }
}
$('#act').onclick = (e) => { const d = e.target.dataset.do; if (d === 'hello') hello(e.target); if (d === 'fill') fill() }

if (house) house.onFrame = (dt) => {
  clock += dt
  if (mode === 'mic' && mic) {
    const l = toLevel(mic.rms()); house.level = l
    if (l > 0.06) heard += dt
    house.arrive = heard ? Math.min(1, 0.08 + heard / 8) : 0; if (heard >= 8) full()
  } else if (mode === 'fill') {
    house.arrive = Math.min(1, house.arrive + dt / 4.5); house.level = 0.3 + 0.3 * Math.sin(clock * 7) * Math.sin(clock * 2.3); if (house.arrive >= 1) full()
  }
  const n = house.inHouse(); if (n !== shown) { shown = n; $('#count').textContent = `${n.toLocaleString('en-IN')} of ${SEATS.toLocaleString('en-IN')} seated` }
}

/* four sides, four journeys */
$('#roles').innerHTML = Object.entries(ROLES).map(([k, r]) => `<button aria-pressed="false" data-role="${k}">${r.label}</button>`).join('')
function path(k) {
  const r = ROLES[k]
  $('#path').innerHTML = `<div class="cols"><div><h2>${r.lead}</h2><div class="acts">${link(r.cta)}</div></div><dl>${r.rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>`
}
function sit(k, push = true) {
  role = k; const r = ROLES[k]; mic?.close(); mic = null; mode = 'role'
  if (house) { house.setView(r.view); house.arrive = 1; house.level = 0; house.cheer = 0 }
  $$('#roles button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.role === k))
  act(r.title, r.sub, link(r.cta) + link(r.alt, 'quiet')); path(k)
  if (push) history.replaceState(null, '', `#${k}`)
  if (k === 'student' || k === 'founder') { $('#libs').who.value = k; match() }
}
$('#roles').onclick = (e) => e.target.dataset.role && sit(e.target.dataset.role)
path('student')

/* competitions: open ones first, nearest deadline first */
const events = SHOWS.map((s) => ({ ...s, c: closing(s.closes) })).sort((a, b) => b.c.open - a.c.open || new Date(a.closes) - new Date(b.closes))
$('#events').innerHTML = events.map((s) => `<a href="${s.url}" ${ext}><h3>${s.title}</h3><p>${s.text}</p><span class="when${s.c.soon ? ' soon' : ''}">${s.c.text}</span></a>`).join('')

/* circles: score each one against the sentence */
const ask = (c) => (c.url === WA ? 'Ask on WhatsApp' : c.url.includes('forms') ? 'Open the form' : 'See details')
function match() {
  const { who, want, time } = Object.fromEntries(new FormData($('#libs')))
  const top = CIRCLES.map((c, i) => ({ c, i, s: (c.want[0] === want ? 5 : c.want.includes(want) ? 3 : 0) + (c.who.includes(who) ? 2.5 : -4) + (c.time.includes(time) ? 1.5 : 0) })).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, 3).map((x) => x.c)
  $('#match').innerHTML = `<div class="best"><h3>${top[0].name}</h3><p>${top[0].text}</p>${link([ask(top[0]), top[0].url])}</div><div class="next">${top.slice(1).map((c) => `<div><h3><a href="${c.url}" ${ext}>${c.name}</a></h3><p>${c.text}</p></div>`).join('')}</div>`
}
$('#libs').onchange = match; $('#libs').onsubmit = (e) => e.preventDefault(); match()
$('#list').innerHTML = CIRCLES.map((c) => `<li><a href="${c.url}" ${ext}><b>${c.name}</b><span>${c.text}</span></a></li>`).join('')

/* the real report, run on the sample speech */
const levels = sampleLevels(), demo = analyse({ levels, threshold: 0.012, text: SAMPLE, lang: 'en-IN' })
$('#demo').innerHTML = `<div class="stats"><div><b>${demo.wpm}</b>words a minute</div><div><b>${demo.longest.toFixed(1)} s</b>longest pause</div><div><b>${demo.fillerN}</b>filler words</div></div>${chart({ levels, threshold: 0.012, pauses: demo.pauses, total: levels.length * STEP })}<figcaption class="fine">A sample report from a 30-second talk, with the longest pauses marked.</figcaption>`

$('#talks').innerHTML = TALKS.map(([a, b]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('')
$('#faq').innerHTML = FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')
const h = location.hash.slice(1); if (ROLES[h]) sit(h, false)
