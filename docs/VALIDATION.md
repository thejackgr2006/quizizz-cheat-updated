# Validation — 11 December 2026

## Results

| Check | Result |
| --- | --- |
| TypeScript strict check | Passed |
| Build of the browser bundle and both userscripts | Passed |
| Automated logic and built-bundle tests | 31 passed, 0 failed |
| npm dependency audit | 0 known vulnerabilities at check time |
| Real Wayground public quiz API | HTTP 200; 25 questions; 25 compatible answer records |
| Real browser, individual practice | Highlighting and question navigation confirmed |

The live API example is quiz `5dd7238a077ddb001b22d6bc`, referenced in upstream
issue #64. Its API contract was checked with `npm run test:live`, without cookies
or account credentials. The request returned at `2026-12-11T17:56:05.850Z`.

In Brave, the generated bundle was executed inside an individual Wayground
practice session. The public quiz was loaded through the panel. The options were
shuffled. Three successive highlighted MCQ answers were selected manually; the
game's streak increased to 1, then 2, then 3, and the helper identified the next
question without a reload. The test included text questions with accompanying images.

Re-running the bundle replaced the previous panel and highlights. Typing the quiz
ID in the corrected panel left all game choices unselected and did not advance
the question. This caught and fixed a real issue with global numeric hotkeys;
the behavior now has an automated regression test.

![Live practice with the correct option outlined in green](wayground-practice.jpg)

## Automated coverage

Tests cover current and legacy URL parsing, API response shapes, malformed data,
answer index zero, multiple answers, option IDs, shuffled options, keyboard shortcut
labels, HTML entities, image options, duplicate labels and ambiguous questions.
Network cases cover HTTP 401/403/404/429/500, invalid JSON, missing answers, cancellation,
failed-request recovery and late responses from an older request. The compiled
bundle is tested without Vue, including reinjection, DOM updates, cleanup and
isolating the panel's keyboard events from the game.

Run the deterministic checks with `npm run check`. Run `npm run test:live`
separately to check the API at the current time. GitHub Actions runs the deterministic
checks, checks generated files are current, and audits dependencies on pushes and PRs.

## Limits of this evidence

The real-browser check is an individual practice session with MCQ questions.
MSQ and image answer matching are covered by simulated DOM tests. Teacher-hosted
live games, Test mode, private quizzes, mobile layouts and other question formats
have not been verified. No automated test can guarantee future compatibility with
Wayground's internal API or interface. The script reports unavailable data rather
than inventing answers.
