import { h } from 'vue';
import { useRouter, withBase } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import HomeFooter from './HomeFooter.vue';
import LazyMermaid from './LazyMermaid.vue';
import './style.css';

const useNavGroupClick = () => {
    const router = useRouter();
    return (event) => {
        // Leave keyboard activation and mobile disclosure buttons to VitePress.
        if (event.detail === 0) {
            return;
        }
        const button = event.target.closest?.('.VPNavBarMenuGroup > .button');
        const link = button?.parentElement.querySelector('.menu a[href]');
        if (link) {
            event.preventDefault();
            event.stopPropagation();
            return router.go(link.href);
        }
    };
};

export default {
    extends: DefaultTheme,
    enhanceApp({ app }) {
        app.component('ReportMermaid', LazyMermaid);
    },
    Layout: () => h(DefaultTheme.Layout, {
        onClickCapture: useNavGroupClick()
    }, {
        'layout-bottom': () => h(HomeFooter),
        'home-hero-image': () => h('div', {
            class: 'product-logos'
        }, [
            h('img', {
                src: withBase('/monocart.svg'), alt: 'Monocart'
            }),
            h('span', {
                'aria-hidden': true
            }, '×'),
            // Original Playwright logo from playwright-core/lib/vite/traceViewer.
            h('img', {
                src: withBase('/playwright.svg'), alt: 'Playwright'
            })
        ])
    })
};
