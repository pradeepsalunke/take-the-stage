// Turns a run of loudness samples plus a transcript into feedback. Pure functions, covered by test/speech.test.js.
export const STEP = 0.05 // seconds per loudness sample
const FILLERS = {
  en: ['you know', 'i mean', 'sort of', 'kind of', 'um', 'umm', 'uh', 'uhh', 'er', 'hmm', 'basically', 'actually', 'literally', 'matlab', 'like'],
  hi: ['मतलब', 'वो क्या है', 'यानी', 'उम', 'हम्म', 'बेसिकली', 'एक्चुअली'],
}
const W = '[\\p{L}\\p{M}\\p{N}]'
const fillerRe = (lang) => new RegExp(`(?<!${W})(${FILLERS[lang.startsWith('hi') ? 'hi' : 'en'].join('|')})(?!${W})`, 'giu')

export function findFillers(text, lang = 'en-IN') {
  const c = {}
  for (const m of text.matchAll(fillerRe(lang))) { const k = m[1].toLowerCase(); c[k] = (c[k] || 0) + 1 }
  return c
}
export const markFillers = (safe, lang) => safe.replace(fillerRe(lang), '<mark>$1</mark>')
export const countWords = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0)

export function analyse({ levels, threshold, text = '', lang = '' }) {
  // hold speech "on" for 0.25 s so gaps between syllables are not counted as pauses
  const hold = Math.round(0.25 / STEP); let left = 0
  const on = levels.map((l) => { if (l > threshold) left = hold; else if (left) left--; return left > 0 })
  const first = on.indexOf(true), last = on.lastIndexOf(true)
  const total = levels.length * STEP
  if (first < 0 || on.filter(Boolean).length * STEP < 1) return { spoke: false, total }
  const pauses = []; let run = 0
  for (let i = first; i <= last; i++) { if (!on[i]) run++; else { if (run * STEP >= 0.7) pauses.push({ at: (i - run) * STEP, len: run * STEP }); run = 0 } }
  const talk = on.filter(Boolean).length * STEP, span = (last - first + 1) * STEP
  const words = countWords(text), fillers = lang ? findFillers(text, lang) : {}
  const fillerN = Object.values(fillers).reduce((a, b) => a + b, 0)
  const voiced = levels.filter((_, i) => on[i]), mean = voiced.reduce((a, b) => a + b, 0) / voiced.length
  const variety = Math.sqrt(voiced.reduce((a, b) => a + (b - mean) ** 2, 0) / voiced.length) / mean
  return { spoke: true, total, talk, share: Math.min(1, talk / total), start: first * STEP, pauses, longest: Math.max(0, ...pauses.map((p) => p.len)), words, wpm: words >= 8 ? Math.round(words / (span / 60)) : null, fillers, fillerN, variety }
}

// One thing to change next time. The first rule that applies wins.
export function advice(r) {
  if (!r.spoke) return ['We could not hear you', 'Check that the right microphone is selected, move a little closer and try again.']
  if (r.start > 4) return ['Start sooner', `You waited ${r.start.toFixed(0)} seconds before the first word. Have one opening line ready before you walk on.`]
  if (r.longest > 4) return ['Bridge the long gap', `Your longest silence was ${r.longest.toFixed(1)} seconds. When you get stuck, repeat your last point in fewer words while you think.`]
  if (r.share < 0.5) return ['Use more of your time', `You spoke for ${Math.round(r.share * 100)}% of the time. Add one example from your own life.`]
  if (r.wpm > 175) return ['Slow down', `${r.wpm} words a minute is hard to follow. Stop for one full second after each main point.`]
  if (r.words > 20 && r.fillerN / r.words > 0.05) { const [w] = Object.entries(r.fillers).sort((a, b) => b[1] - a[1])[0]; return [`Swap “${w}” for a pause`, `You used ${r.fillerN} filler words. Close your mouth when you feel one coming. Silence sounds more confident.`] }
  if (r.wpm && r.wpm < 95) return ['Pick up the pace', `${r.wpm} words a minute is gentle. Try shorter sentences and a stronger opening.`]
  if (r.pauses.length < 2 && r.total > 25) return ['Let it land', 'You barely paused. Pick your best line and stay silent for two seconds after it.']
  return ['Now do it for real', 'Pace, pauses and flow all held up. Take the same topic to a live weekend round.']
}
