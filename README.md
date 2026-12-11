# Nickolas CorpSpeak

A bilingual web tool that turns blunt or emotional workplace messages into professional corporate language — and decodes corporate jargon back into plain language.

[**Open the web app**](https://corpspeak-ua.vercel.app/en/) · [Українською](README.uk.md) · [Web setup](WEB.md)

[![Web checks](https://github.com/Nikruto-1/corpspeak-ua/actions/workflows/web-checks.yml/badge.svg)](https://github.com/Nikruto-1/corpspeak-ua/actions/workflows/web-checks.yml)

## What it does

| Mode | Purpose |
| --- | --- |
| Corporate speak | Rewrite direct messages in a professional tone. |
| Plain English | Decode office jargon and identify possible subtext. |
| Fluff analysis | Estimate how much of a message lacks concrete information. |
| Full email | Rewrite a longer message while preserving its structure. |

Three corporate tones: polite, passive-aggressive, and maximum corporate. The web app supports Ukrainian-to-Ukrainian and English-to-English rewriting, not translation between languages.

**Example** — “Did you even read my email? I'm tired of explaining the same thing.”

- **Polite:** Please review my previous email carefully, as I have already explained this several times.
- **Passive-aggressive:** As previously explained, I would appreciate a closer review of the information already provided.
- **Maximum corporate:** To avoid duplicating previously communicated guidance, please ensure the existing information has been thoroughly reviewed.

These are illustrative rewrites, not guaranteed model outputs.

## Features

- Ukrainian and English interfaces and dedicated model prompts.
- Context-aware handling of slang, profanity, idioms, sarcasm and figurative exaggeration.
- Heuristic checks for meaning, speaker, intent and numerical facts; model review or targeted repair.
- Responsive layout, light and dark themes.
- Optional browser-local history of up to 30 successful rewrites, with copy, restore and delete.
- Public access without registration while quota is available.
- Provider-reported request quota, reset countdown and shared Redis state.

## Technology

React · TypeScript · Vite · Tailwind CSS · Vercel Node.js Functions · Groq · Upstash Redis.

The default model is `openai/gpt-oss-120b`; the deployment may override it. No separate application server or user account database is required.

## Run locally

Requires Node.js 22 and npm.

```bash
git clone https://github.com/Nikruto-1/corpspeak-ua.git
cd corpspeak-ua
npm install
npm test
npm run build
npm run dev
```

Vite runs the interface only. Use Vercel CLI (`vercel dev` after linking the project) for the full application. Copy `.env.example` to `.env.local` and configure server-side credentials. Never commit secrets or expose them through `VITE_` variables.

See [WEB.md](WEB.md) for deployment, Redis, quota and configuration details.

## Privacy and usage limits

Messages are sent to Groq for processing. The app does not intentionally log or store message content on its server. Optional history is unencrypted browser storage, disabled by default. Avoid confidential material and clear history on shared devices.

Input is limited to 1,500 characters. Most operations use up to two upstream calls; fluff analysis uses one. A shared limiter restricts public operations to four per IP and twelve globally per 60 seconds when Redis is configured. The last 100 known daily requests are reserved for access-code holders. Quota protection is best-effort, not a guarantee against abuse or external API usage.

Model outputs can be wrong. Possible subtext is speculation, not proof of intent. This is a satirical language tool, not HR or legal advice.

## Original agent skills

This repository also retains standalone Markdown skills in [Ukrainian](skills/corpspeak-uk/SKILL.md), [English](skills/corpspeak-en/SKILL.md) and [Russian](skills/corpspeak-ru/SKILL.md). The web app itself supports Ukrainian and English. The skills can be used independently of the web API.

## Project status

Preparing v1.0.0; see [CHANGELOG](CHANGELOG.md), [release checklist](RELEASE.md) and [security audit](SECURITY-AUDIT.md). Automated tests use mocked API responses and do not guarantee live model quality.

## Credits and license

Based on [Corpspeak](https://github.com/spyrae/corpspeak) by Roman Belov. Ukrainian localization and the Nickolas CorpSpeak web adaptation are maintained in this fork by [Nikruto-1](https://github.com/Nikruto-1).

MIT — original copyright and license retained in [LICENSE](LICENSE).
