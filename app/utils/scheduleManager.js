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
    this.isSchedulePaused = false
    this._loadConfig(settings)

    if (this.scheduleEnabled) {
      this.isSchedulePaused = this.isInDisabledWindow(this.nowProvider())
      this.start()
    }
  }

  _loadConfig (settings) {
    this.settings = settings
    this.scheduleEnabled = Boolean(settings.get('disabledScheduleEnabled'))
    this.checkInterval = settings.get('disabledScheduleCheckInterval') || 5000
    const rawDays = settings.get('disabledScheduleDays')
    this.scheduleDays = Array.isArray(rawDays)
      ? rawDays.map(Number).filter(d => d >= 1 && d <= 7)
      : [1, 2, 3, 4, 5, 6, 7]

    this.slots = []
    if (settings.get('disabledSlot1Enabled')) {
      const start = parseTimeToMinutes(settings.get('disabledSlot1Start'))
      const end = parseTimeToMinutes(settings.get('disabledSlot1End'))
      if (start !== null && end !== null && start !== end) {
        this.slots.push({ start, end })
      }
    }
    if (settings.get('disabledSlot2Enabled')) {
      const start = parseTimeToMinutes(settings.get('disabledSlot2Start'))
      const end = parseTimeToMinutes(settings.get('disabledSlot2End'))
      if (start !== null && end !== null && start !== end) {
        this.slots.push({ start, end })
      }
    }
  }

  reinitialize (settings, { emitEvents = true, startTimer = true } = {}) {
    const wasPaused = this.isSchedulePaused
    this.stop()
    this._loadConfig(settings)
    if (!this.scheduleEnabled) {
      this.tempOverride = false
      this.isSchedulePaused = false
    } else {
      const inDisabledWindow = this.isInDisabledWindow(this.nowProvider())
      if (!inDisabledWindow) {
        this.tempOverride = false
      }
      this.isSchedulePaused = inDisabledWindow && !this.tempOverride
      if (startTimer) {
        this.start()
      }
    }

    if (emitEvents) {
      if (!wasPaused && this.isSchedulePaused) {
        this.emit('scheduleInactiveStarted')
      } else if (wasPaused && !this.isSchedulePaused) {
        this.emit('scheduleActiveStarted')
      }
    }
  }

  start () {
    if (this.timer || !this.scheduleEnabled) return
    this.timer = setInterval(() => {
      this.checkNow()
    }, this.checkInterval)
    log.info('Stretchly: starting disabled schedule monitoring')
  }

  stop () {
    if (!this.timer) return
    clearInterval(this.timer)
    this.timer = null
    log.info('Stretchly: stopping disabled schedule monitoring')
  }

  isInDisabledWindow (dt = this.nowProvider()) {
    if (!this.scheduleEnabled) return false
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
    if (!this.scheduleEnabled || !this.isInDisabledWindow(dt)) {
      return null
    }
    const baseDay = dt.startOf('day')
    const nowMinuteMs = dt.set({ second: 0, millisecond: 0 }).toMillis()
    const candidateMap = new Map()

    for (let dayOffset = -1; dayOffset <= 7; dayOffset++) {
      const targetDay = baseDay.plus({ days: dayOffset })
      if (!this.scheduleDays.includes(targetDay.weekday)) continue

      for (const slot of this.slots) {
        let candidate = null
        if (slot.start < slot.end && dayOffset >= 0) {
          candidate = targetDay.plus({ minutes: slot.end })
        } else if (slot.start > slot.end) {
          candidate = targetDay.plus({ days: 1, minutes: slot.end })
        }
        if (!candidate) continue
        const ms = candidate.toMillis()
        if (ms > nowMinuteMs && !candidateMap.has(ms)) {
          candidateMap.set(ms, candidate)
        }
      }
    }

    const candidates = [...candidateMap.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([, candidate]) => candidate)

    for (const candidate of candidates) {
      if (!this.isInDisabledWindow(candidate)) {
        return {
          dayOffset: Math.round(candidate.startOf('day').diff(baseDay, 'days').days),
          weekday: candidate.weekday,
          time: formatMinutesToTime(candidate.hour * 60 + candidate.minute)
        }
      }
    }
    return null
  }

  setTempOverride (enabled) {
    if (!this.scheduleEnabled) return
    const wasPaused = this.isSchedulePaused
    this.tempOverride = Boolean(enabled)
    const inDisabledWindow = this.isInDisabledWindow(this.nowProvider())
    if (!inDisabledWindow) {
      this.tempOverride = false
    }
    this.isSchedulePaused = inDisabledWindow && !this.tempOverride

    if (wasPaused && !this.isSchedulePaused) {
      this.emit('scheduleActiveStarted')
    } else if (!wasPaused && this.isSchedulePaused) {
      this.emit('scheduleInactiveStarted')
    }
  }

  checkNow () {
    if (!this.scheduleEnabled) {
      if (this.isSchedulePaused) {
        this.isSchedulePaused = false
        this.emit('scheduleActiveStarted')
      }
      return
    }

    const inDisabledWindow = this.isInDisabledWindow(this.nowProvider())
    if (!inDisabledWindow && this.tempOverride) {
      this.tempOverride = false
    }

    const shouldBePaused = inDisabledWindow && !this.tempOverride
    if (!this.isSchedulePaused && shouldBePaused) {
      this.isSchedulePaused = true
      this.emit('scheduleInactiveStarted')
    } else if (this.isSchedulePaused && !shouldBePaused) {
      this.isSchedulePaused = false
      this.emit('scheduleActiveStarted')
    }
  }
}

export default ScheduleManager
