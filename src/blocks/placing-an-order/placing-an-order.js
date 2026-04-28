// Order form block: NiceSelect wrapper, client-side validation markers, range UI, attachment allowlist.
;(function () {
  const defaultSystemPlaceholder = 'Выберите тип системы'

  const allowedAttachmentExtensions = new Set([
    'jpg',
    'jpeg',
    'png',
    'gif',
    'webp',
    'bmp',
    'svg',
    'pdf',
    'doc',
    'docx',
    'xls',
    'xlsx',
    'ppt',
    'pptx',
    'txt',
    'rtf',
    'odt',
    'ods',
  ])

  const allowedAttachmentMimeTypes = new Set([
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/bmp',
    'image/svg+xml',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain',
    'application/rtf',
    'application/vnd.oasis.opendocument.text',
    'application/vnd.oasis.opendocument.spreadsheet',
  ])

  const getFileExtension = (fileName) => {
    const dot = fileName.lastIndexOf('.')
    if (dot < 0 || dot === fileName.length - 1) return ''
    return fileName.slice(dot + 1).toLowerCase()
  }

  const isAllowedAttachment = (file) => {
    const ext = getFileExtension(file.name || '')
    if (ext && allowedAttachmentExtensions.has(ext)) return true
    const mime = (file.type || '').toLowerCase().split(';')[0].trim()
    return Boolean(mime && allowedAttachmentMimeTypes.has(mime))
  }

  const toPercent = (value) => {
    const numericValue = Number(value)
    if (Number.isNaN(numericValue)) return 0
    return Math.min(100, Math.max(0, numericValue))
  }

  const fieldErrorClass = 'placing-an-order__field--error'

  const initPlacingAnOrder = () => {
    const block = document.querySelector('.placing-an-order')
    if (!block || block.dataset.initialized === 'true') return

    requestAnimationFrame(() => {
      block.classList.add('placing-an-order--animated')
    })

    const systemSelect = block.querySelector('#pao-system')
    if (systemSelect && window.NiceSelect && !systemSelect._niceSelect) {
      window.NiceSelect.bind(systemSelect, {
        searchable: false,
        placeholder: defaultSystemPlaceholder,
        hideSelect: false,
      })
      if (systemSelect._niceSelect && systemSelect.value === '') {
        systemSelect._niceSelect.clear()
      }
    }

    const form = block.querySelector('.placing-an-order__form')
    const emailInput = block.querySelector('input[name="email"]')
    const systemField = systemSelect?.closest('.placing-an-order__field')
    const emailField = emailInput?.closest('.placing-an-order__field')

    const isSystemValid = () => Boolean(systemSelect && systemSelect.value !== '')
    const isEmailValid = () =>
      Boolean(emailInput && emailInput.value.trim() !== '' && emailInput.checkValidity())

    if (form && systemSelect && systemField) {
      form.addEventListener('submit', (event) => {
        event.preventDefault()
        if (!isSystemValid()) {
          systemField.classList.add(fieldErrorClass)
        } else {
          systemField.classList.remove(fieldErrorClass)
        }
        if (emailField) {
          if (!isEmailValid()) {
            emailField.classList.add(fieldErrorClass)
          } else {
            emailField.classList.remove(fieldErrorClass)
          }
        }
      })

      systemSelect.addEventListener('change', () => {
        if (isSystemValid()) systemField.classList.remove(fieldErrorClass)
      })
    }

    if (emailInput && emailField) {
      emailInput.addEventListener('input', () => {
        if (isEmailValid()) emailField.classList.remove(fieldErrorClass)
      })
    }

    const rangeInput = block.querySelector('.placing-an-order__range')
    const progressBar = block.querySelector('.placing-an-order__progress')
    const percentLabel = block.querySelector('.placing-an-order__progress-value')
    if (!rangeInput || !progressBar || !percentLabel) {
      block.dataset.initialized = 'true'
      return
    }

    const updateRangeUi = () => {
      const percent = toPercent(rangeInput.value)
      progressBar.style.setProperty('--range-progress', `${percent}%`)
      percentLabel.textContent = `${percent} %`
    }

    rangeInput.addEventListener('input', updateRangeUi)
    updateRangeUi()

    const fileInput = block.querySelector('#pao-file')
    const fileWrap = block.querySelector('.placing-an-order__file')
    const fileNameEl = block.querySelector('.placing-an-order__file-name')
    if (fileInput && fileWrap && fileNameEl) {
      const clearFileUi = () => {
        fileWrap.classList.remove('placing-an-order__file--attached')
        fileNameEl.textContent = ''
      }

      fileInput.addEventListener('change', () => {
        const file = fileInput.files && fileInput.files[0]
        if (!file) {
          clearFileUi()
          return
        }
        if (!isAllowedAttachment(file)) {
          fileInput.value = ''
          clearFileUi()
          return
        }
        fileNameEl.textContent = file.name
        fileWrap.classList.add('placing-an-order__file--attached')
      })
    }

    block.dataset.initialized = 'true'
  }

  window.initPlacingAnOrderBlock = initPlacingAnOrder
})()
