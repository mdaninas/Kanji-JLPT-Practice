<div align="center">
  <img src="public/kanji-study-logo.png" width="96" height="96" alt="JLPT Atlas logo">
  <h1>JLPT Atlas</h1>
  <p>A web app for studying JLPT kanji from N5 to N1, with flashcards, spaced repetition,<br>and reading quizzes written by Claude.</p>
  <p>
    <a href="https://github.com/mdaninas/Kanji-JLPT-Practice/actions/workflows/ci.yml"><img src="https://github.com/mdaninas/Kanji-JLPT-Practice/actions/workflows/ci.yml/badge.svg?branch=master" alt="CI status"></a>
    <a href="https://github.com/mdaninas/Kanji-JLPT-Practice/actions/workflows/docker.yml"><img src="https://github.com/mdaninas/Kanji-JLPT-Practice/actions/workflows/docker.yml/badge.svg?branch=master" alt="Docker image status"></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-1F3558" alt="MIT license"></a>
  </p>
  <p>
    <a href="https://kanji-jlpt-studying.vercel.app"><strong>Open the app</strong></a> ·
    <a href="#features">Features</a> ·
    <a href="#getting-started">Getting started</a> ·
    <a href="#configuration">Configuration</a> ·
    <a href="#deployment">Deployment</a>
  </p>
</div>

![JLPT Atlas home page with a painting of Mount Fuji, a torii gate and paper lanterns](docs/preview-light.webp)

## Overview

JLPT Atlas brings kanji lookup, vocabulary, and review into one place. Pick up to 10 kanji, study them with flashcards, then test your readings in full Japanese sentences.

| Kanji | Vocabulary | JLPT levels | Languages |
| :---: | :---: | :---: | :---: |
| 2,211 | 7,307 entries per language | N5–N1 | 5 |

Vocabulary is available for 1,768 of the kanji. Everything except the quiz works without an API key, and no account is needed.

## Features

**Study**

- Browse kanji by JLPT level, search by character, meaning, or reading, and sort by level, frequency, or school grade.
- See on and kun readings, stroke order animations, and character components for each kanji.
- Listen to Japanese audio through the browser's speech engine.
- Read a short history of kanji in Japan and discover a new kanji each day.

**Practice**

- Review a deck with flashcards and keyboard shortcuts.
- Generate up to 10 reading questions with Claude, based on the vocabulary in your deck.
- Follow a spaced repetition schedule with intervals of up to 30 days.

**Personalize**

- Use the app in English, Indonesian, Simplified Chinese, Tagalog, or Vietnamese.
- Switch between the daytime and moonlit night themes.
- Track accuracy and daily streaks. Progress stays in your browser and can be exported or imported as JSON.
- Install the app on a phone or computer as a progressive web app.

<table>
  <tr>
    <td width="50%"><img src="docs/preview-collection.webp" alt="Kanji collection and practice deck in the night theme"></td>
    <td width="50%"><img src="docs/preview-history.webp" alt="Today's kanji beside a timeline of kanji in Japan"></td>
  </tr>
  <tr>
    <td align="center">Kanji collection and practice deck</td>
    <td align="center">Today's kanji and the history section</td>
  </tr>
</table>

## Tech stack

| Area | Technology |
| --- | --- |
| Frontend | React 19, Vite 7 |
| API | Hono on Node.js |
| Quiz generation | Claude through the Anthropic SDK |
| Rate limiting | Upstash Redis |
| Testing and linting | Vitest, Testing Library, ESLint |
| Delivery | Vercel, Docker, GitHub Actions |

## Getting started

### Run from source

You need Node.js 20.19 or later in the 20.x series, or 22.12 or later.

```bash
git clone https://github.com/mdaninas/Kanji-JLPT-Practice.git
cd Kanji-JLPT-Practice
npm ci
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173).

To enable quizzes, copy the environment template and set `ANTHROPIC_API_KEY` in `.env`.

```bash
cp .env.example .env
```

Then start the quiz API in a second terminal.

```bash
npm run api
```

### Run with Docker

The image supports `linux/amd64` and `linux/arm64`.

```bash
docker run --rm --init -p 127.0.0.1:8787:8787 ghcr.io/mdaninas/kanji-jlpt-practice:latest
```

Open [http://127.0.0.1:8787](http://127.0.0.1:8787). To enable quizzes, set `ANTHROPIC_API_KEY` in your shell and add `-e ANTHROPIC_API_KEY` before the image name.

<details>
<summary>Build the image locally</summary>

```bash
docker build -t jlpt-atlas .
docker run --rm --init -p 127.0.0.1:8787:8787 jlpt-atlas
```

</details>

## Configuration

Set these variables in `.env` for local development, or in the project settings of your host.

| Variable | Default | Purpose |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | None | Required for quizzes |
| `UPSTASH_REDIS_REST_URL` | None | Redis URL, required for quizzes on Vercel |
| `UPSTASH_REDIS_REST_TOKEN` | None | Redis token, required for quizzes on Vercel |
| `QUIZ_DAILY_LIMIT` | `100` | Quizzes per day, shared by all visitors |
| `ANTHROPIC_MODEL` | `claude-sonnet-5-5` | Model used when a request does not name one |
| `ALLOWED_MODELS` | Sonnet and Haiku | Comma-separated model IDs that visitors can choose |
| `HOST` | `127.0.0.1` | API host |
| `PORT` | `8787` | API port |

### Quiz models

| Model | ID | Availability |
| --- | --- | --- |
| Sonnet 5.5 | `claude-sonnet-5-5` | Default |
| Haiku 5.5 | `claude-haiku-5-5` | Enabled |
| Opus 5.5 | `claude-opus-5-5` | Off until added to `ALLOWED_MODELS` |

### Usage limits

Each IP address can send 10 quiz requests per minute, and all visitors share the daily limit. Without Upstash, local and Docker runs keep these counts in memory. On Vercel, the quiz API returns HTTP 503 until both Upstash variables are set.

## Deployment

The production site runs on Vercel, which serves the frontend and the API from the same origin.

1. Import the repository into Vercel. Build settings come from [`vercel.json`](vercel.json).
2. Add `ANTHROPIC_API_KEY`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN` to the Production environment.
3. Redeploy so the new variables take effect.

The [Docker workflow](.github/workflows/docker.yml) publishes `latest` from `master` and a version tag such as `0.1.0` from a Git tag such as `v0.1.0`.

## Development

| Command | Purpose |
| --- | --- |
| `npm test` | Run the test suite |
| `npm run lint` | Check the code with ESLint |
| `npm run data:validate` | Validate the kanji and vocabulary data |
| `npm run build` | Build the frontend for production |

### Project structure

```text
api/             Vercel function entry point
server/          Quiz API, validation, and rate limiting
src/             React components, hooks, translations, and styles
public/          Icons, artwork, and service worker
Data/            Kanji JSON and vocabulary CSV files by language
scripts/         Data and icon tools
Preprocessing/   Optional data preparation notebook
docs/            README images
```

The notebook uses the Conda environment in [`environment.yml`](environment.yml).

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Quizzes fail locally | Confirm `npm run api` is running and `.env` has a valid Anthropic API key. |
| The quiz API returns HTTP 429 | A usage limit was reached. Wait for the time in the `Retry-After` header, if present. |
| The quiz API returns HTTP 503 on Vercel | Check both Upstash variables, then redeploy. If they are set, review the function logs. |

## Data sources and license

The project code is released under the [MIT License](LICENSE). Study data keeps its own licenses.

- **Kanji:** [KANJIDIC2](https://www.edrdg.org/wiki/index.php/KANJIDIC_Project) data, under CC BY-SA.
- **Stroke order and components:** [KanjiVG](https://kanjivg.tagaini.net), under CC BY-SA.
- **Simplified Chinese meanings:** JMdict and KANJIDIC2 translations from Tomoshi (Y1Z), under CC BY-SA 4.0. [Details](public/chinese-data-notice.txt)
- **Extra readings in `server/knownReadings.js`:** JMdict, © the Electronic Dictionary Research and Development Group, under [CC BY-SA 4.0](https://www.edrdg.org/edrdg/licence.html).
- **Tagalog and Vietnamese meanings:** generated from the English study data with Argos Translate, with manually reviewed corrections. [Details](public/tagalog-vietnamese-data-notice.txt)

The vocabulary lists are unofficial. This project is not affiliated with the organizers of the JLPT.

## Author

**Muhammad Dani Nasution**

[LinkedIn](https://www.linkedin.com/in/muhammad-dani-nasution) · [Instagram](https://www.instagram.com/danasty29)
