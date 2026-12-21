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
        scheduleEnabled: true,
        scheduleCheckInterval: 60000,
        scheduleDays: [1, 2, 3, 4, 5],
        scheduleSlot1Enabled: true,
        scheduleSlot1Start: '09:00',
        scheduleSlot1End: '12:00',
        scheduleSlot2Enabled: true,
        scheduleSlot2Start: '14:00',
        scheduleSlot2End: '18:00',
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

  it('treats all times as active when scheduleEnabled is false', () => {
    settings.set('scheduleEnabled', false)
    manager = new ScheduleManager(settings)
    const sundayNight = DateTime.local(2026, 12, 20, 23, 0, 0) // Sunday
    expect(manager.isInActiveWindow(sundayNight)).toBe(true)
    expect(manager.isOutsideSchedule).toBe(false)
  })

  it('handles single active slot with half-open [start, end) boundaries', () => {
    settings.set('scheduleSlot2Enabled', false)
    manager = new ScheduleManager(settings)
    // 2026-12-21 is Monday (weekday === 1)
    expect(manager.isInActiveWindow(DateTime.local(2026, 12, 21, 8, 59, 0))).toBe(false)
    expect(manager.isInActiveWindow(DateTime.local(2026, 12, 21, 9, 0, 0))).toBe(true)
    expect(manager.isInActiveWindow(DateTime.local(2026, 12, 21, 11, 59, 59))).toBe(true)
    expect(manager.isInActiveWindow(DateTime.local(2026, 12, 21, 12, 0, 0))).toBe(false)
    expect(manager.isInActiveWindow(DateTime.local(2026, 12, 21, 15, 0, 0))).toBe(false)
  })

  it('handles dual active slots and weekday filtering', () => {
    manager = new ScheduleManager(settings)
    // Monday
    expect(manager.isInActiveWindow(DateTime.local(2026, 12, 21, 10, 30, 0))).toBe(true)
    expect(manager.isInActiveWindow(DateTime.local(2026, 12, 21, 12, 30, 0))).toBe(false)
    expect(manager.isInActiveWindow(DateTime.local(2026, 12, 21, 14, 0, 0))).toBe(true)
    expect(manager.isInActiveWindow(DateTime.local(2026, 12, 21, 18, 0, 0))).toBe(false)
    // Saturday (2026-12-26, weekday === 6)
    expect(manager.isInActiveWindow(DateTime.local(2026, 12, 26, 10, 30, 0))).toBe(false)
  })

  it('supports overnight slots crossing midnight cleanly', () => {
    settings.set('scheduleDays', [5]) // Friday only
    settings.set('scheduleSlot1Enabled', true)
    settings.set('scheduleSlot1Start', '22:00')
    settings.set('scheduleSlot1End', '02:00')
    settings.set('scheduleSlot2Enabled', false)
    manager = new ScheduleManager(settings)

    // Friday 2026-12-25 23:00 -> active
    expect(manager.isInActiveWindow(DateTime.local(2026, 12, 25, 23, 0, 0))).toBe(true)
    // Saturday 2026-12-26 01:30 -> active (carryover from Friday night)
    expect(manager.isInActiveWindow(DateTime.local(2026, 12, 26, 1, 30, 0))).toBe(true)
    // Saturday 2026-12-26 02:00 -> inactive
    expect(manager.isInActiveWindow(DateTime.local(2026, 12, 26, 2, 0, 0))).toBe(false)
    // Saturday 2026-12-26 23:00 -> inactive (Saturday not in scheduleDays)
    expect(manager.isInActiveWindow(DateTime.local(2026, 12, 26, 23, 0, 0))).toBe(false)
  })

  it('treats empty days, disabled slots, or start === end as inactive safely', () => {
    settings.set('scheduleSlot1Start', '09:00')
    settings.set('scheduleSlot1End', '09:00')
    settings.set('scheduleSlot2Enabled', false)
    manager = new ScheduleManager(settings)
    expect(manager.isInActiveWindow(DateTime.local(2026, 12, 21, 9, 0, 0))).toBe(false)
    expect(manager.getNextActiveInfo(DateTime.local(2026, 12, 21, 9, 0, 0))).toBeNull()
  })

  it('calculates next active window info across same day, tomorrow, and weekend', () => {
    manager = new ScheduleManager(settings)
    // Monday 12:30 -> today 14:00 (dayOffset: 0, time: '14:00')
    const noonInfo = manager.getNextActiveInfo(DateTime.local(2026, 12, 21, 12, 30, 0))
    expect(noonInfo).toEqual({ dayOffset: 0, weekday: 1, time: '14:00' })

    // Monday 19:00 -> tomorrow 09:00 (dayOffset: 1, weekday: 2, time: '09:00')
    const eveningInfo = manager.getNextActiveInfo(DateTime.local(2026, 12, 21, 19, 0, 0))
    expect(eveningInfo).toEqual({ dayOffset: 1, weekday: 2, time: '09:00' })

    // Friday 19:00 -> Monday 09:00 (dayOffset: 3, weekday: 1, time: '09:00')
    const fridayInfo = manager.getNextActiveInfo(DateTime.local(2026, 12, 25, 19, 0, 0))
    expect(fridayInfo).toEqual({ dayOffset: 3, weekday: 1, time: '09:00' })
  })

  it('supports temporary override in inactive hours and auto-clears override upon entering real active window', () => {
    const inactiveDt = DateTime.local(2026, 12, 21, 13, 0, 0)
    const activeDt = DateTime.local(2026, 12, 21, 14, 5, 0)
    let nowDt = inactiveDt
    manager = new ScheduleManager(settings, () => nowDt)

    expect(manager.isOutsideSchedule).toBe(true)
    let activeEvents = 0
    let inactiveEvents = 0
    manager.on('scheduleActiveStarted', () => { activeEvents += 1 })
    manager.on('scheduleInactiveStarted', () => { inactiveEvents += 1 })

    manager.setTempOverride(true)
    expect(manager.tempOverride).toBe(true)
    expect(manager.isOutsideSchedule).toBe(false)
    expect(activeEvents).toBe(1)

    // Clock enters real active window -> tempOverride auto-resets to false without spurious inactive event
    nowDt = activeDt
    manager.checkNow()
    expect(manager.tempOverride).toBe(false)
    expect(manager.isOutsideSchedule).toBe(false)
    expect(inactiveEvents).toBe(0)

    // Clock leaves real active window -> pauses normally because tempOverride was cleared
    nowDt = DateTime.local(2026, 12, 21, 18, 1, 0)
    manager.checkNow()
    expect(manager.isOutsideSchedule).toBe(true)
    expect(inactiveEvents).toBe(1)
  })

  it('integrates with BreaksPlanner: lets open break finish on inactive boundary, and resets full interval on active start', () => {
    // Start active at 11:55
    let nowDt = DateTime.local(2026, 12, 21, 11, 55, 0)
    planner = new BreaksPlanner(settings, () => nowDt)
    planner.nextBreak()
    expect(planner.scheduler.reference).not.toBeNull()

    // Simulate Mini Break popup currently open on screen at 11:59:50
    planner.emit('miniBreakStarted', false)
    expect(planner.scheduler.reference).toBe('finishMiniBreak')

    // Cross into 12:01 (inactive) while break window is open -> must NOT cancel finishMiniBreak!
    nowDt = DateTime.local(2026, 12, 21, 12, 1, 0)
    planner.scheduleManager.checkNow()
    expect(planner.scheduleManager.isOutsideSchedule).toBe(true)
    expect(planner.scheduler.reference).toBe('finishMiniBreak')

    // Once that open break finishes and main calls nextBreak(), planner stays cleared in standby
    planner.nextBreak()
    expect(planner.scheduler.reference).toBeNull()

    // Now cross into 14:00 (active) -> must reset to a FULL interval (not immediate popup!)
    nowDt = DateTime.local(2026, 12, 21, 14, 0, 0)
    planner.scheduleManager.checkNow()
    expect(planner.scheduleManager.isOutsideSchedule).toBe(false)
    expect(planner.scheduler.reference).toBe('startMiniBreakNotification')
    expect(planner.timeToNextBreak).toBeGreaterThan(settings.get('miniBreakInterval') - 5000)
  })

  it('clears scheduler instead of scheduling postponed break when postponing after crossing into inactive hours', () => {
    let nowDt = DateTime.local(2026, 12, 21, 11, 59, 0)
    planner = new BreaksPlanner(settings, () => nowDt)
    planner.nextBreak()
    planner.emit('miniBreakStarted', false)

    // Cross into 12:00 inactive hours while break is open, then user clicks Postpone
    nowDt = DateTime.local(2026, 12, 21, 12, 0, 30)
    planner.scheduleManager.checkNow()
    planner.postponeCurrentBreak()

    expect(planner.scheduler.reference).toBeNull()
  })

  it('calls nextBreak only once when resuming during active hours after being paused in inactive hours', () => {
    let nowDt = DateTime.local(2026, 12, 21, 13, 0, 0) // inactive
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
    let nowDt = DateTime.local(2026, 12, 21, 13, 55, 0) // inactive
    planner = new BreaksPlanner(settings, () => nowDt)
    planner.nextBreak()
    expect(planner.scheduler.reference).toBeNull()

    // Simulate user idle according to naturalBreaksManager
    planner.naturalBreaksManager.isSchedulerCleared = true
    nowDt = DateTime.local(2026, 12, 21, 14, 0, 0) // active
    planner.scheduleManager.checkNow()

    expect(planner.scheduleManager.isOutsideSchedule).toBe(false)
    expect(planner.scheduler.reference).toBeNull()
  })
})
