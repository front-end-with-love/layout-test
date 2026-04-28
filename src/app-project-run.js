// Entry after vendor bundle: runs block init hooks once the DOM is ready (see block IIFEs).
document.addEventListener('DOMContentLoaded', function () {
  if (typeof window.initHeaderBlock === 'function') {
    window.initHeaderBlock()
  }

  if (typeof window.initCoverBlock === 'function') {
    window.initCoverBlock()
  }

  if (typeof window.initPlacingAnOrderBlock === 'function') {
    window.initPlacingAnOrderBlock()
  }
})
