import tinify from 'gulp-tinypng-compress'
import path from 'node:path'
import newer from 'gulp-newer'
import plumber from 'gulp-plumber'
import fs from 'node:fs'
import crypto from 'node:crypto'
import gulpFilterModule from 'gulp-filter'

const gulpFilter = gulpFilterModule.default ?? gulpFilterModule

// Error handler
function handleError(err) {
  console.error('Image processing error:', err.message)
  this.emit('end')
}

// Helper function to check if file should be excluded
function shouldExclude(filePath, excludePatterns) {
  if (!excludePatterns || excludePatterns.length === 0) return false

  // Determine relative path based on whether file is in unoptimized/ or optimized/
  let relativePath
  if (filePath.includes('/optimized/')) {
    // For files in optimized/, get path relative to optimized/ folder
    relativePath = path.relative(
      path.resolve('src/static/img/optimized'),
      filePath
    )
  } else {
    // For files in unoptimized/, get path relative to unoptimized/ folder
    relativePath = path.relative('src/static/img/unoptimized', filePath)
  }

  return excludePatterns.some((pattern) => {
    // Convert glob pattern to regex
    const regexPattern = pattern
      .replace(/\*\*/g, '.*') // ** matches any path
      .replace(/\*/g, '[^/]*') // * matches any filename
      .replace(/\./g, '\\.') // Escape dots

    const regex = new RegExp(`^${regexPattern}$`)
    return regex.test(relativePath)
  })
}

// Helper function to create filter for excluding files
function createExcludeFilter(excludePatterns) {
  return gulpFilter(
    (file) => {
      const shouldSkip = shouldExclude(file.path, excludePatterns)
      if (shouldSkip) {
        // Get relative path for logging (works for both unoptimized/ and optimized/)
        let relativePath
        if (file.path.includes('/optimized/')) {
          relativePath = path.relative(
            path.resolve('src/static/img/optimized'),
            file.path
          )
        } else {
          relativePath = path.relative('src/static/img/unoptimized', file.path)
        }
        console.log(`Excluding from optimization: ${relativePath}`)
      }
      return !shouldSkip // Filter returns true for files to process
    },
    { restore: true }
  )
}

export default function img() {
  const $ = globalThis.$
  const config = {
    source: 'src/static/img/unoptimized/**/*.{png,jpeg,JPEG,jpg,JPG,webp}',
    optimized: 'src/static/img/optimized/',
    build: function () {
      return ($.buildDir || 'build') + '/img/'
    },
    tinypngKey: process.env.TINYPNG_API_KEY || 'PGSNqMJsZhhC8Bb78Hd5FxgFF7Kmx44r',
    sigFile: 'src/static/img/.tinypng-sigs',
    exclude: [],
  }

  // Task for copying excluded files as-is (without optimization/WebP conversion)
  // This task copies files from unoptimized/ to optimized/ without any processing
  $.gulp.task('img:copy:excluded', function () {
    if (!config.exclude || config.exclude.length === 0) {
      return Promise.resolve()
    }

    console.log('Copying excluded images as-is...')
    // Get all files and filter to only excluded ones
    const excludeFilter = gulpFilter(
      (file) => {
        const shouldSkip = shouldExclude(file.path, config.exclude)
        if (shouldSkip) {
          const relativePath = path.relative(
            'src/static/img/unoptimized',
            file.path
          )
          console.log(`  Copying excluded file: ${relativePath}`)
        }
        return shouldSkip // Filter returns true for excluded files to copy
      },
      { restore: true }
    )

    return $.gulp
      .src(config.source)
      .pipe(plumber(handleError))
      .pipe(excludeFilter) // Filter to only excluded files
      .pipe(newer(config.optimized)) // Only copy if newer or doesn't exist
      .pipe($.gulp.dest(config.optimized)) // Copy to optimized/ folder
      .pipe(excludeFilter.restore)
      .on('end', function () {
        console.log('Excluded images copied as-is!')
      })
  })

  // Task for copying files from unoptimized to optimized (preserves structure)
  // Excluded files are handled separately in img:copy:excluded
  // Only copies files that are newer than optimized versions
  // This prevents overwriting already optimized files with unoptimized versions
  $.gulp.task('img:copy', function () {
    console.log('Copying images from unoptimized to optimized...')
    const excludeFilter = createExcludeFilter(config.exclude)

    return (
      $.gulp
        .src(config.source)
        .pipe(plumber(handleError))
        .pipe(excludeFilter) // Filter out excluded files
        // Only copy files that don't exist in optimized/ or are newer than optimized version
        // This ensures we don't overwrite already optimized files
        .pipe(newer(config.optimized))
        .pipe($.gulp.dest(config.optimized))
        .pipe(excludeFilter.restore)
        .on('end', function () {
          console.log('Images copied to optimized folder!')
        })
    )
  })

  // Helper function to calculate MD5 hash of file (same as gulp-tinypng-compress uses)
  function calculateFileHash(filePath) {
    const fileBuffer = fs.readFileSync(filePath)
    const hashSum = crypto.createHash('md5')
    hashSum.update(fileBuffer)
    return hashSum.digest('hex')
  }

  // Helper function to load existing signatures from .tinypng-sigs file
  function loadSignatures() {
    try {
      if (fs.existsSync(config.sigFile)) {
        const content = fs.readFileSync(config.sigFile, 'utf8')
        return JSON.parse(content)
      }
    } catch (err) {
      console.warn('Error loading signatures file:', err.message)
    }
    return {}
  }

  // Helper function to save signatures to .tinypng-sigs file
  function saveSignatures(signatures) {
    try {
      const dir = path.dirname(config.sigFile)
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
      }
      fs.writeFileSync(config.sigFile, JSON.stringify(signatures, null, 2))
    } catch (err) {
      console.error('Error saving signatures file:', err.message)
    }
  }

  // Task to sync existing optimized images to .tinypng-sigs
  // Adds all optimized images to signatures file if they're not already there
  $.gulp.task('img:sync:sigs', function (done) {
    console.log('Syncing optimized images to .tinypng-sigs...')

    const signatures = loadSignatures()
    let updated = false

    // Get all optimized image files using recursive directory walk
    function findImageFiles(dir, fileList = []) {
      if (!fs.existsSync(dir)) {
        return fileList
      }
      const files = fs.readdirSync(dir, { withFileTypes: true })
      files.forEach((file) => {
        const filePath = path.join(dir, file.name)
        if (file.isDirectory()) {
          findImageFiles(filePath, fileList)
        } else if (/\.(png|jpe?g|JPG|JPEG)$/i.test(file.name)) {
          fileList.push(filePath)
        }
      })
      return fileList
    }

    const optimizedFiles = findImageFiles(config.optimized)

    optimizedFiles.forEach((filePath) => {
      // Check if file should be excluded
      if (shouldExclude(filePath, config.exclude)) {
        return
      }

      // Get relative path from optimized folder (same format as in .tinypng-sigs)
      const relativePath = path.relative(
        path.resolve(config.optimized),
        filePath
      )

      // Check if file is already in signatures
      if (!signatures[relativePath]) {
        // Calculate hash and add to signatures
        try {
          const hash = calculateFileHash(filePath)
          signatures[relativePath] = hash
          updated = true
          console.log(`  Added to signatures: ${relativePath}`)
        } catch (err) {
          console.error(`  Error processing ${relativePath}:`, err.message)
        }
      }
    })

    if (updated) {
      saveSignatures(signatures)
      console.log('Signatures file updated!')
    } else {
      console.log('All optimized images already in signatures file.')
    }

    done()
  })

  // Task for optimizing images in optimized folder with TinyPNG
  $.gulp.task('img:optimize', function () {
    console.log('Starting TinyPNG optimization for all images...')
    const excludeFilter = createExcludeFilter(config.exclude)

    return (
      $.gulp
        .src(`${config.optimized}**/*.{png,jpeg,JPEG,jpg,JPG}`)
        .pipe(plumber(handleError))
        .pipe(excludeFilter) // Filter out excluded files
        // gulp-tinypng-compress uses sigFile to automatically skip already optimized images
        // based on file content hash, so we don't need newer() check here
        .pipe(
          tinify({
            key: config.tinypngKey,
            sigFile: config.sigFile,
            log: true, // Enable logging to see what's happening
          })
        )
        .on('error', function (err) {
          console.error('TinyPNG error:', err.message)
          this.emit('end')
        })
        .pipe($.gulp.dest(config.optimized)) // Write optimized files back to optimized folder
        .pipe(excludeFilter.restore)
        .on('end', function () {
          console.log('TinyPNG optimization completed!')
        })
    )
  })

  // Task for copying ONLY CHANGED files from unoptimized to optimized
  $.gulp.task('img:copy:changed', function () {
    console.log('Copying changed images from unoptimized to optimized...')
    const excludeFilter = createExcludeFilter(config.exclude)

    return $.gulp
      .src(config.source)
      .pipe(plumber(handleError))
      .pipe(excludeFilter) // Filter out excluded files
      .pipe(newer(config.optimized)) // Only copy files that don't exist or are newer
      .pipe($.gulp.dest(config.optimized))
      .pipe(excludeFilter.restore)
      .on('end', function () {
        console.log('Changed images copied!')
      })
  })

  // Task for optimizing ONLY CHANGED images with TinyPNG
  $.gulp.task('img:optimize:changed:process', function () {
    console.log('Optimizing changed images with TinyPNG...')
    const excludeFilter = createExcludeFilter(config.exclude)

    return $.gulp
      .src(`${config.optimized}**/*.{png,jpeg,JPEG,jpg,JPG}`)
      .pipe(plumber(handleError))
      .pipe(excludeFilter) // Filter out excluded files
      .pipe(
        tinify({
          key: config.tinypngKey,
          sigFile: config.sigFile,
          log: false, // Disable to prevent notify errors
        })
      )
      .pipe($.gulp.dest(config.optimized))
      .pipe(excludeFilter.restore)
      .on('end', function () {
        console.log('Changed images optimized!')
      })
  })

  // Task for processing ONLY CHANGED files from unoptimized to optimized
  $.gulp.task(
    'img:optimize:changed',
    $.gulp.series('img:copy:changed', 'img:optimize:changed:process')
  )

  // Task for copying excluded files to build (as-is, without WebP conversion)
  $.gulp.task('img:copy:excluded:build', function () {
    if (!config.exclude || config.exclude.length === 0) {
      return Promise.resolve()
    }

    console.log('Copying excluded images to build (as-is)...')
    const excludeFilter = gulpFilter(
      (file) => {
        // Get relative path from optimized folder
        const relativePath = path.relative(
          path.resolve(config.optimized),
          file.path
        )
        // Reconstruct path as if it were in unoptimized folder
        const unoptimizedPath = path.resolve(
          'src/static/img/unoptimized',
          relativePath
        )
        return shouldExclude(unoptimizedPath, config.exclude)
      },
      { restore: true }
    )

    return $.gulp
      .src(
        `${config.optimized}**/*.{png,jpeg,JPEG,jpg,JPG,webp,svg,gif,avif,AVIF}`
      )
      .pipe(plumber(handleError))
      .pipe(excludeFilter)
      .pipe(newer(config.build()))
      .pipe($.gulp.dest(config.build()))
      .pipe(excludeFilter.restore)
      .on('end', function () {
        console.log('Excluded images copied to build!')
      })
  })

  // Task for converting optimized images to WebP
  $.gulp.task('img:webp', function () {
    console.log('Converting optimized images to WebP...')
    const excludeFilter = createExcludeFilter(config.exclude)

    return $.gulp
      .src(
        `${config.optimized}**/*.{png,jpeg,JPEG,jpg,JPG,tiff,webp,svg,gif,avif,AVIF}`,
        { base: config.optimized }
      )
      .pipe(plumber(handleError))
      .pipe(excludeFilter) // Filter out excluded files
      .pipe(newer(config.build())) // Only process files newer than build versions
      .pipe($.webp())
      .pipe($.gulp.dest(config.build()))
      .pipe(excludeFilter.restore)
      .on('end', function () {
        console.log('WebP conversion completed!')
        if ($.bs && $.bs.reload) {
          $.bs.reload()
        }
      })
  })

  // Main task: sync sigs -> copy excluded -> copy -> optimize -> convert to WebP -> copy excluded to build
  // This ensures images from unoptimized/ are processed correctly and all optimized images are in .tinypng-sigs
  $.gulp.task(
    'img',
    $.gulp.series(
      'img:sync:sigs', // Sync existing optimized images to .tinypng-sigs
      'img:copy:excluded', // Copy excluded files as-is
      'img:copy', // Copy files for optimization
      'img:optimize', // Optimize with TinyPNG (will add new files to .tinypng-sigs automatically)
      'img:webp', // Convert to WebP
      'img:copy:excluded:build' // Copy excluded files to build as-is
    )
  )

  // Task for processing ONLY CHANGED images (used in watch mode)
  // First optimizes changed unoptimized images, then converts to WebP
  $.gulp.task(
    'img:changed',
    $.gulp.series(
      'img:sync:sigs', // Sync existing optimized images to .tinypng-sigs
      'img:copy:excluded', // Copy excluded files as-is
      'img:optimize:changed', // Optimize changed files (will add new files to .tinypng-sigs automatically)
      'img:webp', // Convert to WebP
      'img:copy:excluded:build' // Copy excluded files to build as-is
    )
  )

  // Complete image processing pipeline (for manual use if needed)
  // Note: Use 'img' task instead, this is redundant (calls img:optimize twice)
  // $.gulp.task('img:full', $.gulp.series('img:optimize', 'img'))

  // Task for copying PNG icons: convert to WebP
  $.gulp.task('img:svg:png', function () {
    const excludeFilter = createExcludeFilter(config.exclude)
    const buildIconsPath = ($.buildDir || 'build') + '/img/icons/'

    return $.gulp
      .src('src/static/img/optimized/icons/**/*.png')
      .pipe(plumber(handleError))
      .pipe(excludeFilter)
      .pipe(newer(buildIconsPath))
      .pipe($.webp()) // Convert PNG to WebP
      .pipe($.gulp.dest(buildIconsPath))
  })

  // Task for copying SVG icons: copy as-is
  $.gulp.task('img:svg:svg', function () {
    const buildIconsPath = ($.buildDir || 'build') + '/img/icons/'

    return (
      $.gulp
        .src('src/static/img/unoptimized/icons/**/*.svg')
        .pipe(plumber(handleError))
        // Note: newer() is removed for SVG files to ensure they are always copied
        // This is because newer() may skip SVG files if WebP versions exist
        // Note: excludeFilter is not needed for SVG icons as they don't go through optimization
        .pipe($.gulp.dest(buildIconsPath))
    )
  })

  // Task for copying all SVG files (not just icons) preserving folder structure
  $.gulp.task('img:svg:all', function () {
    const buildImgPath = ($.buildDir || 'build') + '/img/'

    return (
      $.gulp
        .src('src/static/img/unoptimized/**/*.svg', {
          base: 'src/static/img/unoptimized',
        })
        .pipe(plumber(handleError))
        // Note: newer() is removed for SVG files to ensure they are always copied
        // This preserves folder structure (e.g., loader/2.svg -> build/img/loader/2.svg)
        .pipe($.gulp.dest(buildImgPath))
        .on('end', function () {
          console.log('All SVG files copied to build!')
        })
    )
  })

  // Main task: combine both PNG and SVG processing
  $.gulp.task(
    'img:svg',
    $.gulp.parallel('img:svg:png', 'img:svg:svg', 'img:svg:all')
  )

  // Task for copying GIF images to a separate folder
  $.gulp.task('img:gif', function () {
    return $.gulp
      .src('src/static/img/gif/**/*.gif') // Source: all GIF files from 'src/static/img/gif/' folder
      .pipe(
        $.gulp.dest(function () {
          return ($.buildDir || 'build') + '/img/gif/'
        })
      ) // Copy GIF files to build directory
  })

  // Task for copying favicon.ico to root build directory
  $.gulp.task('img:favicon', function () {
    return $.gulp
      .src('src/static/img/favicon/favicon.ico', {
        encoding: false,
        allowEmpty: true,
      })
      .pipe(
        $.gulp.dest(function () {
          return ($.buildDir || 'build') + '/'
        })
      )
      .on('end', $.bs.reload)
  })

  // Task for copying static image files that don't need conversion (excluding favicon)
  $.gulp.task('img:static', function () {
    return $.gulp
      .src(
        [
          'src/static/img/**/*.{ico,cur,ani}',
          '!src/static/img/favicon/favicon.ico',
        ],
        { encoding: false }
      ) // Source: all static image files except favicon
      .pipe(
        $.gulp.dest(function () {
          return ($.buildDir || 'build') + '/img/'
        })
      ) // Copy files to build directory preserving folder structure
      .on('end', $.bs.reload) // Reload browser after task completion
  })

  // Statistics task for monitoring (manual use: gulp img:stats)
  // Not used in build pipeline, but available for debugging
  $.gulp.task('img:stats', function (done) {
    console.log('\nImage Processing Statistics:')
    console.log('============================')

    const stats = {
      unoptimized: 0,
      optimized: 0,
      webp: 0,
    }

    // Count unoptimized files
    try {
      if (fs.existsSync('src/static/img/unoptimized')) {
        const unoptimizedFiles = fs
          .readdirSync('src/static/img/unoptimized', { recursive: true })
          .filter((file) => /\.(png|jpeg|jpg)$/i.test(file))
        stats.unoptimized = unoptimizedFiles.length
      }
    } catch (err) {
      console.error('Error counting unoptimized files:', err.message)
    }

    // Count optimized files
    try {
      if (fs.existsSync(config.optimized)) {
        const optimizedFiles = fs
          .readdirSync(config.optimized, { recursive: true })
          .filter((file) => /\.(png|jpeg|jpg)$/i.test(file))
        stats.optimized = optimizedFiles.length
      }
    } catch (err) {
      console.error('Error counting optimized files:', err.message)
    }

    // Count WebP files
    try {
      if (fs.existsSync(config.build)) {
        const webpFiles = fs
          .readdirSync(config.build, { recursive: true })
          .filter((file) => /\.webp$/i.test(file))
        stats.webp = webpFiles.length
      }
    } catch (err) {
      console.error('Error counting WebP files:', err.message)
    }

    console.log(`Unoptimized files: ${stats.unoptimized}`)
    console.log(`Optimized files:   ${stats.optimized}`)
    console.log(`WebP files:        ${stats.webp}`)
    console.log('============================\n')

    done()
  })

  // Cleanup task (manual use: gulp img:clean)
  // Not used in build pipeline, but available for manual cleanup
  $.gulp.task('img:clean', function () {
    console.log('Cleaning image directories...')
    return $.gulp
      .src([config.optimized + '**/*', config.build + '**/*'], {
        read: false,
        allowEmpty: true,
      })
      .pipe($.clean())
      .on('end', function () {
        console.log('Image directories cleaned!')
      })
  })
}
