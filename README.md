# Subscription Auditor

Find the subscriptions that cost the most per use and see what cancelling saves per year.

**Live demo: [essa-shakeel.github.io/subscription-auditor/](https://essa-shakeel.github.io/subscription-auditor/)**

[![Subscription Auditor screenshot](assets/preview.png)](https://essa-shakeel.github.io/subscription-auditor/)

[![tests](https://github.com/Essa-Shakeel/subscription-auditor/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/subscription-auditor/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #5 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Budgeting & Cash Flow.

## Features

- Converts weekly, monthly, quarterly and yearly prices to one monthly and yearly cost
- Ranks subscriptions by cost per use, never-used ones first
- Shows how much you save per year by cancelling the ones you tick
- Bar chart of yearly cost per subscription
- Saves your list in your browser and exports to CSV

## How it works

Every price is normalized to a monthly cost (`weekly x 52/12`, `quarterly / 3`, `yearly / 12`). Cost per use is `monthly cost / uses per month`. Items you never use rank first. Savings add up the yearly cost of the items you mark to cancel.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/subscription-auditor.git
cd subscription-auditor
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
