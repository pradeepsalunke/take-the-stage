import test from 'node:test'
import assert from 'node:assert/strict'
import { chapterPlan, jobSize, GOAL_LIST } from '../src/plans.js'
const k = GOAL_LIST.map((g) => g[0])
test('every goal mix gives exactly twelve filled weeks', () => { for (let m = 0; m < 16; m++) { const w = chapterPlan(k.filter((_, i) => m & (1 << i))); assert.equal(w.length, 12); w.forEach(([a, b], i) => { assert.equal(a, `Week ${i + 1}`); assert.ok(b) }) } })
test('job size', () => assert.deepEqual(jobSize({ sites: 40, visits: 2, weeks: 4, perWeek: 3 }), { total: 80, weekly: 20, people: 7 }))
