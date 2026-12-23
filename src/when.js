// Says how much time is left in plain words, so urgency never depends on color.
const NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
const word = (n) => NUM[n] || String(n)
export function closing(iso, now = new Date()) {
  const ms = new Date(iso) - now
  if (ms <= 0) return { text: 'Registration has closed', open: false, soon: false }
  const h = ms / 36e5, d = Math.ceil(h / 24)
  if (h <= 1) return { text: 'Closes within the hour', open: true, soon: true }
  if (h <= 24) return { text: `Last chance: closes in ${word(Math.ceil(h))} hours`, open: true, soon: true }
  if (d <= 7) return { text: `Closes in ${word(d)} days`, open: true, soon: true }
  const day = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' }).format(new Date(new Date(iso) - 6e4))
  return { text: `Open until ${day}`, open: true, soon: false }
}
export const left = (s) => (s > 60 ? `${Math.floor(s / 60)} min ${s % 60} s left` : s > 10 ? `${s} seconds left` : s > 1 ? `Last ${word(s)} seconds, wrap up` : 'Last second')
