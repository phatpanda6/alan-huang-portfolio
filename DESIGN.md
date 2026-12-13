# Design decisions

The first screen gives Alan and ContractLens equal space. The orange key is a real control. A recruiter can try the hosted demo straight away or stay on the site to see why a price breaks.

| Reference | Applied here | Check |
| --- | --- | --- |
| [Stripe Press](https://stripe.press/) | A single object takes the leading visual role. Large title, fine rules and smaller catalogue labels separate the name from technical details. | Hero screenshot, width sweep |
| [Bartosz Ciechanowski's Mechanical Watch](https://ciechanow.ski/mechanical-watch/) | Put the explanation next to a mechanism people can operate. A single change should have an obvious result. | Toggle, keyboard, unchanged layout, no-script tests |

The catalogue approach suggests giving the object most of the page. The interactive essay asks for time to read. The compromise is a two-column introduction followed by the longer experiment. On phones the introduction and demo link come first, followed by the instrument. Neither a long scroll nor an animation gates the link.

These are original tokens adapted to the portfolio. The references informed the hierarchy and interactions. Their font files, artwork and exact CSS were not reused.

## In the repository

- **Type and spacing** use locally served Geist and Geist Mono. The name scales up to 7.5rem. A quarter-rem scale and fluid outer margins sit in app/tokens.css. The page caps at 78rem and switches to a single column at 55rem.
- **Colour** uses neutral paper, dark ink, an orange action key and a two-state LCD. State changes are also labelled in text. The small pixel panda is a nod to the previous diner. The price and TypeError come from the [product fixture](https://github.com/phatpanda6/contractlens/tree/main/examples/products-consumer).
- **Interaction** uses a native checkbox. CSS changes the display, status light, button and explanation together. A 160ms press and 360ms reaction give way to an immediate state change for reduced motion. The portfolio adds no client component.
- **Evidence** comes from the [three-run comparison](https://github.com/phatpanda6/contractlens/tree/main/docs/real-codebase-trial) and [merged fix](https://github.com/o8-run/o8/pull/3340). The checkout example and the five-field benchmark are separate cases.
- **Checks** live in scripts/tokens.mjs, scripts/budget.mjs, scripts/lighthouse.mjs, tests/rendered-html.test.mjs and tests/browser.spec.ts. Styles for the separate availability tool are outside the portfolio token policy.
