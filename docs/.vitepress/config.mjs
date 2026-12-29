import { copyFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitepress';
import { createCounterHead } from './counter.mjs';
import { mermaidMarkdown } from './mermaid.mjs';
import { groups } from './pages.mjs';
import { typeDeclarations, typeDeclarationsReload } from './type-declarations.mjs';

const repository = 'https://github.com/cenfun/monocart-reporter';
const base = '/monocart-reporter/';
const site = `https://cenfun.github.io${base}`;
const logo = `data:image/svg+xml;base64,${readFileSync(new URL('../public/monocart.svg', import.meta.url)).toString('base64')}`;

const locale = (zh) => {
    const label = (en, cn) => (zh ? cn : en);
    const prefix = label('/pages/', '/zh/pages/');
    const sidebar = groups.map(([en, cn, pages]) => ({
        text: label(en, cn),
        collapsed: false,
        items: pages.map(([slug, title, translation]) => ({
            text: label(title, translation),
            link: prefix + slug
        }))
    }));
    return {
        label: label('English', '简体中文'),
        lang: label('en-US', 'zh-CN'),
        description: label('Interactive Playwright test reports with custom columns, code coverage, network analysis and shard merging.', '可定制的 Playwright 交互式测试报告，支持代码覆盖率、网络分析和分片合并。'),
        themeConfig: {
            sidebar,
            nav: sidebar.map(({ text, items }) => ({
                text, items
            })),
            outline: {
                level: [2, 3], label: label('On this page', '本页目录')
            },
            docFooter: {
                prev: label('Previous page', '上一页'), next: label('Next page', '下一页')
            },
            sidebarMenuLabel: label('Menu', '菜单'),
            returnToTopLabel: label('Return to top', '返回顶部'),
            editLink: {
                pattern: `${repository}/edit/main/docs/:path`,
                text: label('Edit this page on GitHub', '在 GitHub 上编辑此页')
            }
        }
    };
};

export default defineConfig({
    title: 'Monocart Reporter',
    base,
    markdown: {
        config(md) {
            md.use(mermaidMarkdown);
            md.use(typeDeclarations);
        }
    },
    vite: {
        plugins: [typeDeclarationsReload()]
    },
    outDir: '../.temp/site',
    cacheDir: '../.temp/vitepress-cache',
    locales: {
        root: locale(false), zh: locale(true)
    },
    sitemap: {
        hostname: site
    },
    async buildEnd({ outDir }) {
        await copyFile(new URL('../../assets/og-image.png', import.meta.url), `${outDir}/og-image.png`);
    },
    head: [
        createCounterHead(site),
        ['link', {
            rel: 'icon', href: logo
        }],
        ['meta', {
            property: 'og:image', content: `${site}og-image.png`
        }],
        ['meta', {
            name: 'twitter:card', content: 'summary_large_image'
        }],
        // Only old report routes use a hash beginning with a slash.
        ['script', {}, `if (['${base}', '${base}index.html'].includes(location.pathname) && location.hash.startsWith('#/')) {
            location.replace('${base}report/' + location.search + location.hash);
        }`]
    ],
    themeConfig: {
        logo,
        socialLinks: [{
            icon: 'github', link: repository
        }],
        search: {
            provider: 'local',
            options: {
                locales: {
                    zh: {
                        translations: {
                            button: {
                                buttonText: '搜索', buttonAriaLabel: '搜索文档'
                            },
                            modal: {
                                noResultsText: '未找到相关结果',
                                resetButtonTitle: '清空搜索',
                                footer: {
                                    selectText: '选择', navigateText: '切换', closeText: '关闭'
                                }
                            }
                        }
                    }
                }
            }
        }
    }
});
