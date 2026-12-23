import test from 'node:test'
import assert from 'node:assert/strict'
import { analyse, advice, findFillers, markFillers, STEP } from '../src/speech.js'
const s = (sec, v) => Array(Math.round(sec / STEP)).fill(v)
test('silence is reported as not heard', () => { const r = analyse({ levels: s(10, 0.001), threshold: 0.01 }); assert.equal(r.spoke, false); assert.match(advice(r)[0], /could not hear/) })
test('pauses and talking time', () => {
  const r = analyse({ levels: [...s(1, 0), ...s(5, 0.1), ...s(3, 0), ...s(5, 0.1), ...s(6, 0)], threshold: 0.01 })
  assert.equal(r.pauses.length, 1); assert.ok(Math.abs(r.longest - 2.75) < 0.11); assert.ok(r.share > 0.48 && r.share < 0.56); assert.ok(Math.abs(r.start - 1) < 0.06)
})
test('pace uses the speaking span', () => { const r = analyse({ levels: s(30, 0.1), threshold: 0.01, text: Array(70).fill('word').join(' '), lang: 'en-IN' }); assert.equal(r.wpm, 140) })
test('fillers match whole words only', () => { assert.deepEqual(findFillers('Um, you know the drum is likely, like, um'), { um: 2, 'you know': 1, like: 1 }); assert.equal(markFillers('um drum', 'en'), '<mark>um</mark> drum') })
test('Hindi fillers', () => assert.deepEqual(findFillers('मतलब मैं घर गया', 'hi-IN'), { मतलब: 1 }))
test('advice flags speed', () => assert.equal(advice({ spoke: true, start: 1, longest: 1, share: 0.9, wpm: 200, words: 100, fillerN: 0, pauses: [1, 2], total: 30 })[0], 'Slow down'))
