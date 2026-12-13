import "./instrument.css";

// The panda from the old diner now watches the price check.
function Panda() {
  return (
    <svg
      className="panda"
      viewBox="0 0 36 32"
      fill="currentColor"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <path d="M7 2h5v2h2v2h8V4h2V2h5v2h2v2h2v6h-2v2h2v3h2v8h-2v2h-3v2H6v-2H3v-2H1v-8h2v-3h2v-2H3V6h2V4h2Z" />
      <path fill="var(--lcd)" d="M13 8h10v2h4v3h2v4h2v2h2v5h-3v2h-4v1H10v-1H6v-2H3v-5h2v-2h2v-4h2v-3h4Z" />
      <g className="ok">
        <path d="M10 14h5v6h-2v2H7v-5h3zm16 0h-5v6h2v2h6v-5h-3z" />
        <path fill="var(--lcd)" d="M11 16h2v2h-2zm12 0h2v2h-2z" />
        <path d="M16 20h4v2h-1v1h2v-1h1v2h-3v-1h-2v1h-3v-2h1v1h2v-1h-1z" />
      </g>
      <g className="bad">
        <path id="cross" d="M8 14h2v2h2v-2h2v2h-2v2h2v2h-2v-2h-2v2H8v-2h2v-2H8z" />
        <use href="#cross" x="14" />
        <path d="M15 23h1v-2h4v2h1v1h-2v-1h-2v1h-2z" />
      </g>
      <g opacity=".42">
        <path d="M5 22h4v1H5zm22 0h4v1h-4z" />
      </g>
    </svg>
  );
}

export function Instrument() {
  return (
    <figure className="bench" aria-label="Interactive ContractLens example" id="diner">
      <div className="meter" id="diner-scene">
        <input
          type="checkbox"
          id="price-mode"
          className="sr-only"
          autoComplete="off"
          aria-label="Put quotation marks around the price"
          aria-describedby="explanation"
        />
        <div className="faceplate" aria-hidden="true">
          <svg viewBox="0 0 34 26" fill="currentColor">
            <path d="m1 13 8-11h7L8 13l8 11H9zm17-11h7l8 11-8 11h-7l8-11z" />
          </svg>
          ContractLens
          <span>API TESTER</span>
          <i className="diode" />
        </div>
        <div className="bezel">
          <div className="screen" role="status" aria-atomic="true">
            <div className="screen-top">
              <span>product.price</span>
              <b>
                <span className="ok">✓ Pass</span>
                <span className="bad">× Fail</span>
              </b>
            </div>
            <div className="digits">
              <span className="ok">89.99</span>
              <span className="bad">&quot;89.99&quot;</span>
              <Panda />
            </div>
            <div className="readout">
              <span className="ok">number&nbsp; → &nbsp;$89.99</span>
              <span className="bad">string&nbsp; → &nbsp;TypeError</span>
            </div>
          </div>
        </div>
        <div className="controls">
          <div className="vents" aria-hidden="true" />
          <div className="keywell">
            <label htmlFor="price-mode">
              <svg viewBox="0 0 28 24" aria-hidden="true" fill="currentColor">
                <path d="M1 2h11v9L6 22H1l4-10H1zm15 0h11v9l-6 11h-5l4-10h-4z" />
              </svg>
              <span className="ok">Add quotes</span>
              <span className="bad">Remove quotes</span>
            </label>
          </div>
        </div>
        <i className="screw left" />
        <i className="screw right" />
      </div>
      <div className="explain" aria-hidden="true">
        <strong>Same digits, different type.</strong> The app expects a number and can’t format text as a
        price.
      </div>
      <figcaption id="explanation" className="sr-only">
        The app calls price.toFixed(2) on a number. Quotation marks turn it into a string, which makes the
        formatter fail.
      </figcaption>
      <div className="scribble" aria-hidden="true">
        <svg
          viewBox="0 0 194 69"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M122 54C159 58 180 38 176 5M169 19l7-15 10 14" />
          <g transform="translate(0 7) rotate(4 60 37)">
            <path d="M6 28Q16 27 31 25M19 27Q14 39 12 53M22 51l5-16-1 8q6-11 11-9M39 34q-6 21 4 11l8-13q-6 27-14 29t10-15" />
            <path d="M70 26Q60 55 70 49l4-3M60 36l16-2M77 48q12-34 10-27L77 48q15-23 11-6t7 0M96 48l5-16m2-6 1-2M119 34q-1-5-9 1t3 6q9 3-4 8t-5-2" />
          </g>
        </svg>
      </div>
    </figure>
  );
}
