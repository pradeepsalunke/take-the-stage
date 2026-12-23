import '@fontsource-variable/alumni-sans'
import '@fontsource-variable/albert-sans'
import './style.css'
import { WA, TEAM_WA, LINKEDIN, INSTAGRAM } from './data.js'

export const $ = (s, r = document) => r.querySelector(s)
export const $$ = (s, r = document) => [...r.querySelectorAll(s)]
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
export const ext = 'target="_blank" rel="noopener"'

export function shell(page) {
  const nav = [['./index.html#circles', 'Circles'], ['./arena.html', 'Practice', 'arena'], ['./chapter.html', 'Colleges', 'chapter'], ['./brief.html', 'Companies', 'brief']]
  $('#top').innerHTML = `<div class="wrap bar"><a class="mark" href="./index.html"><svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="6" fill="#161616"/><circle cx="16" cy="11" r="5" fill="#ffb800"/><path d="M15 18h2v7h-2zM10 25h12v2H10z" fill="#f8f8f8"/></svg>InteractUp</a>
    <button class="btn quiet menu" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav id="nav" aria-label="Main">${nav.map(([h, l, k]) => `<a href="${h}"${k === page ? ' aria-current="page"' : ''}>${l}</a>`).join('')}<a class="btn" href="${WA}" ${ext}>Join free</a></nav></div>`
  const m = $('.menu'), set = (o) => { m.setAttribute('aria-expanded', o); $('#top').classList.toggle('open', o) }
  m.onclick = () => set(m.getAttribute('aria-expanded') !== 'true')
  $('#nav').onclick = () => set(false)
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#top').classList.contains('open')) { set(false); m.focus() } })
  const f = $('#foot'), a = (h, l, x = '') => `<a href="${h}" ${x}>${l}</a>`
  if (f) f.innerHTML = `<div class="wrap cols"><div><h2>Your turn to speak</h2><a class="btn" href="${WA}" ${ext}>Join free on WhatsApp</a></div>
    <div class="links">${a('./arena.html', 'Practice arena')}${a(LINKEDIN, 'LinkedIn', ext)}${a(TEAM_WA, 'Message the team', ext)}${a('./chapter.html', 'College chapters')}${a(INSTAGRAM, 'Instagram', ext)}${a('https://interactup.in/', 'Current website', ext)}${a('./brief.html', 'Company briefs')}</div>
    <p class="fine">A concept redesign made for the InteractUp Nexus National Hackathon. This is not the official InteractUp website. Community facts and links come from interactup.in.</p></div>`
}

export function toast(msg) {
  let t = $('.toast')
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t) }
  t.textContent = msg; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 3200)
}
export async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('Copied') } catch { toast('Copy was blocked by the browser. Select the text instead.') }
}
