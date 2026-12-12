# Contributing to Practice Lens

[Español](docs/CONTRIBUTING.es.md)

Reports and pull requests are welcome in English or Spanish.

## Report an issue

Use a [bug report or feature request](https://github.com/thejackgr2006/quizizz-cheat-updated/issues/new/choose). For a bug, include the userscript and browser versions, the type of question, the panel message, and a public practice link that reproduces it. Share synthetic examples if the original contains private information. Keep account details, student information, and classroom codes out of reports.

## Submit a change

1. Fork this repository, clone your fork, and create a branch for your change.
2. With Node.js 24 or newer, run `npm ci`. Edit the source in `src/`; update both `README.md` and `README.es.md` for user-facing changes.
3. Run `npm run check`. If you edit the browser script, include the generated files in `dist/` and `scripts/tampermonkey-alternative-method.js` in your commit.
4. Open a pull request with the problem, what changed, and what you tested. Use synthetic data for automated tests and individual public practice quizzes for manual verification.

The deterministic checks run on each push and pull request. `npm run test:live` separately checks the current public quiz service. The project uses the [GPL-3.0-or-later license](LICENSE).
