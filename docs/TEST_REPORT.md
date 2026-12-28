# Release validation
Date: 28 Dec 2026
- Node tests: 32 passed (30 named scenario tests, human rejection guard, API contract).
- Reproducible ML training: 8,000 generated records, customer-group split. Metrics saved in ml/model.json.
- Browser QA: initial customer tracking rendered; scenario lab executed clean low-value return and all 30 scenarios; actual matched expected 30/30.
- Build: Node Worker bundled, root, CSS, catalog asset, health, model endpoint response status 200 in local checks.
- Remaining: comprehensive mobile/accessibility, production auth, Vercel, database and payment tests not applicable to this sandbox.
