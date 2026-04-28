// Cover block: same stagger pattern as the header
;(function () {
  function initCoverBlock() {
    const cover = document.querySelector('.cover')

    if (!cover) {
      return
    }

    requestAnimationFrame(function () {
      cover.classList.add('cover--animated')
    })
  }

  window.initCoverBlock = initCoverBlock
})()
