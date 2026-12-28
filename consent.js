/*
 * Nokta Ayakkabıcılık – çerez izni
 * Google Analytics ve Meta Pixel, ziyaretçi izin vermeden YÜKLENMEZ (KVKK: önce rıza, sonra çerez).
 * localStorage 'nokta-consent': 'granted' (ikisi de) | 'analytics' | 'ads' | 'denied'
 * Tercih, "Çerez tercihleri" bağlantısıyla (data-consent-open) istendiği an değiştirilebilir.
 */
(function () {
    'use strict';
    var KEY = 'nokta-consent';
    var DATE_KEY = 'nokta-consent-date';
    var VALUES = ['granted', 'analytics', 'ads', 'denied'];

    function read() {
        try {
            var v = window.localStorage.getItem(KEY);
            return VALUES.indexOf(v) === -1 ? null : v;
        } catch (e) { return null; }
    }
    function write(value) {
        try {
            window.localStorage.setItem(KEY, value);
            window.localStorage.setItem(DATE_KEY, new Date().toISOString());
        } catch (e) { /* özel pencere vb. */ }
    }
    function hasAds(v) { return v === 'granted' || v === 'ads'; }
    function hasAnalytics(v) { return v === 'granted' || v === 'analytics'; }

    var pixelLoaded = false;
    function loadPixel() {
        // Yerel testte fbq boş bir işlevdir (queue yoktur); Pixel yüklenmez.
        if (pixelLoaded || !window.fbq || !window.fbq.queue) return;
        pixelLoaded = true;
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://connect.facebook.net/en_US/fbevents.js';
        document.head.appendChild(s);
    }
    function dropPixel() {
        var noop = function () {};
        noop.loaded = true;
        window.fbq = window._fbq = noop;
    }
    function clearCookies(pattern) {
        var host = window.location.hostname.replace(/^www\./, '');
        document.cookie.split(';').forEach(function (c) {
            var name = c.split('=')[0].trim();
            if (!pattern.test(name)) return;
            ['', '; domain=.' + host, '; domain=' + window.location.hostname].forEach(function (d) {
                document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
            });
        });
    }
    function apply(value) {
        if (hasAds(value)) loadPixel();
        else { dropPixel(); clearCookies(/^_fb[pc]$/); }
        if (hasAnalytics(value)) { if (window.NoktaGA) window.NoktaGA.load(); }
        else clearCookies(/^_ga(_|$)/);
    }

    var css = '' +
        '.nk-consent{position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;max-width:560px;margin:0 auto;' +
        'padding:16px 18px;border-radius:14px;background:#151515;color:#f5efe4;border:1px solid rgba(245,239,228,.18);' +
        'box-shadow:0 18px 44px rgba(0,0,0,.35);font:14px/1.5 "DM Sans",system-ui,sans-serif;text-align:left;box-sizing:border-box;}' +
        '.nk-consent[hidden],.nk-consent [hidden]{display:none!important;}' +
        '.nk-consent p{margin:0 0 12px;color:#e8e1d4;font-size:14px;line-height:1.5;}' +
        '.nk-consent a{color:#fff;text-decoration:underline;text-underline-offset:2px;}' +
        '.nk-consent label{display:flex;gap:10px;align-items:flex-start;margin:0 0 10px;color:#e8e1d4;cursor:pointer;}' +
        '.nk-consent input{margin:3px 0 0;flex:none;width:16px;height:16px;}' +
        '.nk-consent-actions{display:flex;gap:10px;flex-wrap:wrap;}' +
        '.nk-consent button{flex:1 1 120px;min-height:44px;padding:10px 14px;border-radius:10px;background:#f5efe4;color:#151515;' +
        'border:1px solid #f5efe4;font:600 14px "DM Sans",system-ui,sans-serif;cursor:pointer;}' +
        '.nk-consent button.nk-text{flex-basis:100%;min-height:32px;padding:4px;background:none;border:0;color:#e8e1d4;text-decoration:underline;font-weight:500;}' +
        '.nk-consent button:focus-visible{outline:2px solid #fff;outline-offset:2px;}' +
        '.legal-link-button{background:none;border:0;padding:0;margin:0;font:inherit;font-size:11px;color:var(--muted,#8a8073);cursor:pointer;text-decoration:none;}' +
        '.legal-link-button:hover{color:var(--accent,#c1291f);}' +
        '@media (min-width:700px){.nk-consent{left:20px;right:auto;bottom:20px;margin:0;}}';

    var box = null;
    var styled = false;

    function ensureStyle() {
        if (styled) return;
        styled = true;
        var style = document.createElement('style');
        style.textContent = css;
        document.head.appendChild(style);
    }

    function choose(value) {
        var before = read();
        write(value);
        box.hidden = true;
        apply(value);
        // Çalışan bir ölçüm aracı kapatıldıysa sayfayı yenile ki bellekten de çıksın.
        if ((hasAds(before) && !hasAds(value)) || (hasAnalytics(before) && !hasAnalytics(value))) window.location.reload();
    }

    function build() {
        if (box) return box;
        ensureStyle();
        box = document.createElement('div');
        box.className = 'nk-consent';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-label', 'Çerez tercihleri');
        box.hidden = true;
        // "Reddet" ve "Kabul et" bilerek aynı boyda ve renkte: tercihe yönlendirme yapılmaz.
        box.innerHTML =
            '<p>İzin verirsen site trafiğini Google Analytics, reklamlarımızı Meta Pixel çerezleriyle ölçeriz. ' +
            'İzin vermezsen ikisi de çalışmaz, site aynı şekilde kullanılır. <a href="/bilgilendirme.html#cerez">Çerez politikası</a></p>' +
            '<div data-nk-options hidden>' +
            '<label><input type="checkbox" data-nk-analytics><span>Analiz: Google Analytics (ziyaret sayısı, gezilen sayfalar)</span></label>' +
            '<label><input type="checkbox" data-nk-ads><span>Reklam: Meta Pixel (reklam ölçümü ve kişiselleştirme)</span></label>' +
            '</div>' +
            '<div class="nk-consent-actions">' +
            '<button type="button" data-nk="deny">Reddet</button>' +
            '<button type="button" data-nk="grant">Kabul et</button>' +
            '<button type="button" data-nk="save" hidden>Seçimi kaydet</button>' +
            '<button type="button" class="nk-text" data-nk="options">Tercihleri seç</button>' +
            '</div>';
        box.addEventListener('click', function (event) {
            var button = event.target.closest('button[data-nk]');
            if (!button) return;
            var action = button.getAttribute('data-nk');
            if (action === 'options') { showOptions(); return; }
            if (action === 'deny') { choose('denied'); return; }
            if (action === 'grant') { choose('granted'); return; }
            var a = box.querySelector('[data-nk-analytics]').checked;
            var m = box.querySelector('[data-nk-ads]').checked;
            choose(a && m ? 'granted' : a ? 'analytics' : m ? 'ads' : 'denied');
        });
        document.body.appendChild(box);
        return box;
    }
    function showOptions() {
        box.querySelector('[data-nk-options]').hidden = false;
        box.querySelector('[data-nk="save"]').hidden = false;
        box.querySelector('[data-nk="options"]').hidden = true;
    }

    function open() {
        build();
        var stored = read();
        box.querySelector('[data-nk-analytics]').checked = hasAnalytics(stored);
        box.querySelector('[data-nk-ads]').checked = hasAds(stored);
        if (stored) showOptions();
        box.hidden = false;
    }

    window.NoktaConsent = { open: open, get: read };

    document.addEventListener('click', function (event) {
        var trigger = event.target.closest && event.target.closest('[data-consent-open]');
        if (!trigger) return;
        event.preventDefault();
        open();
    });

    function start() {
        ensureStyle();
        var stored = read();
        if (stored) apply(stored);
        else {
            // Eski sürüm izinsiz çerez bırakıyordu; karar verilene kadar onları da temizle.
            clearCookies(/^(_fb[pc]|_ga(_.*)?)$/);
            open();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();
