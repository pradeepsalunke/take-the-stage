// Loudness over time. Ink bars are speech, short grey ones are silence.
export function chart({ levels, threshold, pauses, total }) {
  const n = 96, w = 720, h = 96, k = levels.length / n, max = Math.max(...levels, 0.02)
  const bars = Array.from({ length: n }, (_, i) => {
    const from = Math.floor(i * k), v = Math.max(...levels.slice(from, Math.max(from + 1, Math.floor((i + 1) * k)))), on = v > threshold, bh = on ? Math.max(6, Math.sqrt(v / max) * h) : 3
    return `<rect x="${((i * w) / n).toFixed(1)}" y="${(h - bh).toFixed(1)}" width="4" height="${bh.toFixed(1)}" rx="1" fill="${on ? '#161616' : '#a3a3a3'}"/>`
  }).join('')
  const notes = pauses.filter((p) => p.len >= 1.2).sort((a, b) => b.len - a.len).slice(0, 3).map((p) => { const x = Math.min(w - 40, Math.max(40, ((p.at + p.len / 2) / total) * w)); return `<g><rect x="${x - 28}" y="${h - 36}" width="56" height="24" rx="4" fill="#ffb800"/><text x="${x}" y="${h - 18}" font-size="17" font-weight="600" text-anchor="middle" fill="#161616">${p.len.toFixed(1)} s</text></g>` }).join('')
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Loudness over time with ${pauses.length} pauses">${bars}${notes}</svg>`
}
