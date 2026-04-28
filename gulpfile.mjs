import { join } from 'node:path'

import gulp from 'gulp'
import loadPlugins from 'gulp-load-plugins'
import browserSync from 'browser-sync'
import webp from 'gulp-webp'
import clean from 'gulp-clean'
import * as dartSass from 'sass'
import gulpSassFactory from 'gulp-sass'
import postcss from 'gulp-postcss'
import mergeRules from 'postcss-merge-rules'
import combineSelectors from 'postcss-combine-duplicated-selectors'
import sortMediaQueries from 'postcss-sort-media-queries'
import removeComments from 'postcss-discard-comments'
import cleanCSS from 'gulp-clean-css'
import uglify from 'gulp-uglify-es'
import replaceModule from 'gulp-replace'
import rename from 'gulp-rename'

// Static task registration (avoids top-level await so gulp-cli can load this file).
import registerHtml from './gulp/tasks/html.mjs'
import registerServe from './gulp/tasks/serve.mjs'
import registerCopy from './gulp/tasks/copy.mjs'
import registerSass from './gulp/tasks/sass.mjs'
import registerWatch from './gulp/tasks/watch.mjs'
import registerScript from './gulp/tasks/script.mjs'
import registerImg from './gulp/tasks/img.mjs'
import registerFonts from './gulp/tasks/fonts.mjs'
import registerPages from './gulp/tasks/pages.mjs'

const gp = loadPlugins({
  config: join(process.cwd(), 'package.json'),
})
const bs = browserSync.create()
const sassCompiler = gulpSassFactory(dartSass)

globalThis.$ = {
  gulp,
  gp,
  bs,
  webp,
  clean,
  sass: sassCompiler,
  postcss,
  mergeRules,
  combineSelectors,
  sortMediaQueries,
  removeComments,
  cleanCSS,
  uglify: uglify.default ?? uglify,
  replace: replaceModule.default ?? replaceModule,
  rename,
  buildDir: 'build',
}

registerHtml()
registerServe()
registerCopy()
registerSass()
registerWatch()
registerScript()
registerImg()
registerFonts()
registerPages()

const setBuildDir = (dir) =>
  function setDir(done) {
    globalThis.$.buildDir = dir
    done()
  }

const scriptsBundle = gulp.parallel('scripts-base', 'scripts-run')

const commonParallel = [
  'html',
  'img',
  'img:svg',
  'img:gif',
  'img:favicon',
  'img:static',
  'copy:video',
  'copy:files',
  'copy:audio',
  'fonts',
]

const buildModes = {
  local: {
    dir: 'build-local',
    styles: 'sass',
    scripts: scriptsBundle,
    post: gulp.parallel('watch', 'serve'),
  },
  dev: {
    dir: 'build-dev',
    styles: 'sass:min',
    scripts: scriptsBundle,
    post: null,
  },
}

function createBuildTask(modeConfig) {
  const modeParallel = [...commonParallel, modeConfig.styles, modeConfig.scripts]

  const pipeline = [setBuildDir(modeConfig.dir), gulp.parallel(...modeParallel)]

  if (modeConfig.post) {
    pipeline.push(modeConfig.post)
  }

  return gulp.series(...pipeline)
}

const localBuild = createBuildTask(buildModes.local)
const devBuildPlain = createBuildTask(buildModes.dev)

// Deployable build: same assets as local, then minify CSS/JS/HTML into build-dev (see gulp/tasks/pages.mjs).
const devBuild = gulp.series(
  devBuildPlain,
  gulp.parallel('css:pages', 'js:pages-base', 'js:pages-run'),
  'html:pages'
)

gulp.task('default', localBuild)
gulp.task('local', localBuild)
gulp.task('dev', devBuild)
