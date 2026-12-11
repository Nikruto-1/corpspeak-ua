# Pre-release security audit

Scope: static review of server, frontend storage, Vercel configuration and existing tests. Not a penetration test or a dependency vulnerability scan.

- Groq credentials stay in server environment; reserve code comparison is timing-safe for equal lengths.
- API validates mode, language, text size and body size; no upstream errors exposed; no API response caching.
- Redis quota state and lock coordinate across instances. Added shared rate limiting for valid POST operations; failures block upstream calls.
- Local history is opt-in and unencrypted; clear history on shared devices. Source text is sent to Groq.
- Browser origin checks are not authentication; automated direct clients can still access public API.
- Remaining risks: GET polling can consume Redis allowance, shared global limits can be exhausted by legitimate or malicious traffic, unknown/expired provider quota can permit an initial request before reserve state is known, fixed-window limits allow bursts at boundaries. No guarantees against distributed abuse. Dependency audit, production smoke tests and edge protection review pending.

Dependency audit is now configured in GitHub Actions (high/critical findings fail the job). The actual result remains pending until CI executes. No lockfile was committed at the time of this review, so reproducible dependency installation remains a separate release improvement.
