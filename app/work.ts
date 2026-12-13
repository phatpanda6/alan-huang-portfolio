export const links = {
  github: "https://github.com/phatpanda6",
  linkedin: "https://www.linkedin.com/in/alan-h-943257244/",
  email: "mailto:alan.huang5@gmail.com",
  resume: null as string | null,
  demo: "https://contractlens-iota.vercel.app/",
  repo: "https://github.com/phatpanda6/contractlens",
  pr: "https://github.com/o8-run/o8/pull/3340",
};

export const projects = [
  {
    name: "Relational Workspace",
    category: "Next.js, tRPC, Prisma",
    intro: "An editable grid backed by a relational database.",
    detail:
      "I wanted editing a table to feel like using a spreadsheet. When you change one cell, the API validates its value and merges it into the existing row so the other cells stay intact.",
    url: "https://airtable-clone-chi-nine.vercel.app/",
    action: "Open workspace",
    image: true,
  },
  {
    name: "ticket-eval",
    category: "Python, pytest",
    intro: "A command-line tool for checking how well a model sorts support tickets.",
    detail:
      "I wrote a set of labelled tickets and made a Python CLI that compares each prediction with the expected category. Looking at the misses tells me which kinds of tickets the model confuses.",
  },
  {
    name: "PHP Announcements API",
    category: "PHP, SQLite · Guided lab",
    intro: "A small API to post and retrieve announcements.",
    detail:
      "I used an in-memory SQLite database to test the repository. The API distinguishes malformed JSON (400) from valid JSON with invalid fields (422). I deployed it to EC2 as part of a guided lab.",
    url: "https://github.com/phatpanda6/php-announcements-api",
    action: "View PHP source",
  },
  {
    name: "NBA Player Hub",
    category: "React, REST API",
    intro: "A player search that handles a slow or rate-limited API.",
    detail:
      "I separated an empty search result from a rate limit so you know whether to change the name or wait. The form also blocks repeat submissions while the first request is in flight.",
    url: "https://github.com/phatpanda6/NBA-Player-Hub",
    action: "View NBA source",
    demo: "https://nba-player-hub.vercel.app/",
  },
];
