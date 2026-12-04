# Tailored Skydive: SEO and site guide

Last updated 21 Nov 2026. Site: https://tailoredskydive.com (GitHub Pages, repo `NoMhawk/tailoredskydive`, deploys from `main`).

## 1. Live pages

| Page | Address | Targets |
|---|---|---|
| Home | `/` | Brand, tandem skydive Devon, jump designer |
| Skydive Devon guide | `/skydive-devon/` | Skydive / skydiving / tandem in Devon |
| Highest UK skydive | `/highest-skydive-uk/` | 15,000ft, with the side-on freefall diagram |
| Skydive Somerset | `/skydive-somerset/` | People travelling from Somerset |
| Skydive South West | `/skydive-south-west/` | South West England searches |
| Dunkeswell skydiving | `/dunkeswell-skydiving/` | The airfield, its history, how to get there |
| Nervous first-time skydive | `/nervous-first-time-skydive/` | Nervous first-timers |
| Choosing the best skydive | `/best-skydive-devon/` | "Best skydive" (a how-to-choose guide, not a "we are the best" claim) |
| Thank you | `/thank-you.html` | Not indexed on purpose (`noindex`) |

Every page has its own title, description, canonical, one H1, Open Graph tags and JSON-LD schema, and is in `sitemap.xml`. The sub-pages are linked from the footers, not the menu.

## 2. Things to confirm (the pages rely on these being true)

- [ ] Rich is a self-employed instructor at Skydive South West and runs Tailored Skydive from the same airfield, using their aircraft and kit. The site says Tailored Skydive is a separate business. Check Skydive South West is happy with the wording and the link.
- [ ] Customers know who they are contracting with (booking terms, insurance).
- [ ] Prices: 10,000ft £275, 15,000ft £300, photo and video from £125.
- [ ] Freefall times (about 15, 30 and up to 60 seconds) and the 15 to 20 minute climb.
- [ ] "Highest tandem altitude generally offered in the UK" is worded as a general claim, not "the highest".
- [ ] Customer consent for photos on your own site.
- [ ] Testimonials are genuine before any review markup is added.
- [ ] Postcode EX14 4LG in the page markup is the airfield's. Remove it if it causes confusion with Skydive South West's listing.

## 3. Search Console (monthly)

1. Pages: look for "Discovered" or "Crawled, currently not indexed" and fix thin or duplicate pages.
2. Performance: note queries and positions. A page ranking 8 to 20 for a query is the best one to improve.
3. New or changed pages: URL Inspection, Test live URL, Request indexing (about 10 per day).
4. Sitemaps: `https://tailoredskydive.com/sitemap.xml` should show every live page. New indexing can take weeks for a young site.
5. Cloudflare Web Analytics (free, no cookies) shows where visitors come from. Add `?utm_source=...` to links you post (Instagram, Facebook, email, QR codes).

## 4. Reviews and links (the biggest lever)

- Ask each happy jumper for a Google review, with a link or QR code. Real detail beats star ratings.
- Skydive South West: ask for a line on their site, such as "Instructor Rich Taylor offers private one-to-one jumps here".
- No street address of your own? Use service-area listings with your phone, email and website: Facebook page, Instagram, YouTube, LinkedIn, Trustpilot, Bing Places, Yell, FreeIndex. Don't use a PO box.
- Local: Devon and Somerset tourism pages, "things to do near Honiton" blogs, B&Bs and glamping sites near Dunkeswell, local news (first-time jumper, milestone birthday, charity jump), charity sponsored jumps, local sports clubs.
- Avoid: bought links, link swaps at scale, mass directory submissions, fake or incentivised-without-disclosure reviews.

## 5. Adding photos

- Keep each under about 200KB (`python3 optimize-images.py images`).
- Descriptive file names, for example `tandem-skydive-door-exit.jpg`.
- Alt text describes what is in the photo, in plain words. Name Rich where he is in it.
- Set `width` and `height` and `loading="lazy"` (not on the first image on the page).
- Add the file to the page's `<image:image>` entry in `sitemap.xml`.
- Vary the photos across pages. Use a real `<img>`, not a CSS background, so Google can pick a thumbnail.

## 6. Adding a new page

1. Only add a page for a genuinely different search with genuinely different content. Near-duplicate pages hurt.
2. Copy an existing sub-page folder as `/new-slug/index.html`. Change the title (under 60 characters), meta description (under 160), canonical, H1, Open Graph URL and JSON-LD.
3. Keep the FAQ text in the schema identical to the visible FAQ.
4. Add it to `sitemap.xml` and to the footer links.
5. Tailwind is compiled into `css/styles.css`, so only classes already used on the site exist. A new class has to be added to the CSS by hand.
6. Commit to `main` and Request indexing.

Candidates: skydive Exeter, skydive gift vouchers (if you sell them), what to wear.

## 7. Changing prices, phone number or wording

These appear on several pages and in the JSON-LD on each. Search the whole repo for the old value (for example `£275`) and change every match, including meta descriptions, FAQs and schema.

## 8. Legal and housekeeping

- The Google Ads tag (`AW-18537124376`) only loads after a visitor accepts the cookie banner (`js/consent.js`, Consent Mode v2). To record conversions, uncomment the line in `thank-you.html` and add your conversion label; it only fires for visitors who accepted. Cloudflare Web Analytics needs no banner.
- Don't claim the best, the cheapest or the safest unless you can prove it.
- Stay honest about the setup with Skydive South West on every page.
- Google Ads conversion: paste your conversion label into `thank-you.html` (currently commented out).
- HTTPS: Settings, Pages, "Enforce HTTPS" stays ticked. `www` should redirect to non-www.
