import { $, shell, esc, ext, toast } from './shell.js'
import { TOPICS, WA } from './data.js'
import { createHouse } from './house.js'
import { openMic, toLevel, applause } from './voice.js'
import { STEP, analyse, advice, markFillers } from './speech.js'
import { chart } from './chart.js'
import { left } from './when.js'
import { SAMPLE, sampleMic } from './sample.js'

shell('arena')
let house = null
try { house = createHouse($('#house')); house.setView('setup', true); house.arrive = 1 } catch { document.body.classList.add('no3d') }
if (import.meta.env.DEV) window.house = house
const f = $('#form'), Rec = window.SpeechRecognition || window.webkitSpeechRecognition
const HINT = {
  impromptu: 'One topic, no preparation. Say the first honest thing that comes to mind and build on it.',
  turncoat: 'Argue for the topic. Halfway through, you switch sides and argue against yourself.',
  pitch: 'Four beats: the problem, who has it, what you built, what you need. The prompt changes as you go.',
}
const BEATS = ['The problem', 'Who has it', 'What you built', 'What you need']
let lastTopic = ''
function shuffle() { const l = TOPICS[f.mode.value].filter((t) => t !== lastTopic); lastTopic = l[Math.floor(Math.random() * l.length)]; $('#topic').value = lastTopic }
function refresh() {
  $('#hint').textContent = HINT[f.mode.value]
  const transcript = Rec && $('#lang').value
  $('#priv').textContent = !Rec ? 'This browser cannot turn speech into text, so you will get timing and pauses without words. Chrome gives the full report.'
    : transcript ? 'Loudness is measured on this device. To count words, your browser may send audio to its own speech service. Choose “no transcript” to avoid that.'
      : 'Everything stays on this device. You will see timing and pauses, but no word count.'
}
f.onchange = (e) => { if (e.target.name === 'mode') shuffle(); refresh() }
$('#shuffle').onclick = shuffle
const q = new URLSearchParams(location.search).get('mode'); if (HINT[q]) f.mode.value = q
shuffle(); refresh()

/* rehearsal log, kept in this browser only */
const KEY = 'interactup-rehearsals'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }
function drawLog() {
  const l = load()
  $('#log').innerHTML = l.length ? `<h2>Your rehearsals</h2><ul>${l.slice(0, 5).map((r) => `<li>${esc(r.topic)}<span>${r.wpm ? `${r.wpm} wpm` : `${Math.round(r.share * 100)}% talking`}</span></li>`).join('')}</ul>` : ''
}
drawLog()

let run = null
const show = (id) => { for (const s of ['setup', 'live', 'result']) $(`#${s}`).hidden = s !== id; house?.setView(id === 'setup' ? 'setup' : 'arena');  scrollTo(0, 0) }

function listen(lang) {
  if (!Rec || !lang) return null
  const r = new Rec(); r.lang = lang; r.continuous = true; r.interimResults = true
  const o = { done: '', live: '', stopped: false, get text() { return `${o.done} ${o.live}`.trim() } }
  r.onresult = (e) => { o.live = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) o.done += ` ${t}`; else o.live += t } }
  r.onerror = (e) => { if (['not-allowed', 'service-not-allowed', 'network', 'language-not-supported'].includes(e.error)) { o.stopped = true; o.failed = true } }
  r.onend = () => { o.done = o.text; o.live = ''; if (!o.stopped) try { r.start() } catch { /* already running */ } }
  o.stop = () => { o.stopped = true; try { r.stop() } catch { /* not running */ } }
  try { r.start() } catch { return null }
  return o
}

async function begin(sample) {
  if (run) return
  const mode = sample ? 'impromptu' : f.mode.value
  const secs = sample ? 30 : +$('#secs').value, topic = sample ? 'The best advice I ignored' : $('#topic').value.trim(), lang = sample ? 'en-IN' : $('#lang').value
  let mic
  run = {}
  try { mic = sample ? sampleMic() : await openMic() } catch { run = null; toast('No microphone access. Allow it in the browser, or watch a sample run.'); return }
  run = { mode, secs, topic, lang, mic, sample, levels: [], quiet: 0, phase: 'count', t0: performance.now(), noise: [], threshold: 0.012, rec: null }
  $('#ltopic').textContent = topic; $('#side').textContent = sample ? 'Sample run' : 'Take a breath'; $('#whisper').textContent = ''; $('#cap').textContent = ''
  if (house) { house.attn = 1; house.cheer = 0 }
  show('live'); $('#stop').focus()
  run.timer = setInterval(tick, STEP * 1000)
}
function prompt(t) {
  if (run.mode === 'turncoat') return t < run.secs / 2 ? 'Argue FOR' : 'Now argue AGAINST'
  if (run.mode === 'pitch') return BEATS[Math.min(3, Math.floor((t / run.secs) * 4))]
  return run.sample ? 'Sample run' : 'You’re on'
}
function tick() {
  const r = run, now = (performance.now() - r.t0) / 1000
  if (r.phase === 'count') {
    if (!r.sample) r.noise.push(r.mic.rms())
    $('#clock').textContent = `Starting in ${Math.max(1, Math.ceil(3 - now))}`
    if (now >= 3) {
      if (r.noise.length) { const s = [...r.noise].sort((a, b) => a - b); r.threshold = Math.min(0.03, Math.max(0.01, s[Math.floor(s.length / 2)] * 2.5)) }
      r.phase = 'talk'; r.t0 = performance.now(); r.rec = r.sample ? null : listen(r.lang)
    }
    return
  }
  // catch up if the browser slowed our timer, so time and samples stay in step
  while (r.levels.length < Math.min(now, r.secs) / STEP) {
    const v = r.mic.rms(); r.levels.push(v)
    if (v > r.threshold) r.quiet = 0; else r.quiet += STEP
    if (house) { house.level = toLevel(v) * 0.9; house.attn = Math.max(0, Math.min(1, 1.25 - r.quiet / 3.2)) }
  }
  const sec = Math.max(1, Math.ceil(r.secs - now)), lt = left(sec); if ($('#clock').textContent !== lt) { $('#clock').textContent = lt; $('#clock').classList.toggle('last', sec <= 10) }
  const p = prompt(now); if ($('#side').textContent !== p) $('#side').textContent = p
  const w = r.quiet > 2.4 ? 'Breathe. They’re waiting for you.' : ''; if ($('#whisper').textContent !== w) $('#whisper').textContent = w
  const text = r.sample ? SAMPLE.split(' ').slice(0, Math.floor(Math.max(0, now - 0.9) * 2.5)).join(' ') : r.rec?.text || ''
  r.text = text; $('#cap').textContent = text.split(' ').slice(-22).join(' ')
  if (now >= r.secs) finish()
}
function finish() {
  const r = run; if (!r) return
  clearInterval(r.timer); r.mic.close(); r.rec?.stop(); run = null
  if (r.phase === 'count') { if (house) house.level = 0; show('setup'); return }
  const a = analyse({ levels: r.levels, threshold: r.threshold, text: r.text, lang: r.lang })
  if (house) { house.level = 0; house.attn = 1; if (a.spoke) { house.cheer = 0.55 + 0.45 * a.share; setTimeout(() => { house.cheer = 0 }, 6000); try { applause(3 + 2 * a.share, 0.5 + a.share / 2) } catch { /* optional */ } } }
  if (a.spoke && !r.sample) { try { localStorage.setItem(KEY, JSON.stringify([{ topic: r.topic, wpm: a.wpm, share: a.share }, ...load()].slice(0, 8))) } catch { /* private mode */ } }
  report(r, a)
}

function report(r, a) {
  const [th, tb] = advice(a)
  const fl = Object.entries(a.fillers || {}).sort((x, y) => y[1] - x[1]).map(([w, n]) => `“${w}” ${n}`).join(', ')
  const said = a.words ? `<div><p class="quote">“${markFillers(esc(r.text), r.lang)}”</p><p class="fine">${fl ? `Heard: ${esc(fl)}. ` : ''}Browsers often skip “um” and “uh”, so the real count may be higher.</p></div>` : ''
  $('#result').innerHTML = `<div class="card"><h1>${!a.spoke ? 'The room is still waiting' : a.share > 0.6 ? 'You held the room' : 'You got up there'}</h1>
    ${r.sample ? '<p class="fine">This is a sample run with a made-up speaker.</p>' : ''}
    <div class="tip"><h2>${esc(th)}</h2><p>${esc(tb)}</p></div>
    ${a.spoke ? `<div><div class="stats">${a.wpm ? `<div><b>${a.wpm}</b>words a minute</div>` : ''}<div><b>${Math.round(a.share * 100)}%</b>of the time talking</div><div><b>${a.longest ? `${a.longest.toFixed(1)} s` : 'None'}</b>longest pause</div>${a.words ? `<div><b>${a.fillerN}</b>filler words</div>` : ''}</div>${chart({ levels: r.levels, threshold: r.threshold, pauses: a.pauses, total: a.total })}</div>${said}` : ''}
    <div class="acts"><button class="btn" id="again">Go again</button>${a.spoke && !r.sample ? '<button class="btn quiet" id="card">Save my card</button>' : ''}<a class="btn quiet" href="https://forms.gle/SZy3e6jAoV2F4b1NA" ${ext}>Get live coaching</a><a class="btn quiet" href="${WA}" ${ext}>Join a live round</a></div></div>`
  show('result'); $('#result').focus({ preventScroll: true })
  $('#again').onclick = () => { if (house) house.cheer = 0; drawLog(); show('setup') }
  if ($('#card')) $('#card').onclick = () => card(r, a)
}
async function card(r, a) {
  await Promise.all(["300 100px 'Alumni Sans Variable'", "500 34px 'Albert Sans Variable'"].map((f) => document.fonts.load(f)))
  const c = document.createElement('canvas'); c.width = c.height = 1080; const x = c.getContext('2d')
  x.fillStyle = '#f8f8f8'; x.fillRect(0, 0, 1080, 1080); x.fillStyle = '#161616'
  x.font = "500 36px 'Albert Sans Variable'"; x.fillText('I took the stage and spoke about', 80, 130)
  let size = 150, lines
  const wrap = () => { x.font = `300 ${size}px 'Alumni Sans Variable'`; lines = ['']; for (const w of r.topic.split(' ')) { const t = `${lines.at(-1)} ${w}`.trim(); if (x.measureText(t).width > 920 && lines.at(-1)) lines.push(w); else lines[lines.length - 1] = t } }
  do { wrap(); size -= 8 } while ((lines.length * size > 420 || lines.some((l) => x.measureText(l).width > 920)) && size > 40)
  lines.forEach((l, i) => x.fillText(l, 76, 270 + i * (size + 8)))
  const n = 92, k = r.levels.length / n, max = Math.max(...r.levels, 0.02)
  for (let i = 0; i < n; i++) { const v = Math.max(...r.levels.slice(Math.floor(i * k), Math.floor(i * k) + Math.max(1, Math.ceil(k)))), on = v > r.threshold, h = on ? Math.max(8, Math.sqrt(v / max) * 130) : 5; x.fillStyle = on ? '#ffb800' : '#a3a3a3'; x.fillRect(80 + i * 10, 800 - h, 6, h) }
  x.fillStyle = '#161616'
  const cells = [...(a.wpm ? [[a.wpm, 'words a minute']] : []), [`${Math.round(a.share * 100)}%`, 'time talking'], [`${Math.round(a.talk)} s`, 'on the mic']]
  cells.forEach(([b, l], i) => { x.font = "300 104px 'Alumni Sans Variable'"; x.fillText(b, 78 + i * 310, 925); x.font = "400 30px 'Albert Sans Variable'"; x.fillText(l, 80 + i * 310, 968) })
  x.font = "500 30px 'Albert Sans Variable'"; x.fillText('InteractUp practice arena', 80, 1030)
  const l = document.createElement('a'); l.download = 'my-stage-card.png'; l.href = c.toDataURL('image/png'); l.click(); toast('Card saved')
}
f.onsubmit = (e) => { e.preventDefault(); if ($('#topic').value.trim()) begin(false) }
$('#sample').onclick = () => begin(true); $('#stop').onclick = finish
addEventListener('pagehide', () => run?.mic?.close())
