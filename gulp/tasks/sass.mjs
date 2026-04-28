// `sass` — local dev (sourcemaps). `sass:min` — gulp dev: strip CSS comments before cleanCSS in pages.mjs.
import path from 'node:path'

export default function sassTasks() {
  const $ = globalThis.$

  const sassOptions = {
    outputStyle: 'expanded',
    loadPaths: [path.join(process.cwd(), 'node_modules')],
    quietDeps: true,
    silenceDeprecations: ['import', 'global-builtin', 'if-function'],
  }

  $.gulp.task('sass', function () {
    return $.gulp
      .src('src/app-project.scss')
      .pipe($.gp.sourcemaps.init())
      .on(
        'error',
        $.gp.notify.onError({
          message: 'Error: <%= error.message %>',
          title: 'style',
        })
      )
      .pipe($.sass(sassOptions))
      .pipe(
        $.gp.autoprefixer({
          overrideBrowserslist: ['last 2 versions', 'Safari >= 14'],
        })
      )
      .pipe($.gp.rename('app-project.css'))
      .pipe($.gp.sourcemaps.write('./'))
      .pipe(
        $.gulp.dest(function () {
          return ($.buildDir || 'build') + '/css/'
        })
      )
      .on('end', $.bs.reload)
  })

  $.gulp.task('sass:min', function () {
    return $.gulp
      .src('src/app-project.scss')
      .on(
        'error',
        $.gp.notify.onError({
          message: 'Error: <%= error.message %>',
          title: 'style',
        })
      )
      .pipe($.sass(sassOptions))
      .pipe(
        $.gp.autoprefixer({
          overrideBrowserslist: ['last 2 versions', 'Safari >= 14'],
        })
      )
      .pipe(
        $.gp.postcss([
          $.removeComments({
            removeAll: true,
          }),
        ])
      )
      .pipe($.gp.rename('app-project.css'))
      .pipe(
        $.gulp.dest(function () {
          return ($.buildDir || 'build') + '/css/'
        })
      )
      .on('end', $.bs.reload)
  })
}
