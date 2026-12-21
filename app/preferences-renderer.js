import VersionChecker from './utils/versionChecker.js'
import { setSameWidths } from './utils/sameWidths.js'
import HtmlTranslate from './utils/htmlTranslate.js'
import { normalizeQuotes } from './utils/quotesLoader.js'

import './platform.js'

const versionChecker = new VersionChecker()

window.onload = async (e) => {
  let versionCheckStarted = false
  if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    const imagesWithDarkVersion = document.querySelectorAll('[data-has-dark-version]')
    imagesWithDarkVersion.forEach(image => {
      // replace last occurance https://github.com/electron-userland/electron-builder/issues/5152
      const newSource = image.src.replace(/.([^.]*)$/, '-dark.' + '$1')
      image.src = newSource
    })
  }

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
    const imagesWithDarkVersion = document.querySelectorAll('[data-has-dark-version]')
    if (event.matches) {
      imagesWithDarkVersion.forEach(image => {
        const newSource = image.src.replace(/.([^.]*)$/, '-dark.' + '$1')
        image.src = newSource
      })
    } else {
      imagesWithDarkVersion.forEach(image => {
        const newSource = image.src.replace('-dark.', '.')
        image.src = newSource
      })
    }
  })

  document.ondragover = event =>
    event.preventDefault()

  document.ondrop = event =>
    event.preventDefault()

  document.onkeydown = async event => {
    if (event.key === 'd' && (event.ctrlKey || event.metaKey)) {
      const [
        reference, timeleft, breaknumber,
        postponesnumber, settingsfile, logsfile, doNotDisturb, imagesfolder, audiofolder
      ] = await window.stretchly.showDebug()
      const debugInfo = document.querySelector('.debug > :first-child')
      if (!debugInfo.classList.contains('hidden')) {
        debugInfo.classList.add('hidden')
      } else {
        debugInfo.classList.remove('hidden')
        document.querySelector('#reference').innerHTML = reference
        document.querySelector('#timeleft').innerHTML = timeleft
        document.querySelector('#breakNumber').innerHTML = breaknumber
        document.querySelector('#postponesNumber').innerHTML = postponesnumber
        document.querySelector('#settingsfile').textContent = settingsfile
        document.querySelector('#logsfile').textContent = logsfile
        document.querySelector('#imagesfolder').textContent = imagesfolder
        document.querySelector('#audiofolder').textContent = audiofolder
        document.querySelector('#donotdisturb').innerHTML = doNotDisturb
        document.querySelector('#node').innerHTML = await window.runtime.node()
        document.querySelector('#chrome').innerHTML = await window.runtime.chrome()
        document.querySelector('#electron').innerHTML = await window.runtime.electron()
        document.querySelector('#platform').innerHTML = await window.runtime.platform()
        document.querySelector('#windowsStore').innerHTML = await window.runtime.windowsStore() || false
        document.querySelector('#windowsPortable').innerHTML = await window.runtime.windowsPortable() || false
      }
    }
  }

  window.stretchly.onTranslate(async () => {
    renderSettings(await window.settings.currentSettings())
  })

  document.querySelector('.debug button').onclick = async (event) => {
    event.preventDefault()
    const toCopy = document.querySelector('#to-copy')
    await navigator.clipboard.writeText(toCopy.textContent)
    const copiedEl = document.createElement('span')
    copiedEl.innerHTML = ' copied!'
    event.target.parentNode.appendChild(copiedEl)
    setTimeout(() => copiedEl.remove(), 1275)
  }

  document.querySelectorAll('.navigation a').forEach(element => {
    element.onclick = event => {
      event.preventDefault()
      const clickedLink = event.target.closest('a')
      document.querySelectorAll('.navigation a').forEach(link => {
        link.classList.remove('active')
      })
      clickedLink.classList.add('active')

      const targetName = clickedLink.getAttribute('data-section')
      document.querySelectorAll('.content > section[data-panel]').forEach(section => {
        if (section.getAttribute('data-panel') !== targetName) {
          section.classList.add('hidden')
        } else {
          section.classList.remove('hidden')
        }
      })

      const contentEl = document.querySelector('.content')
      if (contentEl) contentEl.scrollTop = 0
      setSameWidths()
    }
  })

  function renderSettings (settings, attachEvents = false) {
    document.querySelector('#checkNewVersion').closest('div').classList.toggle('hidden', settings.disableAppUpdateFeatures)
    if (!settings.disableAppUpdateFeatures && !versionCheckStarted) {
      versionCheckStarted = true
      const label = document.querySelector('.latest-version')
      versionChecker.latest()
        .then(version => { label.textContent = version ? version.replace('v', '') : 'N/A' })
        .catch(exception => {
          console.error(exception)
          label.textContent = 'N/A'
        })
    }
    document.querySelectorAll('[data-strict-mode]').forEach(element => {
      element.classList.toggle('hidden', settings.hideStrictModePreferences)
    })
    document.querySelectorAll('[data-preferences-file]').forEach(element => {
      element.classList.toggle('hidden', settings.hidePreferencesFileLocation)
    })
    const message = document.querySelector('.custom-message')
    message.textContent = settings.customPreferencesMessage
    message.classList.toggle('hidden', !settings.customPreferencesMessage)

    document.querySelectorAll('input[type="checkbox"]:not([data-schedule-day])').forEach(checkbox => {
      const isNegative = checkbox.classList.contains('negative')
      checkbox.checked = isNegative ? !settings[checkbox.value] : settings[checkbox.value]
      if (attachEvents) {
        checkbox.onchange = async (event) => {
          await window.settings.saveSetting(checkbox.value,
            isNegative ? !checkbox.checked : checkbox.checked)
          if (checkbox.value.startsWith('disabledSchedule') || checkbox.value.startsWith('disabledSlot')) {
            await refreshScheduleStatus()
          }
        }
      }
    })

    const activeDays = Array.isArray(settings.disabledScheduleDays) ? settings.disabledScheduleDays.map(Number) : [1, 2, 3, 4, 5, 6, 7]
    document.querySelectorAll('input[data-schedule-day]').forEach(dayCheckbox => {
      const dayNum = Number(dayCheckbox.dataset.scheduleDay)
      dayCheckbox.checked = activeDays.includes(dayNum)
      if (attachEvents) {
        dayCheckbox.onchange = async () => {
          const selectedDays = Array.from(document.querySelectorAll('input[data-schedule-day]:checked'))
            .map(el => Number(el.dataset.scheduleDay))
            .sort((a, b) => a - b)
          await window.settings.saveSetting('disabledScheduleDays', selectedDays)
          await refreshScheduleStatus()
        }
      }
    })

    ;['disabledSlot1Start', 'disabledSlot1End', 'disabledSlot2Start', 'disabledSlot2End'].forEach(timeId => {
      const timeEl = document.querySelector(`#${timeId}`)
      if (timeEl) {
        timeEl.value = settings[timeId] || '09:00'
        if (attachEvents) {
          timeEl.onchange = async () => {
            if (timeEl.value) {
              await window.settings.saveSetting(timeId, timeEl.value)
              await refreshScheduleStatus()
            }
          }
        }
      }
    })

    const quotesList = normalizeQuotes(Array.isArray(settings.quotes) ? settings.quotes : [])
    const quotesTextarea = document.querySelector('#quotesTextarea')
    if (quotesTextarea) {
      quotesTextarea.value = quotesList.join('\n')
    }
    updateQuotesCountBadge(quotesList.length)
    window.i18next.t('preferences.quotes.addPlaceholder').then(placeholder => {
      const inputEl = document.querySelector('#newQuoteInput')
      if (inputEl) inputEl.placeholder = placeholder
    })
    refreshScheduleStatus()

    document.querySelectorAll('input[type="radio"]').forEach(radio => {
      let value
      switch (radio.value) {
        case 'true':
          value = true
          break
        case 'false':
          value = false
          break
        default:
          value = radio.value
      }
      const savedValue = settings[radio.name]
      radio.checked = radio.name === 'longBreakColor'
        ? savedValue.toUpperCase() === value
        : savedValue === value
      if (attachEvents) {
        radio.onchange = (event) => {
          window.settings.saveSetting(radio.name, value)
        }
      }
    })

    document.querySelector('#language').value = settings.language
    if (attachEvents) {
      document.querySelector('#language').onchange = (event) => {
        window.settings.saveSetting('language', event.target.value)
      }
    }

    document.querySelector('#trayIconStyle').value = settings.trayIconStyle
    if (attachEvents) {
      document.querySelector('#trayIconStyle').onchange = (event) => {
        window.settings.saveSetting('trayIconStyle', event.target.value)
      }
    }

    document.querySelectorAll('input[type="range"]').forEach(async range => {
      const divisor = range.dataset.divisor
      const output = range.closest('div').querySelector('output')
      range.value = settings[range.name] / divisor
      const unit = output.dataset.unit
      output.innerHTML = await window.utils.formatUnitAndValue(unit, range.value)
      document.querySelector('#longBreakEvery').closest('div').querySelector('output')
        .innerHTML = await window.i18next.t('utils.minutes', { count: parseInt(longBreakIntervalMinutes()) })
      if (attachEvents) {
        range.onchange = async event => {
          output.innerHTML = await window.utils.formatUnitAndValue(unit, range.value)
          document.querySelector('#longBreakEvery').closest('div').querySelector('output')
            .innerHTML = await window.i18next.t('utils.minutes', { count: parseInt(longBreakIntervalMinutes()) })
          window.settings.saveSetting(range.name, range.value * divisor)
        }
        range.oninput = async event => {
          output.innerHTML = await window.utils.formatUnitAndValue(unit, range.value)
          document.querySelector('#longBreakEvery').closest('div').querySelector('output')
            .innerHTML = await window.i18next.t('utils.minutes', { count: parseInt(longBreakIntervalMinutes()) })
        }
      }
    })

    new HtmlTranslate(document).translate()
    setSameWidths()
  }

  document.querySelectorAll('.sounds .sound-preview').forEach(preview => {
    preview.onclick = () =>
      window.stretchly.playSound(preview.closest('.sounds').querySelector('input').value)
  })

  document.querySelectorAll('.enabletype').forEach((element) => {
    element.onclick = async (event) => {
      const enabletypeChecked = document.querySelectorAll('.enabletype:checked')
      if (enabletypeChecked.length === 0) {
        element.checked = true
        window.settings.saveSetting(element.value, element.checked)
        window.alert(await window.i18next.t('preferences.schedule.cantDisableBoth'))
      }
    }
  })

  document.querySelector('#restoreDefaultsBtn').onclick = () => {
    window.stretchly.restoreDefaults()
  }

  document.querySelectorAll('.about a').forEach((item) => {
    item.onclick = (event) => {
      event.preventDefault()
      if (event.target.classList.contains('file')) {
        window.electronApi.openPath(event.target.textContent)
      } else {
        window.electronApi.openExternal(event.target.href)
      }
    }
  })

  async function updateQuotesCountBadge (count) {
    const badge = document.querySelector('#quotesCountBadge')
    if (badge) {
      badge.textContent = await window.i18next.t('preferences.quotes.countBadge', { count })
    }
  }

  function showQuotesToast () {
    const toast = document.querySelector('#quotesSavedToast')
    if (!toast) return
    toast.classList.remove('hidden')
    clearTimeout(toast._hideTimer)
    toast._hideTimer = setTimeout(() => {
      toast.classList.add('hidden')
    }, 1800)
  }

  async function refreshScheduleStatus () {
    const banner = document.querySelector('#scheduleStatusBanner')
    if (!banner || !window.stretchly.getScheduleStatus) return
    const info = await window.stretchly.getScheduleStatus()
    banner.classList.remove('is-active', 'is-paused', 'is-override', 'is-disabled')
    if (!info.scheduleEnabled) {
      banner.classList.add('is-disabled')
      banner.textContent = await window.i18next.t('preferences.activeHours.statusDisabled')
    } else if (info.isSchedulePaused) {
      banner.classList.add('is-paused')
      banner.textContent = info.statusText || await window.i18next.t('preferences.activeHours.statusInactive')
    } else if (info.tempOverride) {
      banner.classList.add('is-override')
      banner.textContent = await window.i18next.t('preferences.activeHours.statusOverride')
    } else {
      banner.classList.add('is-active')
      banner.textContent = await window.i18next.t('preferences.activeHours.statusActive')
    }
  }

  async function handleAddNewQuote () {
    const inputEl = document.querySelector('#newQuoteInput')
    const textarea = document.querySelector('#quotesTextarea')
    if (!inputEl || !textarea) return
    const incoming = normalizeQuotes(inputEl.value)
    if (incoming.length === 0) return
    const current = normalizeQuotes(textarea.value)
    const merged = normalizeQuotes([...incoming, ...current])
    textarea.value = merged.join('\n')
    inputEl.value = ''
    await window.settings.saveSetting('quotes', merged)
    await updateQuotesCountBadge(merged.length)
    showQuotesToast()
  }

  document.querySelector('#addQuoteBtn').onclick = handleAddNewQuote
  document.querySelector('#newQuoteInput').addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.isComposing && !event.shiftKey) {
      event.preventDefault()
      handleAddNewQuote()
    }
  })

  document.querySelector('#saveQuotesBtn').onclick = async () => {
    const textarea = document.querySelector('#quotesTextarea')
    const normalized = normalizeQuotes(textarea.value)
    textarea.value = normalized.join('\n')
    await window.settings.saveSetting('quotes', normalized)
    await updateQuotesCountBadge(normalized.length)
    showQuotesToast()
  }

  document.querySelector('#resetQuotesBtn').onclick = async () => {
    const confirmed = window.confirm(await window.i18next.t('preferences.quotes.resetConfirm'))
    if (!confirmed) return
    const defaults = await window.stretchly.resetDefaultQuotes()
    const normalized = normalizeQuotes(defaults)
    document.querySelector('#quotesTextarea').value = normalized.join('\n')
    await updateQuotesCountBadge(normalized.length)
    showQuotesToast()
  }

  const initialSettings = await window.settings.currentSettings()
  renderSettings(initialSettings, true)
  window.settings.onRenderSettings(renderSettings)

  document.querySelector('.version').innerHTML = await window.stretchly.getVersion()

  function longBreakIntervalMinutes () {
    const miniBreakInterval = document.querySelector('#miniBreakEvery').value * 1
    const longBreakInterval = document.querySelector('#longBreakEvery').value * 1
    return miniBreakInterval * (longBreakInterval + 1)
  }
}
