const plan = require('../planner')
const { scenarios } = require('./scenarios.json')
const assert = require('node:assert/strict')
const minute = value => Date.parse(value) / 60000
assert.ok(scenarios.length >= 20)
function evaluate(data, baseline) {
  const { sessions, missing } = plan(data, baseline)
  let conflicts = 0
  for (const [i, s] of sessions.entries()) {
    assert.ok(s.start >= minute(data.now) && s.end > s.start && s.end <= minute(s.task.due))
    for (const other of sessions.slice(0, i))
      if (s.start < other.end && other.start < s.end) conflicts++
    for (let m = s.start; m < s.end; m++)
      assert.ok(data.availability.some(([a,b]) => minute(a) <= m && minute(b) > m))
  }
  for (const task of data.tasks) {
    const scheduled = sessions.filter(s => s.task.id === task.id).reduce((n,s) => n+s.end-s.start, 0)
    assert.equal(scheduled + (missing.find(m => m.task.id === task.id)?.left ?? 0), task.remaining)
  }
  assert.equal(conflicts, 0)
  return { overdue: missing.length, conflicts }
}
const rows = scenarios.map(data => {
  const smart = evaluate(data, false), edf = evaluate(data, true)
  return { id:data.id, smartOverdue:smart.overdue, smartConflicts:smart.conflicts,
    edfOverdue:edf.overdue, edfConflicts:edf.conflicts }
})
console.table(rows)
