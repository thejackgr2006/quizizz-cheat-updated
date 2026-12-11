# Contributing

Use Node.js 24 or newer, run `npm ci`, then `npm run check` before submitting changes.
Commit the generated files in `dist/` and `scripts/tampermonkey-alternative-method.js`.
`npm run test:live` checks the current public API separately from deterministic tests.

For a bug report, include the browser version, script version, question type, panel
message, and a public example quiz. Do not include credentials, session tokens,
student names, or a live classroom code. A screenshot of your own practice session
can help when the option layout changed.

Add a regression test for a bug you fix. Use synthetic fixtures for automated tests
and public, individual practice quizzes for manual tests. Keep requests to readable
quiz data; do not submit answers or interact with another participant's session.

The project preserves gbaranski's original history and GPL-3.0-or-later license.
