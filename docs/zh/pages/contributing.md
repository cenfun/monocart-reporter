# 参与贡献

请使用 Node.js 24 和 npm。示例测试包含预期失败和重试，运行前需要安装 Playwright 浏览器。单独构建文档不需要先运行测试。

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

在 `docs/.vitepress/pages.mjs` 注册页面，同时维护 `docs/pages/` 和 `docs/zh/pages/`。完成演示测试和文档构建后，可运行 `npm run docs:site` 将报告和下载包加入 `.temp/site/`。

## 依赖项目
- UI Framework [Vue 3](https://github.com/vuejs/core)
- Lightweight UI Components [vine-ui](https://github.com/cenfun/vine-ui)
- High Performance Grid [turbogrid](https://github.com/cenfun/turbogrid)
- String compress/decompress [lz-utils](https://github.com/cenfun/lz-utils)
- Coverage Reporter [monocart-coverage-reports](https://github.com/cenfun/monocart-coverage-reports)
