/* Booking form date picker: only offers days the drop zone is open.
   The days live in /js/open-dates.json. If that can't load, or every date in
   it has passed, the plain text box stays, so nobody is stopped from asking. */
(function () {
    const input = document.getElementById('book-dates');
    if (!input || !window.fetch) return;

    const MAX = 3;
    const NOTE = 'Greyed-out days are closed.';
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const pad = function (n) { return (n < 10 ? '0' : '') + n; };
    const parts = function (iso) { return iso.split('-').map(Number); };
    const weekday = function (iso) { const p = parts(iso); return new Date(p[0], p[1] - 1, p[2]).getDay(); };
    const longDate = function (iso) { const p = parts(iso); return DAYS[weekday(iso)] + ' ' + p[2] + ' ' + MONTHS[p[1] - 1] + ' ' + p[0]; };
    const shortDate = function (iso) { const p = parts(iso); return DAYS[weekday(iso)].slice(0, 3) + ' ' + p[2] + ' ' + MONTHS[p[1] - 1].slice(0, 3); };

    fetch('/js/open-dates.json', { cache: 'no-cache' })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(build)
        .catch(function () { /* keep the text box */ });

    function build(data) {
        const now = new Date();
        const today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
        const open = new Set();
        Object.keys(data.open).forEach(function (ym) {
            data.open[ym].forEach(function (d) {
                const iso = ym + '-' + pad(d);
                if (iso > today && iso >= data.bookable_from) open.add(iso);
            });
        });
        if (!open.size) return;

        const months = Array.from(new Set(Array.from(open, function (d) { return d.slice(0, 7); }))).sort();
        let chosen = [];
        let at = 0;

        const label = input.closest('label');
        const field = document.createElement('div');
        field.className = 'dates';
        field.innerHTML =
            '<span class="dates-label" id="dates-label">When would you like to jump? <span class="opt-tag">Optional, up to ' + MAX + '</span></span>' +
            '<button type="button" class="dates-open" id="dates-open" aria-expanded="false" aria-controls="dates-panel" aria-labelledby="dates-label dates-text"><span id="dates-text"></span><i aria-hidden="true" class="fa-solid fa-calendar-days"></i></button>';
        const panel = document.createElement('div');
        panel.className = 'dates-panel wiz-wide';
        panel.id = 'dates-panel';
        panel.hidden = true;
        panel.innerHTML =
            '<div class="dates-head"><button type="button" class="dates-prev" aria-label="Previous month">&lsaquo;</button><strong aria-live="polite"></strong><button type="button" class="dates-next" aria-label="Next month">&rsaquo;</button></div>' +
            '<div class="dates-grid dates-week" aria-hidden="true">' + DAYS.map(function (d) { return '<span>' + d.slice(0, 2) + '</span>'; }).join('') + '</div>' +
            '<div class="dates-grid dates-days"></div>' +
            '<div class="dates-foot"><span role="status"></span><button type="button" class="dates-done">Done</button></div>';

        input.type = 'hidden';
        input.value = '';
        label.replaceWith(field);
        field.appendChild(input);
        field.after(panel);

        const opener = field.querySelector('.dates-open');
        const text = field.querySelector('#dates-text');
        const title = panel.querySelector('.dates-head strong');
        const grid = panel.querySelector('.dates-days');
        const prev = panel.querySelector('.dates-prev');
        const next = panel.querySelector('.dates-next');
        const note = panel.querySelector('.dates-foot span');

        function sync() {
            input.value = chosen.map(longDate).join(', ');
            text.textContent = chosen.length ? chosen.map(shortDate).join(', ') : 'Choose a date';
            opener.classList.toggle('is-set', chosen.length > 0);
            grid.querySelectorAll('button').forEach(function (b) {
                const on = chosen.indexOf(b.dataset.date) > -1;
                b.setAttribute('aria-pressed', on);
            });
            note.textContent = NOTE;
        }

        function draw() {
            const p = parts(months[at] + '-01');
            title.textContent = MONTHS[p[1] - 1] + ' ' + p[0];
            prev.disabled = at === 0;
            next.disabled = at === months.length - 1;
            grid.textContent = '';
            const last = new Date(p[0], p[1], 0).getDate();
            for (let d = 1; d <= last; d++) {
                const iso = months[at] + '-' + pad(d);
                const b = document.createElement('button');
                b.type = 'button';
                b.textContent = d;
                b.dataset.date = iso;
                b.setAttribute('aria-label', longDate(iso));
                if (d === 1) b.style.gridColumnStart = weekday(iso) + 1;
                if (!open.has(iso)) { b.disabled = true; }
                grid.appendChild(b);
            }
            sync();
        }

        function toggle(show) {
            panel.hidden = !show;
            opener.setAttribute('aria-expanded', show);
        }

        grid.addEventListener('click', function (e) {
            const b = e.target.closest('button');
            if (!b || b.disabled) return;
            const i = chosen.indexOf(b.dataset.date);
            if (i < 0 && chosen.length >= MAX) { note.textContent = 'That\u2019s ' + MAX + ' dates. Tap one to remove it first.'; return; }
            if (i > -1) chosen.splice(i, 1); else chosen.push(b.dataset.date);
            chosen.sort();
            sync();
        });
        prev.addEventListener('click', function () { at--; draw(); });
        next.addEventListener('click', function () { at++; draw(); });
        opener.addEventListener('click', function () { toggle(panel.hidden); });
        panel.querySelector('.dates-done').addEventListener('click', function () { toggle(false); opener.focus(); });
        panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { toggle(false); opener.focus(); } });
        draw();
    }
})();
