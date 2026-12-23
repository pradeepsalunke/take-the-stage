// Pure planning logic for the chapter planner and brief builder. Covered by test/plans.test.js.
const GOALS = {
  speak: ['Stage confidence', ['Open mic: 60 seconds each, no topics refused', 'Just-a-minute rounds in small circles', 'Turncoat debate practice', 'Mock press conference', 'Storytelling night with the Theatre Group'], 'Campus speaking battle, judged by peers'],
  career: ['Careers and projects', ['CV and LinkedIn review clinic', 'Mock interviews in pairs', 'InspireTalk with an industry leader', 'Live project briefing and team selection', 'Live project fieldwork check-in'], 'Project showcase for recruiters and faculty'],
  build: ['Start-ups and ideas', ['Problem hunt: ten problems on this campus', 'Blueprint Syndicate team matching', 'Mock-up testing with real users', 'Pitch practice with timed questions', 'Session on funding and first customers'], 'Campus pitch night'],
  world: ['International exposure', ['Speaking across accents workshop', 'Watch and discuss an InteractUp International meet', 'Position paper writing', 'Mock youth conference', 'Delegate selection round'], 'Join a monthly international meet as a campus'],
}
export const GOAL_LIST = Object.entries(GOALS).map(([k, v]) => [k, v[0]])
export function chapterPlan(goals) {
  const g = goals.length ? goals : ['speak'], weeks = [['Week 1', 'Name a faculty contact and four student leads'], ['Week 2', 'Launch day: open mic and sign-ups']]
  const pool = []; for (let i = 0; i < 5; i++) for (const k of g) pool.push(GOALS[k][1][i])
  const finals = g.slice(0, 2).map((k) => GOALS[k][2]), room = 9 - finals.length
  const mid = pool.slice(0, room)
  for (let i = 0; mid.length < room; i++) mid.push(i % 2 ? 'Impromptu round for new members' : 'Open practice hour in the arena')
  let n = 3
  for (const m of mid) weeks.push([`Week ${n++}`, m])
  for (const m of finals) weeks.push([`Week ${n++}`, m])
  weeks.push(['Week 12', 'Review the term, share results and hand over to new leads'])
  return weeks
}
export function jobSize({ sites, visits, weeks, perWeek }) {
  const total = sites * visits, weekly = Math.ceil(total / weeks)
  return { total, weekly, people: Math.max(1, Math.ceil(total / (weeks * perWeek))) }
}
