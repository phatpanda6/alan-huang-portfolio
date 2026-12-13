# Alan Huang's portfolio
- Entry point is app/page.tsx. Links and work live in app/work.ts. Résumé is deliberately disabled while links.resume is null.
- Read DESIGN.md for visual references. Edit app/tokens.css for colour and spacing. Run npm run lint.
- The tester is an HTML checkbox and CSS. Keep the projects, evidence, controls and contact links usable with scripts off.
- Keep claims anchored to the linked experiment. Run npm test for static content and initial asset budgets.
- Use Node 24, npm ci and npx playwright install --with-deps chromium.
- Run npm run typecheck and npm run browser after building. Inspect evidence for accessibility trees, screenshots and walkthrough.
- Update visuals on Ubuntu only after reviewing both states on phone and desktop. See playwright.config.ts.
- Run npm run test:mobile against the production server on port 3402. See scripts/lighthouse.mjs for the limits.
- The /lil-world page and API are separate from the portfolio. Preserve their behaviour and metadata.
