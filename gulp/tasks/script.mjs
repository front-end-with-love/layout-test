import fs from 'node:fs'
import path from 'node:path'

export default function script() {
  const $ = globalThis.$

  $.gulp.task('scripts-base', function (done) {
    // Vendor bundle (load order). `gsap` stays in package.json for future use but is not bundled here yet.
    const files = [
      'node_modules/nice-select2/dist/js/nice-select2.js',
    ]

    if (files.length === 0) {
      const buildDir = ($.buildDir || 'build') + '/js/'
      const filePath = path.join(buildDir, 'app-project-base.js')

      if (!fs.existsSync(buildDir)) {
        fs.mkdirSync(buildDir, { recursive: true })
      }

      fs.writeFileSync(filePath, '/* vendor bundle placeholder */\n', 'utf8')

      $.bs.reload()
      done()
      return
    }

    return $.gulp
      .src(files, {
        allowEmpty: true,
      })
      .pipe($.gp.concat('app-project-base.js'))
      .pipe(
        $.gulp.dest(function () {
          return ($.buildDir || 'build') + '/js/'
        })
      )
      .on('end', $.bs.reload)
  })

  $.gulp.task('scripts-run', function () {
    return $.gulp
      .src(['src/blocks/**/{,*/}*.js', 'src/app-project-run.js'], {
        allowEmpty: true,
      })
      .pipe($.gp.concat('app-project-run.js'))
      .pipe(
        $.gulp.dest(function () {
          return ($.buildDir || 'build') + '/js/'
        })
      )
      .on('end', $.bs.reload)
  })

  $.gulp.task('scripts-min', function () {
    const buildDir = $.buildDir || 'build'
    return $.gulp
      .src(
        [
          buildDir + '/js/app-project-base.js',
          buildDir + '/js/app-project-run.js',
        ],
        {
          allowEmpty: true,
        }
      )
      .pipe($.gp.concat('app-project-min.js'))
      .pipe($.uglify())
      .pipe(
        $.gulp.dest(function () {
          return ($.buildDir || 'build') + '/js/'
        })
      )
  })
}
