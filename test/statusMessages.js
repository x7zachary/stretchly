import { expect } from 'vitest'
import StatusMessages from '../app/utils/statusMessages.js'
import humanizeDuration from 'humanize-duration'

describe('statusMessages', function () {
  const mockI18next = {
    t: (key, opts) => {
      const dict = {
        'statusMessages.paused': '已暂停',
        'statusMessages.indefinitely': '无限期',
        'statusMessages.outsideSchedule': '当前处于非生效时段',
        'statusMessages.nextActiveToday': `下次生效 ${opts?.time || ''}`,
        'statusMessages.nextActiveTomorrow': `下次生效 明天 ${opts?.time || ''}`,
        'statusMessages.nextActiveWeekday': `下次生效 ${opts?.day || ''} ${opts?.time || ''}`,
        'statusMessages.weekday1': '周一'
      }
      return dict[key] || key
    }
  }

  const mockSettings = {
    get: (key) => {
      if (key === 'language') return 'zh-CN'
      if (key === 'longBreakInterval') return 2
      if (key === 'longBreak') return true
      return null
    }
  }

  it('displays outside-schedule status with next active time today', () => {
    const breakPlanner = {
      scheduler: { reference: null, timeLeft: null },
      dndManager: { isOnDnd: false },
      appExclusionsManager: { isSchedulerCleared: false },
      scheduleManager: {
        isOutsideSchedule: true,
        getNextActiveInfo: () => ({ dayOffset: 0, weekday: 1, time: '14:00' })
      },
      timeToNextBreak: null,
      isPaused: false,
      breakNumber: 0
    }

    const msg = new StatusMessages({
      breakPlanner,
      settings: mockSettings,
      i18next: mockI18next,
      humanizeDuration
    }).trayMessage

    expect(msg).toBe('已暂停 - 当前处于非生效时段（下次生效 14:00）')
  })

  it('displays outside-schedule status across weekend with weekday label', () => {
    const breakPlanner = {
      scheduler: { reference: null, timeLeft: null },
      dndManager: { isOnDnd: false },
      appExclusionsManager: { isSchedulerCleared: false },
      scheduleManager: {
        isOutsideSchedule: true,
        getNextActiveInfo: () => ({ dayOffset: 3, weekday: 1, time: '09:00' })
      },
      timeToNextBreak: null,
      isPaused: false,
      breakNumber: 0
    }

    const msg = new StatusMessages({
      breakPlanner,
      settings: mockSettings,
      i18next: mockI18next,
      humanizeDuration
    }).trayMessage

    expect(msg).toBe('已暂停 - 当前处于非生效时段（下次生效 周一 09:00）')
  })
})
