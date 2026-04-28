# Layout test

Gulp static front-end: **SCSS** (mobile-first, `breakpoint-sass`), **BEM** blocks with colocated HTML / SCSS / JS, and **two build modes** only.

Relative asset URLs (`./css/...`, `./js/...`) work on static hosting and in a subpath (e.g. GitHub Pages under a folder).

## Requirements

- Node.js 18+
- npm 9+

## Commands

| Command | Description |
| --- | --- |
| `npm install` | Install dependencies |
| `npm start` / `gulp` / `gulp local` | Development: output to `build-local/`, BrowserSync, file watch |
| `npm run dev` / `gulp dev` | Production folder: `build-dev/` with minified CSS, JS, and HTML (deploy this directory) |
| `npm run lint` | ESLint + Stylelint |
| `npm run format` | Prettier write |
| `npm run format:check` | Prettier check |

## Project layout

- `src/tpls/` — HTML entry files (`index.html` uses `@@include` for blocks).
- `src/blocks/<block>/` — `<block>.html`, `<block>.scss`, optional `<block>.js`.
- `src/app-project.scss` — style entry; register blocks with `@use 'blocks/...'`.
- `src/app-project-run.js` — runs after vendor JS; calls each block’s `init*` on `DOMContentLoaded`.
- `src/static/sass/` — global SCSS (variables, typography, form).
- Vendor scripts for `app-project-base.js`: list paths in [`gulp/tasks/script.mjs`](gulp/tasks/script.mjs) (`scripts-base` task), in load order.

`gsap` is listed in `package.json` for future animation work but is **not** concatenated into the vendor bundle until you add it there.

## Images and TinyPNG

PNG/JPG live under `src/static/img/unoptimized/`; the pipeline writes to `build-*/img/` (WebP where applicable). Set `TINYPNG_API_KEY` or use the project’s configured key in [`gulp/tasks/img.mjs`](gulp/tasks/img.mjs). Signatures: `src/static/img/.tinypng-sigs` (gitignored).

## Fonts

Fonts under `src/static/fonts/`; `@font-face` in [`src/static/sass/_typo.scss`](src/static/sass/_typo.scss) (or partials). Primary family token: [`src/static/sass/modules/variables/_typography.scss`](src/static/sass/modules/variables/_typography.scss).

## Deploy / GitHub Pages

1. Run `npm run dev`.
2. Upload the **contents** of `build-dev/` to your host (or the folder your Pages site serves).

## Local screenshots

Folder `visual-check/` is gitignored; keep manual screenshots there if you want.

## Cursor rules

Project AI rules: `.cursor/rules/`. Open this repo as the workspace root for them to apply.
