export default function fonts() {
  const $ = globalThis.$

  $.gulp.task('fonts', function () {
    return (
      $.gulp
        .src('src/static/fonts/**/*.{eot,svg,ttf,woff,woff2}')
        .pipe(
          $.gulp.dest(function () {
            return ($.buildDir || 'build') + '/fonts/'
          })
        )
    )
  })
}
