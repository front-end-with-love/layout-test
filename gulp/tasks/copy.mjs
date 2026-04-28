export default function copy() {
  const $ = globalThis.$

  $.gulp.task('copy:video', function () {
    return $.gulp
      .src(['src/static/video/**/*.{mp4,webm,avi}'])
      .pipe(
        $.gulp.dest(function () {
          return ($.buildDir || 'build') + '/video/'
        })
      )
      .on('end', $.bs.reload)
  })

  $.gulp.task('copy:files', function () {
    return $.gulp
      .src(['src/static/files/**/*.{rtf,zip,pdf}'])
      .pipe(
        $.gulp.dest(function () {
          return ($.buildDir || 'build') + '/files/'
        })
      )
      .on('end', $.bs.reload)
  })

  $.gulp.task('copy:audio', function () {
    return $.gulp
      .src(['src/static/audio/**/*.{mp3,wav,ogg,m4a}'], {
        allowEmpty: true,
      })
      .pipe(
        $.gulp.dest(function () {
          return ($.buildDir || 'build') + '/audio/'
        })
      )
      .on('end', $.bs.reload)
  })
}
