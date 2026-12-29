export const createCounterHead = (siteUrl) => ['script', {}, `
    (function(c, l, a, r, i, t, y) {
        const { origin, pathname } = c.location;
        if (!(origin + pathname).startsWith(${JSON.stringify(siteUrl)})) {
            return;
        }
        c[a] = c[a] || function() { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r);
        t.async = true;
        t.src = 'https://www.clarity.ms/tag/' + i;
        y = l.getElementsByTagName(r)[0];
        y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', '10019hu53xt');
`];
