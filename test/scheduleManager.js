import { vi, expect } from 'vitest'
import 'chai/register-should'
import { join } from 'path'
import { rm } from 'node:fs/promises'
import Store from 'electron-store'
import { DateTime } from 'luxon'
import defaultSettings from '../app/utils/defaultSettings.js'
import ScheduleManager from '../app/utils/scheduleManager.js'
import BreaksPlanner from '../app/breaksPlanner.js'

const timeout = process.env.CI ? 30000 : 10000

describe('scheduleManager', function () {
  vi.setConfig({ testTimeout: timeout })
  let settings = null
  let manager = null
  let planner = null

  beforeEach(() => {
    settings = new Store({
      cwd: join(__dirname),
      name: 'test-settings-scheduleManager',
      defaults: Object.assign({}, defaultSettings, {
        disabledScheduleEnabled: true,
        disabledScheduleCheckInterval: 60000,
        disabledScheduleDays: [1, 2, 3, 4, 5],
        disabledSlot1Enabled: true,
        disabledSlot1Start: '12:00',
        disabledSlot1End: '14:00',
        disabledSlot2Enabled: true,
        disabledSlot2Start: '22:00',
        disabledSlot2End: '08:00',
        naturalBreaks: false,
        monitorDnd: false
      })
    })
  })

  afterEach(async () => {
    if (manager) {
      manager.stop()
      manager = null
    }
    if (planner) {
      planner.pause(1)
      if (planner.scheduleManager) planner.scheduleManager.stop()
      planner = null
    }
    if (settings) {
      await rm(join(__dirname, '/test-settings-scheduleManager.json'), { force: true })
      settings = null
    }
  })

  it('never pauses when disabledScheduleEnabled is false', () => {
    settings.set('disabledScheduleEnabled', false)
    manager = new ScheduleManager(settings)
    const mondayNoon = DateTime.local(2026, 12, 21, 12, 30, 0)
    expect(manager.isInDisabledWindow(mondayNoon)).toBe(false)
    expect(manager.isSchedulePaused).toBe(false)
  })

  it('handles single disabled slot with half-open [start, end) boundaries', () => {
    settings.set('disabledSlot2Enabled', false)
    manager = new ScheduleManager(settings)
    // 2026-12-21 is Monday (weekday === 1)
    expect(manager.isInDisabledWindow(DateTime.local(2026, 12, 21, 11, 59, 0))).toBe(false)
    expect(manager.isInDisabledWindow(DateTime.local(2026, 12, 21, 12, 0, 0))).toBe(true)
    expect(manager.isInDisabledWindow(DateTime.local(2026, 12, 21, 13, 59, 59))).toBe(true)
    expect(manager.isInDisabledWindow(DateTime.local(2026, 12, 21, 14, 0, 0))).toBe(false)
    expect(manager.isInDisabledWindow(DateTime.local(2026, 12, 21, 23, 0, 0))).toBe(false)
  })

  it('handles dual disabled slots and weekday filtering', () => {
    manager = new ScheduleManager(settings)
    // Monday
    expect(manager.isInDisabledWindow(DateTime.local(2026, 12, 21, 10, 30, 0))).toBe(false)
    expect(manager.isInDisabledWindow(DateTime.local(2026, 12, 21, 12, 30, 0))).toBe(true)
    expect(manager.isInDisabledWindow(DateTime.local(2026, 12, 21, 23, 0, 0))).toBe(true)
    // Saturday (2026-12-26, weekday === 6) not in disabledScheduleDays
    expect(manager.isInDisabledWindow(DateTime.local(2026, 12, 26, 12, 30, 0))).toBe(false)
  })

  it('supports overnight disabled slots crossing midnight cleanly', () => {
    settings.set('disabledScheduleDays', [5]) // Friday only
    settings.set('disabledSlot1Enabled', true)
    settings.set('disabledSlot1Start', '22:00')
    settings.set('disabledSlot1End', '02:00')
    settings.set('disabledSlot2Enabled', false)
    manager = new ScheduleManager(settings)

    // Friday 2026-12-25 21:59 -> active
    expect(manager.isInDisabledWindow(DateTime.local(2026, 12, 25, 21, 59, 0))).toBe(false)
    // Friday 2026-12-25 23:00 -> disabled
    expect(manager.isInDisabledWindow(DateTime.local(2026, 12, 25, 23, 0, 0))).toBe(true)
    // Saturday 2026-12-26 01:30 -> disabled (carryover from Friday night)
    expect(manager.isInDisabledWindow(DateTime.local(2026, 12, 26, 1, 30, 0))).toBe(true)
    // Saturday 2026-12-26 02:00 -> active
    expect(manager.isInDisabledWindow(DateTime.local(2026, 12, 26, 2, 0, 0))).toBe(false)
    // Saturday 2026-12-26 23:00 -> active (Saturday not in disabledScheduleDays)
    expect(manager.isInDisabledWindow(DateTime.local(2026, 12, 26, 23, 0, 0))).toBe(false)
  })

  it('treats empty days, disabled slots, or start === end as active safely', () => {
    settings.set('disabledSlot1Start', '12:00')
    settings.set('disabledSlot1End', '12:00')
    settings.set('disabledSlot2Enabled', false)
    manager = new ScheduleManager(settings)
    expect(manager.isInDisabledWindow(DateTime.local(2026, 12, 21, 12, 0, 0))).toBe(false)
    expect(manager.isSchedulePaused).toBe(false)
    expect(manager.getNextActiveInfo(DateTime.local(2026, 12, 21, 12, 0, 0))).toBeNull()

    settings.set('disabledScheduleDays', [])
    settings.set('disabledSlot1Start', '12:00')
    settings.set('disabledSlot1End', '14:00')
    manager.reinitialize(settings)
    expect(manager.isInDisabledWindow(DateTime.local(2026, 12, 21, 12, 30, 0))).toBe(false)
    expect(manager.isSchedulePaused).toBe(false)
    expect(manager.getNextActiveInfo(DateTime.local(2026, 12, 21, 12, 30, 0))).toBeNull()
  })

  it('calculates next active window info across active, same-day, overnight, carryover, overlapping, and 24/7 disabled', () => {
    manager = new ScheduleManager(settings)

    // Active time (Mon 10:00) -> null
    expect(manager.getNextActiveInfo(DateTime.local(2026, 12, 21, 10, 0, 0))).toBeNull()

    // Same-day disabled slot (Mon 12:30 with 12:00-14:00) -> { dayOffset: 0, weekday: 1, time: '14:00' }
    expect(manager.getNextActiveInfo(DateTime.local(2026, 12, 21, 12, 30, 0))).toEqual({ dayOffset: 0, weekday: 1, time: '14:00' })

    // Overnight disabled slot (Mon 23:00 with 22:00-08:00) -> { dayOffset: 1, weekday: 2, time: '08:00' }
    expect(manager.getNextActiveInfo(DateTime.local(2026, 12, 21, 23, 0, 0))).toEqual({ dayOffset: 1, weekday: 2, time: '08:00' })

    // Overnight carryover morning (Sat 01:30 with Fri-only 22:00-08:00) -> { dayOffset: 0, weekday: 6, time: '08:00' }
    settings.set('disabledScheduleDays', [5])
    settings.set('disabledSlot1Enabled', false)
    manager.reinitialize(settings)
    expect(manager.getNextActiveInfo(DateTime.local(2026, 12, 26, 1, 30, 0))).toEqual({ dayOffset: 0, weekday: 6, time: '08:00' })

    // Overlapping/adjacent disabled slots (12:00-14:00 + 13:30-16:00 at Mon 12:30) -> skips 14:00 and returns 16:00
    settings.set('disabledScheduleDays', [1, 2, 3, 4, 5])
    settings.set('disabledSlot1Enabled', true)
    settings.set('disabledSlot1Start', '12:00')
    settings.set('disabledSlot1End', '14:00')
    settings.set('disabledSlot2Enabled', true)
    settings.set('disabledSlot2Start', '13:30')
    settings.set('disabledSlot2End', '16:00')
    manager.reinitialize(settings)
    expect(manager.getNextActiveInfo(DateTime.local(2026, 12, 21, 12, 30, 0))).toEqual({ dayOffset: 0, weekday: 1, time: '16:00' })

    // Continuous 24/7 disabled (00:00-12:00 + 12:00-00:00 on all 7 days) -> null without hanging
    settings.set('disabledScheduleDays', [1, 2, 3, 4, 5, 6, 7])
    settings.set('disabledSlot1Start', '00:00')
    settings.set('disabledSlot1End', '12:00')
    settings.set('disabledSlot2Start', '12:00')
    settings.set('disabledSlot2End', '00:00')
    manager.reinitialize(settings)
    expect(manager.getNextActiveInfo(DateTime.local(2026, 12, 21, 12, 30, 0))).toBeNull()
  })

  it('supports temporary override in disabled hours and auto-clears override upon entering real active window', () => {
    const disabledDt = DateTime.local(2026, 12, 21, 12, 30, 0)
    const activeDt = DateTime.local(2026, 12, 21, 14, 5, 0)
    let nowDt = disabledDt
    manager = new ScheduleManager(settings, () => nowDt)

    expect(manager.isSchedulePaused).toBe(true)
    let activeEvents = 0
    let inactiveEvents = 0
    manager.on('scheduleActiveStarted', () => { activeEvents += 1 })
    manager.on('scheduleInactiveStarted', () => { inactiveEvents += 1 })

    manager.setTempOverride(true)
    expect(manager.tempOverride).toBe(true)
    expect(manager.isSchedulePaused).toBe(false)
    expect(activeEvents).toBe(1)

    // Clock enters real active window -> tempOverride auto-resets to false without spurious inactive event
    nowDt = activeDt
    manager.checkNow()
    expect(manager.tempOverride).toBe(false)
    expect(manager.isSchedulePaused).toBe(false)
    expect(inactiveEvents).toBe(0)

    // Clock enters next disabled slot -> pauses normally because tempOverride was cleared
    nowDt = DateTime.local(2026, 12, 21, 22, 5, 0)
    manager.checkNow()
    expect(manager.isSchedulePaused).toBe(true)
    expect(inactiveEvents).toBe(1)
  })

  it('integrates with BreaksPlanner: lets open break finish on disabled boundary, and resets full interval on active start', () => {
    // Start active at 11:55
    let nowDt = DateTime.local(2026, 12, 21, 11, 55, 0)
    planner = new BreaksPlanner(settings, () => nowDt)
    planner.nextBreak()
    expect(planner.scheduler.reference).not.toBeNull()

    // Simulate Mini Break popup currently open on screen at 11:59:50
    planner.emit('miniBreakStarted', false)
    expect(planner.scheduler.reference).toBe('finishMiniBreak')

    // Cross into 12:01 (disabled) while break window is open -> must NOT cancel finishMiniBreak!
    nowDt = DateTime.local(2026, 12, 21, 12, 1, 0)
    planner.scheduleManager.checkNow()
    expect(planner.scheduleManager.isSchedulePaused).toBe(true)
    expect(planner.scheduler.reference).toBe('finishMiniBreak')

    // Once that open break finishes and main calls nextBreak(), planner stays cleared in standby
    planner.nextBreak()
    expect(planner.scheduler.reference).toBeNull()

    // Now leave disabled slot at 14:00 (active) -> must reset to a FULL interval (not immediate popup!)
    nowDt = DateTime.local(2026, 12, 21, 14, 0, 0)
    planner.scheduleManager.checkNow()
    expect(planner.scheduleManager.isSchedulePaused).toBe(false)
    expect(planner.scheduler.reference).toBe('startMiniBreakNotification')
    expect(planner.timeToNextBreak).toBeGreaterThan(settings.get('miniBreakInterval') - 5000)
  })

  it('clears scheduler instead of scheduling postponed break when postponing after crossing into disabled hours', () => {
    let nowDt = DateTime.local(2026, 12, 21, 11, 59, 0)
    planner = new BreaksPlanner(settings, () => nowDt)
    planner.nextBreak()
    planner.emit('miniBreakStarted', false)

    // Cross into 12:00:30 disabled hours while break is open, then user clicks Postpone
    nowDt = DateTime.local(2026, 12, 21, 12, 0, 30)
    planner.scheduleManager.checkNow()
    planner.postponeCurrentBreak()

    expect(planner.scheduler.reference).toBeNull()
  })

  it('calls nextBreak only once when resuming during active hours after being paused in disabled hours', () => {
    let nowDt = DateTime.local(2026, 12, 21, 12, 30, 0) // disabled
    planner = new BreaksPlanner(settings, () => nowDt)
    planner.nextBreak()
    planner.pause(1)
    expect(planner.breakNumber).toBe(0)

    // Resume at 14:05 (active) -> breakNumber should increment by 1, NOT 2
    nowDt = DateTime.local(2026, 12, 21, 14, 5, 0)
    planner.resume()
    expect(planner.breakNumber).toBe(1)
  })

  it('does not reset scheduler on scheduleActiveStarted when user is currently idle (naturalBreaks cleared)', () => {
    let nowDt = DateTime.local(2026, 12, 21, 13, 55, 0) // disabled
    planner = new BreaksPlanner(settings, () => nowDt)
    planner.nextBreak()
    expect(planner.scheduler.reference).toBeNull()

    // Simulate user idle according to naturalBreaksManager
    planner.naturalBreaksManager.isSchedulerCleared = true
    nowDt = DateTime.local(2026, 12, 21, 14, 0, 0) // active
    planner.scheduleManager.checkNow()

    expect(planner.scheduleManager.isSchedulePaused).toBe(false)
    expect(planner.scheduler.reference).toBeNull()
  })
})
