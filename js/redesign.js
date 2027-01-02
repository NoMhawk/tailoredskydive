/* Tailored Skydive: hero height picker, wizard hand-offs and jump dock. */
(function () {
    'use strict';

    /* ---------------- Hero height picker ----------------
       Tapping a height in the hero pre-selects it in "Design your jump"
       and scrolls there, so the first decision is made on screen one. */
    document.querySelectorAll('.pick-tile[data-alt]').forEach(function (tile) {
        tile.addEventListener('click', function (e) {
            if (typeof window.setAltitude !== 'function') return;
            e.preventDefault();
            window.setAltitude(Number(tile.dataset.alt), Number(tile.dataset.price));
            var target = document.getElementById('calculator');
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            if (history.replaceState) history.replaceState(null, '', '#calculator');
            if (typeof window.gtag === 'function') {
                window.gtag('event', 'hero_height_pick', { height: tile.dataset.alt });
            }
        });
    });
})();

/* ---------------- Wizard hand-offs ----------------
   A height picked in the hero or the freefall clock is already answered,
   so the wizard opens on question 2. A "Choose this style" link on a
   jump-style card pre-selects that style. */
(function () {
    'use strict';
    if (typeof window.goToStep !== 'function') return;
    document.addEventListener('click', function (e) {
        if (e.target.closest('.pick-tile, .ff-choose')) {
            if (window.wizStepIsOne()) window.goToStep(2, false);
        }
    });
    var styles = ['Nervous or First Time', 'Balanced & Adventurous', 'Full-On Adrenaline'];
    var cards = document.querySelectorAll('#experience .grid > div');
    cards.forEach(function (card, i) {
        var link = card.querySelector('a[href$="#calculator"]');
        if (!link || !styles[i]) return;
        link.addEventListener('click', function () { window.setProfile(styles[i], 0); });
    });
})();

/* ---------------- Camera comparison video ----------------
   Opening the row plays it. Closing it, or moving to another step, pauses it. */
(function () {
    'use strict';
    var box = document.querySelector('.cam-vid');
    if (!box) return;
    var video = box.querySelector('video');
    box.addEventListener('toggle', function () {
        if (!box.open) { video.pause(); return; }
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
    });
    var step = box.closest('.wiz-step');
    if (step && 'MutationObserver' in window) {
        new MutationObserver(function () { if (step.hidden) video.pause(); }).observe(step, { attributes: true, attributeFilter: ['hidden'] });
    }
})();

/* ---------------- Live jump dock ----------------
   A slim bar that follows the visitor once they've scrolled past the hero.
   Before they've chosen anything it offers the two heights; once they have,
   it shows their jump, the live total and a "Continue" button that takes
   them back to the step they reached. It hides while the booking wizard is
   on screen, so it never doubles up.
   On the other pages there is no wizard, so every button leads to the one on
   the home page. A height picked there travels as /?height=15000#calculator. */
(function () {
    'use strict';
    var onHome = typeof window.setAltitude === 'function';
    var prices = { 10000: 275, 15000: 300 };

    function pick(alt, cls) {
        var inner = Number(alt).toLocaleString('en-GB') + 'ft<small>£' + prices[alt] + '</small>';
        return onHome
            ? '<button type="button" class="dock-pick' + cls + '" data-alt="' + alt + '">' + inner + '</button>'
            : '<a class="dock-pick' + cls + '" href="/?height=' + alt + '#calculator">' + inner + '</a>';
    }

    var started = false;
    var dock = document.createElement('aside');
    dock.className = 'dock';
    dock.setAttribute('aria-label', 'Your jump');
    dock.innerHTML =
        '<div class="dock-main">' +
            '<div class="dock-intro">' +
                '<p class="dock-title">Your one-to-one skydive</p>' +
                '<p class="dock-sub">No deposit · Reply within 24 hours</p>' +
            '</div>' +
            '<div class="dock-mine" hidden>' +
                '<p class="dock-title">Your jump</p>' +
                '<div class="dock-chips"><span data-k="alt"></span><span data-k="media"></span><span data-k="style"></span></div>' +
            '</div>' +
        '</div>' +
        '<div class="dock-actions">' +
            pick(10000, '') +
            pick(15000, ' hot') +
            '<span class="dock-total" hidden></span>' +
            '<a href="' + (onHome ? '' : '/') + '#calculator" class="dock-go"><span class="dock-go-label">Design your jump</span> <i aria-hidden="true" class="fa-solid fa-arrow-right"></i></a>' +
            '<a class="dock-wa" href="https://wa.me/447817976703" target="_blank" rel="noopener noreferrer" aria-label="Message me on WhatsApp"><i aria-hidden="true" class="fa-brands fa-whatsapp"></i></a>' +
        '</div>';
    document.body.appendChild(dock);
    document.body.classList.add('has-dock');

    var $ = function (sel) { return dock.querySelector(sel); };

    function total() { return currentAltitudePrice + currentMediaPrice + currentProfilePrice; }
    function text(id) { var el = document.getElementById(id); return el ? el.textContent : ''; }

    function render() {
        $('.dock-intro').hidden = started;
        $('.dock-mine').hidden = !started;
        dock.querySelectorAll('.dock-pick').forEach(function (b) { b.hidden = started; });
        var t = $('.dock-total');
        t.hidden = !started;
        if (!started) { $('.dock-go-label').innerHTML = 'Design your jump'; return; }
        $('[data-k="alt"]').textContent = text('sum-alt');
        $('[data-k="media"]').textContent = text('sum-media');
        $('[data-k="style"]').textContent = text('sum-style');
        var newTotal = '£' + total();
        if (t.textContent !== newTotal) { t.textContent = newTotal; t.classList.remove('bump'); void t.offsetWidth; t.classList.add('bump'); }
        var step = (typeof wizStep !== 'undefined') ? wizStep : 1;
        $('.dock-go-label').innerHTML = step >= 4 ? 'Send to Rich' : 'Continue <small>· step ' + step + ' of 4</small>';
        var h = text('sum-alt');
        $('.dock-wa').href = 'https://wa.me/447817976703?text=' + encodeURIComponent("Hi Rich, I have a question about a " + h + " tandem skydive.");
    }

    /* Wrap the configurator setters so any choice, anywhere, updates the dock */
    ['setAltitude', 'setMedia', 'setProfile', 'goToStep'].forEach(function (name) {
        var orig = window[name];
        if (typeof orig !== 'function') return;
        window[name] = function () {
            var r = orig.apply(this, arguments);
            if (name !== 'goToStep') started = true;
            render();
            return r;
        };
    });

    if (onHome) dock.querySelectorAll('.dock-pick').forEach(function (b) {
        b.addEventListener('click', function () {
            window.setAltitude(Number(b.dataset.alt), prices[b.dataset.alt]);
            if (window.wizStepIsOne && window.wizStepIsOne()) window.goToStep(2, false);
            document.getElementById('calculator').scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
    $('.dock-go').addEventListener('click', function (e) {
        if (onHome) {
            e.preventDefault();
            document.getElementById('calculator').scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        if (typeof window.gtag === 'function') window.gtag('event', 'dock_continue', { started: started });
    });

    /* Show after the hero; hide while the wizard is on screen */
    var pastHero = false, wizardVisible = false;
    function update() { dock.classList.toggle('is-shown', pastHero && !wizardVisible); }
    if ('IntersectionObserver' in window) {
        var hero = document.getElementById('top') || document.querySelector('main > header');
        var wiz = document.getElementById('calculator');
        if (hero) new IntersectionObserver(function (es) { pastHero = !es[0].isIntersecting; update(); }, { threshold: 0, rootMargin: '0px 0px -40% 0px' }).observe(hero);
        if (wiz) new IntersectionObserver(function (es) { wizardVisible = es[0].isIntersecting; update(); }, { threshold: 0.15 }).observe(wiz);
    }
    /* While the cookie box is open, sit just above it so it can't cover the bar */
    document.addEventListener('DOMContentLoaded', function () {
        var box = document.querySelector('.ts-consent');
        if (!box || !('ResizeObserver' in window)) return;
        new ResizeObserver(function () {
            var open = !box.hidden;
            dock.classList.toggle('is-lifted', open);
            var lift = open ? window.innerHeight - box.getBoundingClientRect().top + 4 : 0;
            dock.style.bottom = open ? lift + 'px' : '';
            /* Extra room under the footer so it can still be read */
            document.body.style.paddingBottom = open ? lift + 'px' : '';
        }).observe(box);
    });
    render();

    /* Arriving from another page with a height already picked */
    var picked = onHome && new URLSearchParams(location.search).get('height');
    if (prices[picked]) {
        window.setAltitude(Number(picked), prices[picked]);
        window.goToStep(2, false);
        if (history.replaceState) history.replaceState(null, '', '/#calculator');
    }
})();
