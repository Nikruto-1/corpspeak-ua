# Release v1.0.0 — checklist (pending verification)

- [x] Ukrainian and English web interface and rewrite modes.
- [x] Optional browser-only history, limited to 30 successful rewrites; delete and disable controls.
- [x] Separate localized HTML pages, canonical and hreflang, sitemap, robots.txt and social metadata.
- [x] Existing Groq quality review and quota logic retained.
- [ ] Live Groq regression: emotional rhetorical requests with profanity, typos and missing punctuation must retain desired action and polite tone; check all three levels in both languages.
- [ ] Live regression: preserve completed actions, agent and idiomatic meaning; distinguish figurative durations from factual numbers in both languages.
- [x] GitHub CI: 90/90 tests and production build green at 778c135; rerun for release commit.
- [ ] Vercel production deployment Ready; check / and /en/ and both static SEO files.
- [ ] Browser: history opt-in, refresh, open, copy, delete, clear, disable; UA/EN navigation, mobile and dark mode.
- [x] Redis quota storage connected and cross-device quota display observed.
- [x] Shared POST rate limiter implemented (4/IP and 12 globally per 60 seconds).
- [ ] Verify shared rate limiter on production; automated reserve and storage-failure tests pass. Consider edge bot protection before broad promotion.
- [x] Google Search Console ownership verified; sitemap.txt submitted (user confirmation); Ukrainian live URL inspection accessible.
- [ ] Request indexing of both URLs after Google submission quota resets; indexing is not guaranteed and not a release prerequisite.
- [x] Dependency audit: 0 known vulnerabilities in CI run 48762483550.
- [x] Production security smoke: shared quota, no-store, cross-origin rejection, content type and method checks, input validation, security headers (run 48762483550).
- [x] Dependency lockfile committed; CI now uses npm ci (final run pending).
- [ ] Verify deployed version and shared limiter behavior on live traffic; no high-volume tests performed.
- [x] Bilingual README and unreleased CHANGELOG prepared.
- [ ] Publish v1.0.0 tag/release only after checks pass.

## Organic promotion
Start with a short real example on Threads, LinkedIn and Telegram. Share in relevant developer/workplace communities when allowed. Use distinct Ukrainian and English links. No paid promotion required; do not claim perfect translations or unlimited usage.

## Launch copy (UK)
Зробив невеликий інструмент для тих, хто інколи хоче відповісти колезі дуже прямо, але все ж має залишатися професійним. Nickolas CorpSpeak перефразовує повідомлення корпоративною мовою, розшифровує офісний жаргон і працює українською та англійською. https://corpspeak-ua.vercel.app/

## Launch copy (EN)
I built a small tool for those moments when you want to say something blunt at work but still need to keep it professional. Nickolas CorpSpeak rewrites messages in corporate language, decodes office jargon, and supports Ukrainian and English. https://corpspeak-ua.vercel.app/en/
