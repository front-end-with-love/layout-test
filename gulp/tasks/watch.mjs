export default function watch() {
  const $ = globalThis.$

  $.gulp.task('watch', function () {
    $.gulp.watch(
      ['src/tpls/**/*.html', 'src/blocks/**/{,*/}*.html'],
      $.gulp.series('html')
    )

    $.gulp.watch(
      [
        'src/static/sass/**/{,*/}*.{scss,sass}',
        'src/blocks/**/{,*/}*.{scss,sass}',
        'src/app-project.scss',
      ],
      $.gulp.series('sass')
    )

    $.gulp.watch(
      ['src/static/libs/**/{,*/}*.js'],
      $.gulp.series(['scripts-base'])
    )

    $.gulp.watch(
      ['src/blocks/**/{,*/}*.js', 'src/app-project-run.js'],
      $.gulp.series(['scripts-run'])
    )

    $.gulp.watch(
      'src/static/img/unoptimized/**/*.{png,jpeg,JPEG,jpg,JPG}',
      $.gulp.series('img:changed')
    )

    $.gulp.watch('src/static/img/**/{,*/}*.svg', $.gulp.series('img:svg'))
    $.gulp.watch('src/static/img/**/{,*/}*.gif', $.gulp.series('img:gif'))
    $.gulp.watch(
      'src/static/img/favicon/favicon.ico',
      $.gulp.series('img:favicon')
    )

    $.gulp.watch(
      'src/static/fonts/**/{,*/}*.{woff,truetype,opentype,svg,otf,ttf}',
      $.gulp.series('fonts')
    )

    $.gulp.watch(
      'src/static/video/**/*.{mp4,webm,avi}',
      $.gulp.series('copy:video')
    )

    $.gulp.watch(
      'src/static/files/**/*.{rtf,pdf,zip}',
      $.gulp.series('copy:files')
    )

    $.gulp.watch(
      'src/static/audio/**/*.{mp3,wav,ogg,m4a}',
      $.gulp.series('copy:audio')
    )
  })
}
