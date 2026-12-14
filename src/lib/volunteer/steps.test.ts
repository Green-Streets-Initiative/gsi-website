// Run with: node --test src/lib/volunteer/steps.test.ts
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { matchSteps, rolesFor, cleanAnswers, type VolunteerAnswers } from './steps.ts'

const base: VolunteerAnswers = { liveTown: 'Medford', workTown: '', school: '', time: 'once', enjoy: [], languages: [] }
const ids = (a: Partial<VolunteerAnswers>) => matchSteps({ ...base, ...a }).map((s) => s.id)

describe('matchSteps', () => {
  it('puts their own step first, then the moments step', () => {
    assert.deepEqual(ids({ enjoy: ['together'] }), ['together', 'moments'])
  })
  it('gives one step when all they have is a few minutes', () => {
    assert.deepEqual(ids({ time: 'minutes' }), ['moments'])
  })
  it('keeps the school promise even with a few minutes', () => {
    assert.deepEqual(ids({ time: 'minutes', school: 'Roberts' }), ['safe-route', 'moments'])
  })
  it('keeps the work-town promise', () => {
    assert.deepEqual(ids({ enjoy: ['together'], workTown: 'Cambridge' }), ['together', 'team-challenge', 'moments'])
    assert.deepEqual(ids({ enjoy: ['organizing'], workTown: 'Cambridge' }), ['team-challenge', 'moments'])
  })
  it('puts the safe route first for parents', () => {
    assert.equal(ids({ school: 'Roberts Elementary', enjoy: ['together'] })[0], 'safe-route')
  })
  it('picks by what they enjoy', () => {
    assert.equal(ids({ enjoy: ['together'] })[0], 'together')
    assert.equal(ids({ enjoy: ['organizing'], workTown: 'Cambridge' })[0], 'team-challenge')
    assert.equal(ids({ enjoy: ['organizing'] })[0], 'walk-audit')
    assert.equal(ids({ enjoy: ['talking'] })[0], 'stories')
    assert.equal(ids({ enjoy: ['behind'] })[0], 'walk-audit')
  })
  it('never offers more than three steps', () => {
    assert.ok(ids({ enjoy: ['talking', 'organizing', 'together', 'behind'], school: 'X', workTown: 'Y', time: 'monthly' }).length <= 3)
  })
})

describe('rolesFor', () => {
  it('always carries the sign-up role and only follow-up roles', () => {
    assert.deepEqual(rolesFor(matchSteps({ ...base, enjoy: ['talking'] })), ['Volunteer sign-up', 'Story Collector'])
    assert.deepEqual(rolesFor(matchSteps({ ...base, time: 'minutes' })), ['Volunteer sign-up'])
  })
})

describe('cleanAnswers', () => {
  it('needs a home town and a time', () => {
    assert.equal(cleanAnswers({ liveTown: '', time: 'once' }), null)
    assert.equal(cleanAnswers({ liveTown: 'Medford', time: 'soon' }), null)
  })
  it('drops unknown choices', () => {
    const a = cleanAnswers({ liveTown: ' Medford ', time: 'once', enjoy: ['talking', 'hacking'], languages: ['English', 5] })
    assert.deepEqual(a, { liveTown: 'Medford', workTown: '', school: '', time: 'once', enjoy: ['talking'], languages: ['English'] })
  })
})
