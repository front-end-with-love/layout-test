export default function serve() {
  const $ = globalThis.$

  $.gulp.task('serve', function () {
    $.bs.init({
      server: {
        baseDir: './' + ($.buildDir || 'build'),
        index: 'index.html',
      },
    })
  })
}
