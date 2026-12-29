# Contributing

Use Node.js 24 and npm. Demo tests require Playwright browsers and include intentional failures and retries. Building the docs alone does not require running tests.

```sh
# Node.js 24.15.0+ recommended for development and building
npm install

npm run build
npm run test

npm run dev         # App (default)
npm run dev-app     # App
npm run dev-network # Network

# Optional: regenerate assets/og-image.png (requires Playwright Chromium)
npm run docs-og-image

# VitePress
npm run docs:dev
npm run docs
npm run docs:preview
```

Register pages in `docs/.vitepress/pages.mjs` and update both `docs/pages/` and `docs/zh/pages/`. After generating the demo and building docs, run `npm run docs:site` to add the report and download to `.temp/site/`.

## Dependencies
- UI Framework [Vue 3](https://github.com/vuejs/core)
- Lightweight UI Components [vine-ui](https://github.com/cenfun/vine-ui)
- High Performance Grid [turbogrid](https://github.com/cenfun/turbogrid)
- String compress/decompress [lz-utils](https://github.com/cenfun/lz-utils)
- Coverage Reporter [monocart-coverage-reports](https://github.com/cenfun/monocart-coverage-reports)
