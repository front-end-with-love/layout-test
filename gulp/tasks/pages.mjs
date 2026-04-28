// Minification pass used at the end of `gulp dev` (not a separate public task).
import path from 'node:path'

export default function pages() {
  const $ = globalThis.$

  $.gulp.task('css:pages', function () {
    const dir = $.buildDir || 'build-dev'
    return $.gulp
      .src(path.join(dir, 'css', 'app-project.css'), { allowEmpty: false })
      .pipe($.cleanCSS({ level: 2 }))
      .pipe($.gulp.dest(path.join(dir, 'css')))
  })

  $.gulp.task('js:pages-base', function () {
    const dir = $.buildDir || 'build-dev'
    return $.gulp
      .src(path.join(dir, 'js', 'app-project-base.js'), { allowEmpty: true })
      .pipe($.uglify())
      .pipe($.gulp.dest(path.join(dir, 'js')))
  })

  $.gulp.task('js:pages-run', function () {
    const dir = $.buildDir || 'build-dev'
    return $.gulp
      .src(path.join(dir, 'js', 'app-project-run.js'), { allowEmpty: false })
      .pipe($.uglify())
      .pipe($.gulp.dest(path.join(dir, 'js')))
  })

  $.gulp.task('html:pages', function () {
    const dir = $.buildDir || 'build-dev'
    return $.gulp
      .src(path.join(dir, 'index.html'))
      .pipe(
        $.gp.htmlmin({
          collapseWhitespace: true,
          removeComments: true,
          minifyCSS: false,
          minifyJS: false,
        })
      )
      .pipe($.gulp.dest(dir))
  })
}
