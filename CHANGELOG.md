# Changelog

Newest first. Each entry: date, commit, files changed, and why.

## 2026-12-11 · b5bb903

**Files:** `index.html`

**Why:** Google Search Console reported the home page under "Unparsable structured data" (issue: "Duplicate unique property"), first seen 5 December. The WebSite block in the home page's structured data listed `alternateName` twice, after the 4 December change (80af634) added a second copy. Removed the duplicate; the names Google sees are unchanged ("TailoredSkydive", "Tailored Skydive Devon").
