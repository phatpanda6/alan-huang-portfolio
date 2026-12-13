// Read the public deployment status for this commit. Never follow sign-in redirects.
const { GITHUB_REPOSITORY, GITHUB_SHA } = process.env;
const api = `https://api.github.com/repos/${GITHUB_REPOSITORY}/deployments`;
const request = (url) => fetch(url, { redirect: "manual", signal: AbortSignal.timeout(8000) });

async function checkPreview() {
  const response = await request(`${api}?sha=${GITHUB_SHA}`);
  if (!response.ok) return console.log("Deployment list unavailable", response.status);
  const deployments = await response.json();
  for (const { id, environment } of deployments) {
    if (!/^preview/i.test(environment)) continue;
    const history = await request(`${api}/${id}/statuses`);
    if (!history.ok) continue;
    const latest = (await history.json())[0];
    if (latest?.state !== "success" || !latest.environment_url) continue;
    const site = new URL(latest.environment_url);
    if (site.protocol !== "https:" || !/^[a-z0-9-]+\.vercel\.app$/.test(site.host)) continue;
    const page = await request(site.origin);
    console.log("Vercel preview", site.origin, page.status);
    if (page.status === 200) {
      const body = await page.text();
      if (!body.includes('id="price-mode"') || !body.includes("Try ContractLens"))
        throw new Error("The preview did not return the portfolio");
    } else {
      console.log("Preview content unverified. Check access in Vercel.");
      await page.body?.cancel();
    }
    return;
  }
  console.log("No public preview URL for this commit");
}
await checkPreview();
