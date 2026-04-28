const js = require('@eslint/js')
const globals = require('globals')

module.exports = [
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: {
        ...globals.browser,
      },
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^$' }],
      camelcase: ['error', { properties: 'never', ignoreDestructuring: false }],
      'no-underscore-dangle': ['error', { allow: ['_niceSelect'] }],
    },
  },
  {
    ignores: ['build-local/**', 'build-dev/**', 'node_modules/**'],
  },
  {
    files: ['gulp/**/*.mjs', 'gulpfile.mjs'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.node,
      },
    },
  },
]
