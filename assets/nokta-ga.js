/*
 * Nokta Ayakkabıcılık – Google Analytics 4 (G-N8YSLF1FX2)
 * - Yerel test adreslerinde yüklenmez.
 * - Yalnızca ziyaretçi analiz çerezlerine izin verdiyse yüklenir (tercihi consent.js saklar).
 * - Shopier'e giden "Satın Al" tıklamaları ve Instagram tıklamaları olay olarak gönderilir.
 */
(function (w, d) {
    'use strict';
    var ID = 'G-N8YSLF1FX2';
    var h = w.location.hostname || '';
    var local = w.location.protocol === 'file:' || h === '' || h === 'localhost' || h === '::1' || h === '[::1]' ||
        /\.localhost$/.test(h) || /\.local$/.test(h) || /^127\./.test(h) || /^10\./.test(h) ||
        /^192\.168\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h);
    if (local) return;

    function allowed() {
        var v = null;
        try { v = w.localStorage.getItem('nokta-consent'); } catch (e) {}
        return v === 'granted' || v === 'analytics';
    }

    function load() {
    if (w.__noktaGA) return;
    w.__noktaGA = true;

    w.dataLayer = w.dataLayer || [];
    function gtag() { w.dataLayer.push(arguments); }
    w.gtag = w.gtag || gtag;
    w.gtag('js', new Date());
    w.gtag('config', ID);

    var s = d.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    (d.head || d.documentElement).appendChild(s);

    d.addEventListener('click', function (event) {
        var a = event.target && event.target.closest && event.target.closest('a[href]');
        if (!a) return;
        var href = a.href || '';
        if (/shopier\.com/i.test(href)) {
            w.gtag('event', 'satin_al_tikla', {
                link_url: href,
                link_text: (a.innerText || '').trim().slice(0, 60),
                page_path: w.location.pathname
            });
        } else if (/instagram\.com/i.test(href)) {
            w.gtag('event', 'instagram_tikla', { link_url: href, page_path: w.location.pathname });
        }
    }, true);
    }

    w.NoktaGA = { load: load };
    if (allowed()) load();
})(window, document);
