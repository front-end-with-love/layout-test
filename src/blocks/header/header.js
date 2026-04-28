// Header reveal: adds animation class on the next frame so transitions run from a clean layout.
;(function () {
  function initHeaderBlock() {
    const header = document.querySelector('.header')

    if (!header) {
      return
    }

    requestAnimationFrame(function () {
      header.classList.add('header--animated')
    })
  }

  window.initHeaderBlock = initHeaderBlock
})()
