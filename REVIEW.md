# Alan Huang · Portfolio review

Press **Add quotes**. The number `89.99` becomes the string `"89.99"`. The digits stay the same, but the price formatter fails. The orange key makes the difference visible before anyone reads the case study. The pixel panda is a small reminder of the old diner.

[See the design references](DESIGN.md) · [Open the portfolio checks](https://github.com/phatpanda6/alan-huang-portfolio/actions/workflows/portfolio.yml?query=branch%3Adesign%2Fcontractlens-portfolio) · [Try ContractLens](https://contractlens-iota.vercel.app/)

## The first screen

On a 390 × 844 phone the old site's first direct demo link started 1,680 pixels down the page. The new **Try ContractLens** button is fully visible by 370 pixels. At 1440 × 900 the corresponding positions were 1,779 and 606 pixels. These are measured positions. Real recruiter recall and click-through rates have not been measured.

### Selected design · Price tester

The large name and direct demo link come first on mobile. The tester gives someone who stays on the page an API failure they can reproduce with one press.

| Desktop | Phone |
| --- | --- |
| ![Selected design · Price tester on desktop](docs/review/instrument-desktop.jpg) | ![Selected design · Price tester on mobile](docs/review/instrument-mobile.jpg) |

### Before · Stack House

The diner introduced the theme first. Its hero linked to a section further down the homepage.

| Desktop | Phone |
| --- | --- |
| ![Before · Stack House on desktop](docs/review/before-desktop.jpg) | ![Before · Stack House on mobile](docs/review/before-mobile.jpg) |

## Five working designs

Each category is worth ten points. Clarity, originality and craft reflect design judgement. Speed and accessibility use the first mobile Lighthouse scores divided by ten. A different reviewer might rank the first three categories differently.

| Design | Clarity | Originality | Craft | Speed | Accessibility | Total / 50 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Price tester** | 10 | 10 | 9.5 | 9.1 | 10 | **48.6** |
| Paper computer | 9 | 9.5 | 9.5 | 10 | 10 | 48.0 |
| Melbourne tram map | 8.5 | 9.5 | 8.5 | 10 | 10 | 46.5 |
| Signal trace | 9 | 8 | 8.5 | 10 | 10 | 45.5 |
| Editorial cover | 8 | 8.5 | 8.5 | 10 | 10 | 45.0 |

The four alternatives ran as standalone HTML. The tester used the full Next.js build. Framework overhead affects the comparison. All five first screens had zero automated axe violations. Only the selected implementation remains. The other four are preserved here as screenshots.

<details>
<summary>Paper computer · 48.0</summary>

The hand-drawn computer and taped note give it personality. The keyboard drawing competes with the result on small screens. The demo button was fully visible by 371px.

| Desktop | Phone |
| --- | --- |
| ![Paper computer · 48.0 on desktop](docs/review/paper-desktop.jpg) | ![Paper computer · 48.0 on mobile](docs/review/paper-mobile.jpg) |

</details>

<details>
<summary>Melbourne tram map · 46.5</summary>

The route is specific to Melbourne and the demo button appeared early at 356px. The connection between a tram line and an API change takes extra explanation.

| Desktop | Phone |
| --- | --- |
| ![Melbourne tram map · 46.5 on desktop](docs/review/transit-desktop.jpg) | ![Melbourne tram map · 46.5 on mobile](docs/review/transit-mobile.jpg) |

</details>

<details>
<summary>Signal trace · 45.5</summary>

The trace makes a change easy to spot. It competes with Alan's introduction, and the control sits lower on a phone. The demo button was fully visible by 406px.

| Desktop | Phone |
| --- | --- |
| ![Signal trace · 45.5 on desktop](docs/review/trace-desktop.jpg) | ![Signal trace · 45.5 on mobile](docs/review/trace-mobile.jpg) |

</details>

<details>
<summary>Editorial cover · 45.0</summary>

The name is impossible to miss. The demo button came last in the mobile comparison at 511px and fell below the fold on short laptops.

| Desktop | Phone |
| --- | --- |
| ![Editorial cover · 45.0 on desktop](docs/review/folio-desktop.jpg) | ![Editorial cover · 45.0 on mobile](docs/review/folio-mobile.jpg) |

</details>

[Original measurements](https://github.com/phatpanda6/alan-huang-portfolio/actions/runs/49102813477) · [Four alternatives](https://github.com/phatpanda6/alan-huang-portfolio/actions/runs/49103125233) · [First tester measurements](https://github.com/phatpanda6/alan-huang-portfolio/actions/runs/49103771009)

## Performance and code size

The [narrow-screen fix](https://github.com/phatpanda6/alan-huang-portfolio/actions/runs/49177367791) measured the following production build. The three mobile performance scores were **89, 100 and 100**. The run with the median score had a largest contentful paint of 0.91 s, zero layout shift and scores of 100 for accessibility, best practices and SEO. The [next run](https://github.com/phatpanda6/alan-huang-portfolio/actions/runs/49177929142) returned 82, 100 and 100. These are simulated loads in GitHub Actions. The first run varied, so a perfect median should not be read as a guarantee.

| Initial gzip bytes | Previous | Redesigned | Change |
| --- | ---: | ---: | ---: |
| HTML | 7,308 | 10,732 | +3,424 |
| Referenced JavaScript | 189,455 | 180,406 | −9,049 |
| Referenced CSS | 13,077 | 7,352 | −5,725 |
| **Total** | **209,840** | **198,490** | **−11,350** |

[The same measurement script](https://github.com/phatpanda6/alan-huang-portfolio/actions/runs/49104316893) counts initial HTML and the JS and CSS it references. Fonts, images and code loaded later are separate. The portfolio files under `app/` went from 5,171 lines to 1,561, a 70% reduction. That count excludes the separate Lil World app and its API. [See the changes](https://github.com/phatpanda6/alan-huang-portfolio/compare/ad93ef0...26ac5fa).

## Problems the checks caught

| First failure | Fix and ongoing check |
| --- | --- |
| [Image imports on a fresh checkout](https://github.com/phatpanda6/alan-huang-portfolio/actions/runs/49102627868) | Generate Next.js types before running TypeScript, including on a clean CI runner. |
| [Canonical URL comparison](https://github.com/phatpanda6/alan-huang-portfolio/actions/runs/49103771009) | Parse equivalent forms of the root URL before comparing. Check the real share image dimensions and both crawler responses. |
| [Horizontal overflow on narrow phones](https://github.com/phatpanda6/alan-huang-portfolio/actions/runs/49104922392) | Narrowed the dotted background after it protruded by up to 2px at widths from 362px to 368px. Check every integer width from 320px to 3,440px. |
| [Development dependency report](https://github.com/phatpanda6/alan-huang-portfolio/actions/runs/49177929142) | The runtime check was clean. Review compatible lockfile updates separately, then rerun both audits and the full browser suite. |

The browser suite covers keyboard navigation, both price states, project details, deep links, back navigation, rapid toggles, reduced motion, slow 3G, blocked JavaScript and WebGL, accessible names and four visual comparisons. A LinkedIn profile request returned 999 to the automated client. The other nine web destinations returned 200. The social tests identify themselves as LinkedIn and X crawlers and verify the rendered metadata and image. Actual in-app shares, hearing the page with a screen reader and a human ten-second recall test remain unverified.

## Try the reviewed build

Open the latest successful [portfolio checks](https://github.com/phatpanda6/alan-huang-portfolio/actions/workflows/portfolio.yml?query=branch%3Adesign%2Fcontractlens-portfolio) and download **portfolio-proof**. GitHub may require sign-in. Extract the archive and open **Alan-Huang-Portfolio.html** in a browser. The price tester and project details work offline. External demos still need an internet connection. The résumé control deliberately has no link.

The same download includes the walkthrough video, full-page screenshots, accessibility reports and three Lighthouse reports. The source of the [published experiment](https://github.com/phatpanda6/contractlens/tree/main/docs/real-codebase-trial) is separate from the price example.

| After adding quotes | Phone |
| --- | --- |
| ![Tester showing the price error](tests/visual/desktop-fail.png) | ![Phone showing the price error](tests/visual/mobile-fail.png) |

<details>
<summary>Social artwork · 1200 × 630</summary>

![Alan Huang portfolio sharing image](public/og.png)

</details>
