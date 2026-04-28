export default function html() {
  const $ = globalThis.$

  $.gulp.task('html', function () {
    return $.gulp
      .src(['src/tpls/**/*.html'])
      .pipe(
        $.gp.fileInclude({
          prefix: '@@',
          basepath: '@file',
        })
      )
      .pipe($.replace(/([^>\s])\s*\n\s+/g, '$1 '))
      .pipe($.gulp.dest($.buildDir || 'build'))
      .on('end', $.bs.reload)
  })
}
