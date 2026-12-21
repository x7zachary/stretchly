import EventEmitter from 'events'
import { DateTime } from 'luxon'
import log from 'electron-log/main.js'

function parseTimeToMinutes (timeStr) {
  if (typeof timeStr !== 'string') return null
  const match = /^(\d{1,2}):(\d{2})$/.exec(timeStr.trim())
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null
  return hours * 60 + minutes
}

function formatMinutesToTime (totalMinutes) {
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, '0')
  const minutes = String(totalMinutes % 60).padStart(2, '0')
  return `${hours}:${minutes}`
}

class ScheduleManager extends EventEmitter {
  constructor (settings, nowProvider = () => DateTime.local()) {
    super()
    this.settings = settings
    this.nowProvider = nowProvider
    this.timer = null
    this.tempOverride = false
    this.isOutsideSchedule = false
    this._loadConfig(settings)

    if (this.scheduleEnabled) {
      this.isOutsideSchedule = !this.isInActiveWindow(this.nowProvider())
      this.start()
    }
  }

  _loadConfig (settings) {
    this.settings = settings
    this.scheduleEnabled = Boolean(settings.get('scheduleEnabled'))
    this.checkInterval = settings.get('scheduleCheckInterval') || 5000
    const rawDays = settings.get('scheduleDays')
    this.scheduleDays = Array.isArray(rawDays)
      ? rawDays.map(Number).filter(d => d >= 1 && d <= 7)
      : [1, 2, 3, 4, 5]

    this.slots = []
    if (settings.get('scheduleSlot1Enabled')) {
      const start = parseTimeToMinutes(settings.get('scheduleSlot1Start'))
      const end = parseTimeToMinutes(settings.get('scheduleSlot1End'))
      if (start !== null && end !== null && start !== end) {
        this.slots.push({ start, end })
      }
    }
    if (settings.get('scheduleSlot2Enabled')) {
      const start = parseTimeToMinutes(settings.get('scheduleSlot2Start'))
      const end = parseTimeToMinutes(settings.get('scheduleSlot2End'))
      if (start !== null && end !== null && start !== end) {
        this.slots.push({ start, end })
      }
    }
  }

  reinitialize (settings, { emitEvents = true, startTimer = true } = {}) {
    const wasOutside = this.isOutsideSchedule
    this.stop()
    this._loadConfig(settings)
    if (!this.scheduleEnabled) {
      this.tempOverride = false
      this.isOutsideSchedule = false
    } else {
      const inRealWindow = this.isInActiveWindow(this.nowProvider())
      if (inRealWindow) {
        this.tempOverride = false
      }
      this.isOutsideSchedule = !(inRealWindow || this.tempOverride)
      if (startTimer) {
        this.start()
      }
    }

    if (emitEvents) {
      if (!wasOutside && this.isOutsideSchedule) {
        this.emit('scheduleInactiveStarted')
      } else if (wasOutside && !this.isOutsideSchedule) {
        this.emit('scheduleActiveStarted')
      }
    }
  }

  start () {
    if (this.timer || !this.scheduleEnabled) return
    this.timer = setInterval(() => {
      this.checkNow()
    }, this.checkInterval)
    log.info('Stretchly: starting active schedule monitoring')
  }

  stop () {
    if (!this.timer) return
    clearInterval(this.timer)
    this.timer = null
    log.info('Stretchly: stopping active schedule monitoring')
  }

  isInActiveWindow (dt = this.nowProvider()) {
    if (!this.scheduleEnabled) return true
    if (this.scheduleDays.length === 0 || this.slots.length === 0) return false

    const currentMinutes = dt.hour * 60 + dt.minute
    const todayWeekday = dt.weekday
    const yesterdayWeekday = dt.minus({ days: 1 }).weekday
    const isTodayEnabled = this.scheduleDays.includes(todayWeekday)
    const isYesterdayEnabled = this.scheduleDays.includes(yesterdayWeekday)

    for (const slot of this.slots) {
      if (slot.start < slot.end) {
        if (isTodayEnabled && currentMinutes >= slot.start && currentMinutes < slot.end) {
          return true
        }
      } else if (slot.start > slot.end) {
        if (isTodayEnabled && currentMinutes >= slot.start) {
          return true
        }
        if (isYesterdayEnabled && currentMinutes < slot.end) {
          return true
        }
      }
    }
    return false
  }

  getNextActiveInfo (dt = this.nowProvider()) {
    if (!this.scheduleEnabled || this.scheduleDays.length === 0 || this.slots.length === 0) {
      return null
    }
    const sortedStarts = [...new Set(this.slots.map(s => s.start))].sort((a, b) => a - b)
    const currentMinutes = dt.hour * 60 + dt.minute

    for (let dayOffset = 0; dayOffset <= 7; dayOffset++) {
      const targetDay = dt.plus({ days: dayOffset })
      if (!this.scheduleDays.includes(targetDay.weekday)) continue

      for (const startMin of sortedStarts) {
        if (dayOffset === 0 && startMin <= currentMinutes) continue
        return {
          dayOffset,
          weekday: targetDay.weekday,
          time: formatMinutesToTime(startMin)
        }
      }
    }
    return null
  }

  setTempOverride (enabled) {
    if (!this.scheduleEnabled) return
    const wasOutside = this.isOutsideSchedule
    this.tempOverride = Boolean(enabled)
    const inRealWindow = this.isInActiveWindow(this.nowProvider())
    if (inRealWindow) {
      this.tempOverride = false
    }
    this.isOutsideSchedule = !(inRealWindow || this.tempOverride)

    if (wasOutside && !this.isOutsideSchedule) {
      this.emit('scheduleActiveStarted')
    } else if (!wasOutside && this.isOutsideSchedule) {
      this.emit('scheduleInactiveStarted')
    }
  }

  checkNow () {
    if (!this.scheduleEnabled) {
      if (this.isOutsideSchedule) {
        this.isOutsideSchedule = false
        this.emit('scheduleActiveStarted')
      }
      return
    }

    const inRealWindow = this.isInActiveWindow(this.nowProvider())
    if (inRealWindow && this.tempOverride) {
      this.tempOverride = false
    }

    const shouldBeOutside = !(inRealWindow || this.tempOverride)
    if (!this.isOutsideSchedule && shouldBeOutside) {
      this.isOutsideSchedule = true
      this.emit('scheduleInactiveStarted')
    } else if (this.isOutsideSchedule && !shouldBeOutside) {
      this.isOutsideSchedule = false
      this.emit('scheduleActiveStarted')
    }
  }
}

export default ScheduleManager
