import { formatTimeIn } from './utils.js'

class StatusMessages {
  constructor ({ breakPlanner, settings, i18next, humanizeDuration }) {
    this.reference = breakPlanner.scheduler ? breakPlanner.scheduler.reference : null
    this.doNotDisturb = breakPlanner.dndManager.isOnDnd
    this.appExclusionPause = breakPlanner.appExclusionsManager.isSchedulerCleared
    this.outsideSchedule = breakPlanner.scheduleManager ? breakPlanner.scheduleManager.isOutsideSchedule : false
    this.nextActiveInfo = (this.outsideSchedule && breakPlanner.scheduleManager)
      ? breakPlanner.scheduleManager.getNextActiveInfo()
      : null
    this.timeLeft = breakPlanner.scheduler ? breakPlanner.scheduler.timeLeft : null
    this.timeToNextBreak = breakPlanner.timeToNextBreak
    this.isPaused = breakPlanner.isPaused
    this.breakNumber = breakPlanner.breakNumber
    this.settings = settings
    this.i18next = i18next
    this.humanizeDuration = humanizeDuration
  }

  get trayMessage () {
    let message = ''
    if (this.reference === 'finishMiniBreak' || this.reference === 'finishLongBreak') {
      return message
    }

    if (this.isPaused) {
      if (this.timeLeft) {
        message += this.i18next.t('statusMessages.paused') + ' - ' +
          this.i18next.t('statusMessages.resuming') + ' ' +
          formatTimeIn(this.timeLeft, this.settings.get('language'), this.i18next, this.humanizeDuration)
        return message
      } else {
        message += this.i18next.t('statusMessages.paused') + ' ' +
          this.i18next.t('statusMessages.indefinitely')
        return message
      }
    }

    if (this.outsideSchedule) {
      message += this.i18next.t('statusMessages.paused') + ' - ' + this.i18next.t('statusMessages.outsideSchedule')
      if (this.nextActiveInfo) {
        let nextLabel = ''
        if (this.nextActiveInfo.dayOffset === 0) {
          nextLabel = this.i18next.t('statusMessages.nextActiveToday', { time: this.nextActiveInfo.time })
        } else if (this.nextActiveInfo.dayOffset === 1) {
          nextLabel = this.i18next.t('statusMessages.nextActiveTomorrow', { time: this.nextActiveInfo.time })
        } else {
          const dayName = this.i18next.t(`statusMessages.weekday${this.nextActiveInfo.weekday}`)
          nextLabel = this.i18next.t('statusMessages.nextActiveWeekday', { day: dayName, time: this.nextActiveInfo.time })
        }
        message += `（${nextLabel}）`
      }
      return message
    }

    if (this.doNotDisturb) {
      message += this.i18next.t('statusMessages.paused') + ' - ' + this.i18next.t('statusMessages.dndMode')
      return message
    }

    if (this.appExclusionPause) {
      message += this.i18next.t('statusMessages.paused') + ' - ' + this.i18next.t('statusMessages.appExclusion')
      return message
    }

    const longBreakInterval = this.settings.get('longBreakInterval') + 1
    const breakNumber = this.breakNumber % longBreakInterval

    if (this.reference === 'startLongBreak' || this.reference === 'startLongBreakNotification') {
      message += this.i18next.t('statusMessages.nextLongBreak') + ' ' +
        formatTimeIn(this.timeToNextBreak, this.settings.get('language'), this.i18next, this.humanizeDuration)
      return message
    }

    if (this.reference === 'startMiniBreak' || this.reference === 'startMiniBreakNotification') {
      message += this.i18next.t('statusMessages.nextMiniBreak') + ' ' +
        formatTimeIn(this.timeToNextBreak, this.settings.get('language'), this.i18next, this.humanizeDuration)
      if (this.settings.get('longBreak')) {
        message += '\n' + this.i18next.t('statusMessages.nextLongBreak') + ' ' +
          this.i18next.t('statusMessages.afterMiniBreak', { count: longBreakInterval - breakNumber })
      }
      return message
    }

    return message
  }
}

export default StatusMessages
