import { expect } from 'vitest'
import StatusMessages from '../app/utils/statusMessages.js'
import humanizeDuration from 'humanize-duration'

describe('statusMessages', function () {
  const mockI18next = {
    t: (key, opts) => {
      const dict = {
        'statusMessages.paused': '已暂停',
        'statusMessages.indefinitely': '无限期',
        'statusMessages.outsideSchedule': '当前处于禁用时段',
        'statusMessages.nextActiveToday': `${opts?.time || ''} 恢复提醒`,
        'statusMessages.nextActiveTomorrow': `明天 ${opts?.time || ''} 恢复提醒`,
        'statusMessages.nextActiveWeekday': `${opts?.day || ''} ${opts?.time || ''} 恢复提醒`,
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

  it('displays disabled-schedule status with resume time today', () => {
    const breakPlanner = {
      scheduler: { reference: null, timeLeft: null },
      dndManager: { isOnDnd: false },
      appExclusionsManager: { isSchedulerCleared: false },
      scheduleManager: {
        isSchedulePaused: true,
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

    expect(msg).toBe('已暂停 - 当前处于禁用时段（14:00 恢复提醒）')
  })

  it('displays disabled-schedule status across weekend with weekday label', () => {
    const breakPlanner = {
      scheduler: { reference: null, timeLeft: null },
      dndManager: { isOnDnd: false },
      appExclusionsManager: { isSchedulerCleared: false },
      scheduleManager: {
        isSchedulePaused: true,
        getNextActiveInfo: () => ({ dayOffset: 3, weekday: 1, time: '08:00' })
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

    expect(msg).toBe('已暂停 - 当前处于禁用时段（周一 08:00 恢复提醒）')
  })
})
