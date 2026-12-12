<h1><img src="docs/practice-lens-cover.png" width="900" alt="Practice Lens"></h1>

**Review public Wayground (formerly Quizizz) practice quizzes with Practice Lens, a Tampermonkey userscript that highlights available answers.**

**English** · [Español](README.es.md)

[![GitHub Actions](https://github.com/thejackgr2006/quizizz-cheat-updated/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/thejackgr2006/quizizz-cheat-updated/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/thejackgr2006/quizizz-cheat-updated)](https://github.com/thejackgr2006/quizizz-cheat-updated/releases/latest)
[![GPL-3.0-or-later](https://img.shields.io/badge/license-GPL--3.0--or--later-256347)](LICENSE)

## Quick start

1. Install [Tampermonkey](https://www.tampermonkey.net/) using your browser’s official extension store.
2. Open the [latest release](https://github.com/thejackgr2006/quizizz-cheat-updated/releases/latest) and download `quizizz-cheat.user.js`. In the Tampermonkey dashboard, create a new script, replace the sample code with the downloaded file’s contents, and save.
3. Open a [public quiz for individual practice](https://wayground.com/join/quiz/5dd7238a077ddb001b22d6bc/start?studentShare=true) and start it. Look for the **Practice Lens** panel in the lower right. Available answers are outlined in green.

If you open the script after starting a session, paste the original quiz link or its 24-character ID into the panel and select **Load quiz**. Choose **×** to close the panel and clear its highlights.

The panel uses Spanish in Spanish browsers and English in other browsers. If you installed an earlier version, replace the code in that Tampermonkey entry or remove the old entry before installing this one to avoid running both.

> If the panel doesn’t appear in a Chromium browser, check Tampermonkey’s [Allow User Scripts setup guide](https://www.tampermonkey.net/faq.php?locale=en&q=Q209) and reload the quiz.

## Compatibility

| Scenario | Support |
| --- | --- |
| Public, individual practice with single-choice questions | Verified on Wayground |
| Multiple-select questions and supported image choices | Covered by automated tests |
| Private quizzes, classroom sessions, and Test mode | Outside the supported scope |
| Open responses, polls, drag and drop, and image-only prompts | Unsupported |

Practice Lens relies on the answers Wayground makes available for the quiz. A room code cannot substitute for the quiz link. The panel reports unavailable or ambiguous questions without marking a choice. See the [validation log and practice screenshot](docs/VALIDATION.md) for the tested setup.

## Development

Use Node.js 24 or newer and npm.

```sh
npm ci
npm run check
```

The checks type-check TypeScript, build the userscript, and test quiz matching and the panel. To check the current public quiz service separately, run `npm run test:live`.

[Contributing guide](CONTRIBUTING.md) · [Report a bug or suggest a change](https://github.com/thejackgr2006/quizizz-cheat-updated/issues/new/choose) · [Changelog](CHANGELOG.md)

## Maintainer and credits

**Practice Lens** is maintained by [@thejackgr2006](https://github.com/thejackgr2006). It builds on [Quizizz-cheat by gbaranski and contributors](https://github.com/gbaranski/quizizz-cheat), with the original notices and Git history preserved. The project is licensed under [GPL-3.0-or-later](LICENSE) and is independent of Wayground.
