/* Tailored Skydive: cookie consent for the Google tag (Google Ads + Google Analytics 4).
   UK GDPR / PECR: both set non-essential cookies, so neither may load until the visitor says yes.
   - No choice yet: the banner shows and nothing loads from Google.
   - "Accept": gtag.js loads (Consent Mode v2 set to granted) with Ads and GA4 on this and every later page.
   - "Reject": nothing loads. Rejecting is one click, same as accepting.
   - Any element with [data-cookie-settings] reopens the banner so people can change their mind.
   The choice is kept in localStorage (strictly necessary, so it needs no consent) and asked again after 12 months.
   Cloudflare Web Analytics sets no cookies and is not affected.
   Taps on WhatsApp links are also reported to Google Ads as a conversion and to GA4 as an event (only once the tag has loaded).
   The storage key was bumped to v2 when GA4 was added, so people who accepted "advertising cookies" before are asked again. */
(function () {
    'use strict';

    var ADS_ID = 'AW-18537124376';
    var GA_ID = 'G-98LZ3W7P7N';
    var KEY = 'ts-cookie-consent-v2';
    var MAX_AGE = 365 * 24 * 60 * 60 * 1000;

    // gtag stub: calls made before (or without) consent queue in dataLayer and are only sent if the tag loads.
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    gtag('consent', 'default', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'denied'
    });

    function readChoice() {
        try {
            var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
            if (saved && (saved.v === 'granted' || saved.v === 'denied') && Date.now() - saved.t < MAX_AGE) return saved.v;
        } catch (e) { /* storage blocked or corrupt: ask again */ }
        return null;
    }

    function saveChoice(v) {
        try { localStorage.setItem(KEY, JSON.stringify({ v: v, t: Date.now() })); } catch (e) { /* private mode: choice lasts this page only */ }
    }

    var loaded = false;
    function loadAds() {
        if (loaded) return;
        loaded = true;
        gtag('consent', 'update', {
            ad_storage: 'granted',
            ad_user_data: 'granted',
            ad_personalization: 'granted',
            analytics_storage: 'granted'
        });
        gtag('js', new Date());
        gtag('config', ADS_ID);
        gtag('config', GA_ID);
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ADS_ID;
        document.head.appendChild(s);
    }

    // When someone withdraws consent, clear the Google Ads cookies set on this domain.
    function clearAdsCookies() {
        var host = location.hostname.replace(/^www\./, '');
        document.cookie.split(';').forEach(function (c) {
            var name = c.split('=')[0].trim();
            if (!/^(_gcl_|_ga|_gid|_gat)/.test(name)) return;
            ['', '; domain=' + host, '; domain=.' + host].forEach(function (d) {
                document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
            });
        });
    }

    var choice = readChoice();
    if (choice === 'granted') loadAds();
    // Not granted: remove any Google cookies left over (e.g. one the tag rewrote in the moment before a Reject reload).
    else clearAdsCookies();

    var CSS = '' +
        '.ts-consent{position:fixed;left:50%;bottom:1rem;transform:translateX(-50%);z-index:100;width:calc(100% - 2rem);max-width:40rem;' +
        'background:rgba(11,19,43,.97);border:1px solid rgba(0,180,216,.35);border-radius:1rem;box-shadow:0 20px 40px rgba(0,0,0,.45);' +
        'padding:.6rem .75rem .6rem 1rem;color:#E5E7EB;font:400 .85rem/1.35 Inter,system-ui,sans-serif;display:flex;align-items:center;gap:.6rem 1rem}' +
        '.ts-consent[hidden]{display:none}' +
        '.ts-consent p{margin:0;flex:1 1 0;min-width:0}' +
        '.ts-consent a{color:#90E0EF;text-decoration:underline}' +
        '.ts-consent a:hover{color:#fff}' +
        '.ts-consent-actions{display:flex;gap:.5rem;flex:none}' +
        '.ts-consent button{font:700 .85rem/1 Inter,system-ui,sans-serif;min-height:2.5rem;padding:0 .9rem;border-radius:.65rem;cursor:pointer;' +
        'border:2px solid #00B4D8;background:#00B4D8;color:#0B132B;transition:background .15s,color .15s,border-color .15s}' +
        '.ts-consent button:hover{background:#90E0EF;border-color:#90E0EF}' +
        '.ts-consent button:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
        '@media (max-width:480px){.ts-consent{bottom:.4rem;width:calc(100% - .8rem);padding:.45rem .5rem .45rem .75rem;gap:.6rem;font-size:.8rem}.ts-consent-actions{gap:.4rem}.ts-consent button{padding:0 .7rem;font-size:.8rem}}';

    function buildBanner() {
        var style = document.createElement('style');
        style.textContent = CSS;
        document.head.appendChild(style);

        var box = document.createElement('div');
        box.className = 'ts-consent';
        box.setAttribute('role', 'region');
        box.setAttribute('aria-label', 'Cookie choice');
        box.hidden = true;
        box.innerHTML =
            '<p>Can I use Google cookies to measure visits and adverts? <a href="/privacy/#cookies">Details</a></p>' +
            '<div class="ts-consent-actions">' +
            '<button type="button" data-consent="denied">Reject</button>' +
            '<button type="button" data-consent="granted">Accept</button>' +
            '</div>';
        document.body.appendChild(box);

        box.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-consent]');
            if (!btn) return;
            var v = btn.getAttribute('data-consent');
            var previous = choice;
            choice = v;
            saveChoice(v);
            box.hidden = true;
            if (v === 'granted') {
                loadAds();
            } else {
                // Tell the tag to stop using cookies straight away, then clear what it set.
                gtag('consent', 'update', {
                    ad_storage: 'denied',
                    ad_user_data: 'denied',
                    ad_personalization: 'denied',
                    analytics_storage: 'denied'
                });
                clearAdsCookies();
                // The tag can't be unloaded from a page it already runs on, so start afresh without it.
                if (previous === 'granted' || loaded) location.reload();
            }
        });
        return box;
    }

    function init() {
        var box = buildBanner();
        if (!choice) box.hidden = false;
        document.addEventListener('click', function (e) {
            var opener = e.target.closest('[data-cookie-settings]');
            if (!opener) return;
            e.preventDefault();
            box.hidden = false;
            var focus = box.querySelector('[data-consent="' + (choice === 'granted' ? 'granted' : 'denied') + '"]');
            if (focus) focus.focus();
        });
    }

    // Count a tap on any WhatsApp link as a Google Ads "WhatsApp click" conversion.
    // Without consent the tag never loads, so the event just sits in dataLayer and goes nowhere.
    var WHATSAPP_SEND_TO = ADS_ID + '/4LNmCJq04sodEJikmIdF';
    window.tsTrackWhatsApp = function () {
        gtag('event', 'conversion', { send_to: WHATSAPP_SEND_TO, transport_type: 'beacon' });
        gtag('event', 'whatsapp_click', { send_to: GA_ID, page_path: location.pathname, transport_type: 'beacon' });
    };

    // An enquiry was sent (booking form or the wizard's WhatsApp button). GA4 only; found_via is the optional
    // "How did you find me?" answer, so enquiries can be broken down by source, including word of mouth.
    window.tsTrackLead = function (method, foundVia) {
        gtag('event', 'generate_lead', { send_to: GA_ID, method: method, found_via: foundVia || '(not given)', transport_type: 'beacon' });
    };
    document.addEventListener('click', function (e) {
        var link = e.target.closest && e.target.closest('a[href*="wa.me/"], a[href*="api.whatsapp.com/"]');
        if (link) window.tsTrackWhatsApp();
    }, true);

    // Did this visit start from a Google advert? The ad links carry ?ad=google&kw=<the matched keyword>, and Google adds
    // its own click ID. This only reads the page address: nothing is stored on the device, so it needs no consent.
    // The booking form sends it as "came_from" and the wizard's WhatsApp message adds an "Advert:" line.
    var adInfo = (function () {
        var q = new URLSearchParams(location.search);
        if (q.get('ad') !== 'google' && !q.get('gclid') && !q.get('gbraid') && !q.get('wbraid')) return null;
        return { kw: (q.get('kw') || '').replace(/[^\p{L}\p{N} '&-]/gu, '').trim().slice(0, 60) };
    })();
    window.tsAdLabel = adInfo ? 'Google advert' + (adInfo.kw ? ' (' + adInfo.kw + ')' : '') : '';

    // Carry the label to the next page when someone follows a link within the site.
    function keepAdLabel(e) {
        var link = e.target.closest && e.target.closest('a[href]');
        if (!link || link.origin !== location.origin) return;
        if (link.pathname === location.pathname && link.hash && !link.search) {
            link.search = location.search; // same page: match the address so it scrolls instead of reloading
            return;
        }
        var q = new URLSearchParams(link.search);
        q.set('ad', 'google');
        if (adInfo.kw) q.set('kw', adInfo.kw);
        link.search = q.toString();
    }

    function initAdLabel() {
        var field = document.getElementById('form-came-from');
        if (field) { field.value = window.tsAdLabel; field.disabled = false; }
        document.addEventListener('click', keepAdLabel, true);
        document.addEventListener('auxclick', keepAdLabel, true);
    }

    if (adInfo) {
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAdLabel);
        else initAdLabel();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
