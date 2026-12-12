# Changelog

Newest first. Each entry: date, commit, files changed, and why.

## 2026-12-12 · 29c354e

**Files:** `best-skydive-devon/index.html`, `dunkeswell-skydiving/index.html`, `highest-skydive-uk/index.html`, `index.html`, `js/consent.js`, `nervous-first-time-skydive/index.html`, `privacy/index.html`, `skydive-devon/index.html`, `skydive-honiton/index.html`, `skydive-salisbury/index.html`, `skydive-somerset/index.html`, `skydive-south-west/index.html`, `skydiving-for-the-first-time/index.html`, `thank-you.html`

**Why:** WhatsApp is how most enquiries arrive (all ad clicks so far were on phones), but taps on WhatsApp links weren't tracked, so Google Ads showed 0 conversions whatever happened. Added a new Google Ads conversion action, "WhatsApp click", and made every WhatsApp link (and the booking wizard's WhatsApp button) report it. It still only fires after the visitor accepts cookies. Bumped the `consent.js?v=` cache version on every page so returning visitors get the new script. Same day, Google Ads settings were also changed (not in this repo): 26 negative keywords, "skydiving near me" moved to phrase match, London targeting removed and the radius cut to 60 miles around Dunkeswell, bidding moved to manual CPC with £1 on high-intent keywords and 50p on the rest, and two Honiton keywords added.

## 2026-12-11 · b5bb903

**Files:** `index.html`

**Why:** Google Search Console reported the home page under "Unparsable structured data" (issue: "Duplicate unique property"), first seen 5 December. The WebSite block in the home page's structured data listed `alternateName` twice, after the 4 December change (80af634) added a second copy. Removed the duplicate; the names Google sees are unchanged ("TailoredSkydive", "Tailored Skydive Devon").
