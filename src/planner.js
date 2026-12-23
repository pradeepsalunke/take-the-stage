import { $, shell, esc, copy } from './shell.js'
import { TEAM_WA, TRACKS } from './data.js'
import { chapterPlan, GOAL_LIST, jobSize } from './plans.js'

const chapter = location.pathname.includes('chapter')
shell(chapter ? 'chapter' : 'brief')
const f = $('#form'), out = $('#out')
const field = (l, c) => `<label class="field"><span>${l}</span>${c}</label>`
const checks = (l, name, items, on) => `<fieldset><legend>${l}</legend><div class="checks">${items.map(([v, t]) => `<label><input type="checkbox" name="${name}" value="${v}"${on.includes(v) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`
const num = (name, v, min, max) => `<input type="number" inputmode="numeric" name="${name}" value="${v}" min="${min}" max="${max}">`
const val = (n, lo, hi, d) => { const v = Math.round(+f[n].value); return Number.isFinite(v) && f[n].value !== '' ? Math.min(hi, Math.max(lo, v)) : d }
const all = (n) => new FormData(f).getAll(n)
const table = (rows) => `<table>${rows.map(([a, b]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</table>`
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
let message = ''

if (chapter) {
  f.innerHTML = field('College name', '<input name="name" maxlength="90" placeholder="Your college" autocomplete="organization">') + `<div class="two">${field('City', '<input name="city" maxlength="50" autocomplete="address-level2">')}${field('Students on campus', num('n', 2000, 50, 200000))}</div>`
    + checks('What should the chapter do first?', 'goal', GOAL_LIST, ['speak', 'career'])
    + checks('Streams on campus', 'stream', ['Engineering', 'Medical', 'Law', 'Management', 'Commerce', 'Arts', 'Sciences'].map((s) => [s, s]), ['Engineering', 'Management'])
    + field('Start in', `<select name="month">${MONTHS.map((m) => `<option>${m}</option>`).join('')}</select>`)
    + field('Anything else? (optional)', '<textarea name="more" rows="3" maxlength="400"></textarea>')
  f.month.selectedIndex = (new Date().getMonth() + 1) % 12
} else {
  f.innerHTML = field('Company', '<input name="name" maxlength="90" placeholder="Your company" autocomplete="organization">')
    + field('What do you need?', `<select name="track">${Object.entries(TRACKS).map(([k, [t]]) => `<option value="${k}">${t}</option>`).join('')}</select>`)
    + checks('Where?', 'city', ['Delhi NCR', 'Mumbai', 'Bengaluru', 'Pune', 'Kolkata', 'Tier 2 and 3 cities'].map((c) => [c, c]), ['Delhi NCR', 'Mumbai'])
    + `<div class="two">${field('Locations in total', num('sites', 40, 1, 5000))}${field('Visits to each', num('visits', 2, 1, 50))}</div><div class="two">${field('Weeks to finish', num('weeks', 4, 1, 52))}${field('Visits per student, per week', num('per', 3, 1, 20))}</div>`
    + field('What should we find out?', '<textarea name="more" rows="4" maxlength="500" placeholder="For example: is the new display up, and do staff mention the offer?"></textarea>')
}

function draw() {
  const name = f.name.value?.trim?.() || f.elements.name.value.trim() || (chapter ? 'your college' : 'your company'), more = f.more.value.trim()
  if (chapter) {
    const goals = all('goal'), weeks = chapterPlan(goals), n = val('n', 50, 200000, 2000), city = f.city.value.trim(), streams = all('stream').join(', ')
    const names = GOAL_LIST.filter(([k]) => goals.includes(k)).map(([, t]) => t).join(', ') || 'Stage confidence'
    const facts = [['Focus', names], ['Campus', `${n.toLocaleString('en-IN')} students${city ? `, ${city}` : ''}`], ['Streams', streams || 'All'], ['Starts', f.month.value], ...(more ? [['Notes', more]] : [])]
    out.innerHTML = `<h2>InteractUp at ${esc(name)}</h2>${table(facts)}<h3>First twelve weeks</h3>${table(weeks)}`
    message = `Hello InteractUp team, we would like to open a chapter.\n\nCollege: ${name}\n${facts.map((x) => x.join(': ')).join('\n')}\n\nProposed first term:\n${weeks.map((x) => x.join(': ')).join('\n')}`
  } else {
    const s = { sites: val('sites', 1, 5000, 1), visits: val('visits', 1, 50, 1), weeks: val('weeks', 1, 52, 1), perWeek: val('per', 1, 20, 1) }, j = jobSize(s), [t, d] = TRACKS[f.track.value]
    const facts = [['Work', `${t}: ${d}`], ['Cities', all('city').join(', ') || 'To be decided'], ['Scope', `${s.sites} locations, ${s.visits} ${s.visits === 1 ? 'visit' : 'visits'} each, ${s.weeks} ${s.weeks === 1 ? 'week' : 'weeks'}`], ...(more ? [['Find out', more]] : [])]
    const fmt = (v) => v.toLocaleString('en-IN')
    out.innerHTML = `<h2>${esc(t)} for ${esc(name)}</h2><div class="stats"><div><b>${fmt(j.total)}</b>visits in total</div><div><b>${fmt(j.weekly)}</b>visits a week</div><div><b>${fmt(j.people)}</b>${j.people === 1 ? 'student' : 'students'} needed</div></div>${table(facts)}<p>The team size assumes ${s.perWeek} ${s.perWeek === 1 ? 'visit' : 'visits'} per student each week. InteractUp will confirm people, cost and dates.</p>`
    message = `Hello InteractUp team, we have a project for you.\n\nCompany: ${name}\n${facts.map((x) => x.join(': ')).join('\n')}\nEstimate: ${j.total} visits, about ${j.weekly} a week, ${j.people} students`
  }
  out.insertAdjacentHTML('beforeend', `<div class="acts"><a class="btn" target="_blank" rel="noopener" href="${TEAM_WA}?text=${encodeURIComponent(message)}">Send on WhatsApp</a><button class="btn ghost" type="button" data-do="copy">Copy text</button><button class="btn ghost" type="button" data-do="print">Print or save PDF</button></div>`)
}
f.oninput = draw; f.onsubmit = (e) => e.preventDefault()
out.onclick = (e) => { if (e.target.dataset.do === 'copy') copy(message); if (e.target.dataset.do === 'print') print() }
draw()
