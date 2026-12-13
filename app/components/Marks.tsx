export function Monogram() {
  return (
    <svg aria-hidden="true" className="monogram" viewBox="0 0 68 40" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M0 38 21 2h11l.5 36H23v-7H14l-4 7zm18-15h5l.4-10zM40 2h9l-2.7 14h9L58 2h9l-7 36h-9l2.8-14h-9L42 38h-9z"
      />
    </svg>
  );
}

const paths = {
  outbound: "M5 19 19 5M6 5h13v13",
  down: "M12 3v18m-8-8 8 8 8-8",
  right: "M3 12h18m-8-8 8 8-8 8",
  up: "M12 21V3m-8 8 8-8 8 8",
  email: "M4 4.5h16q2 0 2 2v11q0 2-2 2H4q-2 0-2-2v-11q0-2 2-2ZM3 6l9 7 9-7",
  location: "M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0ZM14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z",
  plus: "M4 12h16M12 4v16",
  github:
    "M9 21.6A10 10 0 1 1 15 21.6V18c0-1-.4-1.7-1-2 2.3-.3 4.8-1.2 4.8-5 0-1-.3-2-1.2-2.8.1-.2.5-1.3-.1-2.9 0 0-1.1-.3-3.2 1.1a11 11 0 0 0-4.7 0C7.5 5 6.4 5.3 6.4 5.3c-.6 1.6-.2 2.7-.1 2.9A4 4 0 0 0 5.2 11c0 3.8 2.4 4.7 4.8 5-.4.3-.8.8-1 1.5-2 .9-3 0-3.5-.8-.5-.7-1-1-1.7-.9 1.2.4 1.5 2 2.2 2.6.7.5 1.7.7 3 .4Z",
  linkedin:
    "M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM5 9v10h3V9Zm1.5-4.6a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 1 0 0-3.4ZM10 9v10h3v-5.2c0-1.3.6-2.2 1.8-2.2 1.3 0 1.5 1 1.5 2.2V19h3v-5.8c0-2.9-1.3-4.5-3.6-4.5-1.4 0-2.4.7-2.9 1.5V9Z",
};

export function Mark({ name }: { name: keyof typeof paths }) {
  const solid = name === "github" || name === "linkedin";
  return (
    <svg
      className={"icon " + name}
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={solid ? "currentColor" : "none"}
      stroke={solid ? "none" : "currentColor"}
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} fillRule="evenodd" />
    </svg>
  );
}
