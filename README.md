# Alan Huang | Melbourne

A Next.js 16 portfolio built with React 19, TypeScript and Tailwind CSS 4. The interactive price tester, project index and case study work without JavaScript or a graphics context.

[ContractLens demo](https://contractlens-iota.vercel.app/) · [Source](https://github.com/phatpanda6/contractlens) · [Benchmark](https://github.com/phatpanda6/contractlens/tree/main/docs/real-codebase-trial) · [Design decisions](DESIGN.md) · [Compare all five designs](REVIEW.md)

## Run and review

Use Node 24.

~~~sh
npm ci
npm run dev
~~~

For the release suite, stop the dev server first.

~~~sh
npm run lint
npm run typecheck
npm test
npx playwright install --with-deps chromium
npm run browser
~~~

The browser tests start a production server on 3401. For the separate performance checks, run a production server on 3402.

~~~sh
npm start -- -H 127.0.0.1 -p 3402
~~~

In another terminal run `npm run test:mobile` for three runs and `node scripts/links.mjs` for external link status. Run `npm run artwork` to capture an updated sharing image from the same server. Review both desktop and mobile screenshots before using `npm run test:visual` on Ubuntu 24.04 to replace reference images. CI collects reports, page screenshots, accessible names, crawler metadata and a walkthrough in the portfolio-proof artifact.

## Editing

- Update the project index and external links in app/work.ts. The disabled résumé button can be enabled by setting links.resume to the public PDF path.
- Set NEXT_PUBLIC_SITE_URL for a different canonical site. The default is the current production domain so preview deployments never become canonical.
- Site-wide type, spacing and colour values are in app/tokens.css. Inspect DESIGN.md for the visual direction and evidence behind the copy.
- The unrelated availability app at /lil-world keeps its own [setup](LIL-WORLD.md). Portfolio checks do not submit data to it.

## Melbourne by rail

Open `/melbourne` from More projects for an optional five-stop tour. The route is fictional. Use the map to jump directly to a story, or ride to each stop in order. Press Escape to skip an arrival. Between rides, drag the scene or focus it and use the left and right arrows. Sound is opt-in.

- The homepage uses a plain link. Only the tour imports Three.js, after checking for WebGL 2.
- `app/melbourne/stops.tsx` holds the order, deep links and stories. Project details and URLs come from `app/work.ts`.
- `scene.ts` runs each ride as one continuous shot: he walks back to the tram, boards, and the district changes inside an underpass while both halves move at the same speed. `plans.ts` holds each stop's light, footpath and view.
- `people.ts` draws everyone but the main character as instances that share poses stored in a texture. `pose.ts` works out walking, running, sitting and cheering, and keeps planted shoes still. `ride.ts` poses the main character afresh each frame.
- `carriage.ts`, `flinders.ts`, `southern.ts`, `collins.ts`, `parliament.ts` and `mcg.ts` were modelled by eye from photographs. No photographs, operator logos or club names are used. `model.ts` batches the geometry by shape and draws brick, stone and paving in a shader.
- One tram serves every stop, so the one he leaves is the one he boards. The next stop is built while the current one is being read.
- Bodies, clothes, hair and skin come from [MakeHuman](https://static.makehumancommunity.org/) assets released under CC0, by Data Collection AB, Joel Palmius, Jonas Hauquier and community contributors. `public/melbourne/people.bin` holds the fitted, simplified meshes and is about 1.5 MB. Only the live tour downloads it.
- People keep moving at every stop. A button on each ticket pauses them.
- With reduced motion, the map and ticket open each stop directly. Without WebGL the tickets still work. Without JavaScript all five stories are on one page.
- `npx playwright test tests/melbourne.spec.ts` runs the tour checks after a production build. CI uses software rendering. Check frame pacing, heat and readability on physical phones separately.
