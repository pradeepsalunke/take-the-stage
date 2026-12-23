import test from 'node:test'
import assert from 'node:assert/strict'
import { closing, left } from '../src/when.js'
const now = new Date('2026-12-23T18:00:00+05:30'), at = (s) => closing(s, now)
test('deadlines in words', () => {
  assert.equal(at('2026-12-24T00:00:00+05:30').text, 'Last chance: closes in six hours'); assert.equal(at('2026-12-28T18:00:00+05:30').text, 'Closes in five days')
  assert.equal(at('2027-01-30T02:20:01+05:30').text, 'Open until 30 January'); assert.equal(at('2026-12-01T00:00:00+05:30').open, false); assert.equal(at('2026-12-23T18:30:00+05:30').text, 'Closes within the hour')
})
test('time left', () => { assert.equal(left(90), '1 min 30 s left'); assert.equal(left(60), '60 seconds left'); assert.equal(left(5), 'Last five seconds, wrap up'); assert.equal(left(1), 'Last second') })
