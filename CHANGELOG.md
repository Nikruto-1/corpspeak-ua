# Changelog

## Unreleased — preparing v1.0.0

### Added
- Standalone Ukrainian skill and lexicon, preserving the original English and Russian skills.
- Bilingual web translator with four modes and three corporate tones.
- Responsive light/dark interface and optional local history.
- Groq server integration, provider quota display, reset countdown and protected reserve.
- Shared Redis quota snapshots, lock and atomic request-rate limits.
- Localized SEO pages, canonical and hreflang, XML and text sitemaps, robots.txt and Google verification file.
- Automated tests for API behavior, quota, history, numerical facts, perspective, idioms and repair.
- Release checklist and security audit.

### Improved
- Preserve the original speaker, recipient, action and intended meaning.
- Contextual handling of figurative language, slang and profanity.
- Reject obvious invalid results and repair recognized retained idioms within the two-call budget.
- Prevent stale quota snapshots from replacing newer browser state.

### Security
- Keep API credentials server-side, validate input, disable response caching and enforce shared POST limits.
- Optional history is browser-local and disabled by default.

### Verification
- 90/90 automated tests and production build passed at commit `778c135`.
- Redis synchronization and basic browser functionality observed in user testing.
- Search Console ownership and sitemap submission reported complete; indexing requests pending.
- CI run 48762483550: 90 tests, build, 0 known dependency vulnerabilities, production security smoke passed.
- Added npm-generated lockfile and switched CI to npm ci; final pinned build pending.
- Full browser smoke tests and live shared rate-limit verification remain pending. No v1.0.0 release has been published yet.
