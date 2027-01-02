#!/usr/bin/env node
// Link check of a running copy of the site (the built site served by `astro preview`, or the live one): every page of the sitemap, every <a href>, <img src>, <link href>
// and <script src> found in them.  Internal links must answer 200: a broken one is red.  External links: 404, 410 or a name that does not resolve is red, a timeout or a 5xx is
// reported as a warning (a service that is down today is not a fault of this site).  Prints a table (markdown when GITHUB_STEP_SUMMARY is set) and the counts.
//
//   node scripts/linkcheck.mjs [http://localhost:4321] [--internal-only]
import { appendFileSync } from 'node:fs';

const base = (process.argv.find((a) => a.startsWith('http')) ?? 'http://localhost:4321').replace(/\/$/, '');
// known faults of other people's documents, each with the day it was seen: shown, not red.  Remove the line when the source is fixed.
const known = new Map([
  [
    'https://github.com/nickhutchinson/nickhutchinson.github.io/releases',
    'link in docs/faq.md of the compiler, seen 2027-01-01',
  ],
]);
const internalOnly = process.argv.includes('--internal-only');
const get = async (u, method = 'GET') => {
  try {
    return await fetch(u, {
      method,
      redirect: 'follow',
      headers: { 'user-agent': 'fsharp-wasm-linkcheck' },
      signal: AbortSignal.timeout(20000),
    });
  } catch (e) {
    return { status: 0, err: String(e.cause?.code ?? e.message), headers: new Headers(), text: async () => '' };
  }
};
const locs = async (u) => [...(await (await fetch(u)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
let pages = [];
for (const s of await locs(`${base}/sitemap-index.xml`))
  pages.push(...(s.endsWith('.xml') ? await locs(s.replace(/^https?:\/\/[^/]+/, base)) : [s]));
pages = [...new Set(pages.map((p) => p.replace(/^https?:\/\/[^/]+/, base)))];

const refs = new Map();
const bad = [];
const warn = [];
// the reference pages under /api are not in the sitemap: they are followed from the pages that link them
const seen = new Set(pages);
for (let i = 0; i < pages.length; i++) {
  const p = pages[i];
  const r = await get(p);
  if (r.status !== 200) {
    bad.push({ url: p, status: r.status, on: 'sitemap' });
    continue;
  }
  for (const m of (await r.text()).matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)) {
    if (/^(mailto:|tel:|data:|javascript:)/.test(m[1])) continue;
    try {
      const u = new URL(m[1].replaceAll('&amp;', '&'), p).href.replace(/^https:\/\/fsharp-wasm\.github\.io(?!\/fsharp-)(\/[^?#]*?)\/?(?=[?#]|$)/, (_m, path) => base + path); // the site's own pages (not the sites of the repositories) are the copy being checked, without the slash that the preview does not serve
      if (!refs.has(u)) refs.set(u, p);
      if (u.startsWith(`${base}/api/`) && u.endsWith('.html') && !seen.has(u)) {
        seen.add(u);
        pages.push(u);
      }
    } catch {
      /* not a URL */
    }
  }
}
const urls = [...refs.keys()].filter((u) => !internalOnly || u.startsWith(base));
const queue = [...urls];
await Promise.all(
  Array.from({ length: 10 }, async () => {
    for (let u; (u = queue.pop());) {
      const internal = u.startsWith(base);
      let r = await get(u, internal ? 'GET' : 'HEAD');
      if (!internal && (r.status >= 400 || r.status === 0)) r = await get(u);
      if (r.status === 200 || (r.status >= 200 && r.status < 400)) continue;
      if (known.has(u)) {
        warn.push({ url: u, status: `${r.status} (known: ${known.get(u)})`, on: refs.get(u).replace(base, '') || '/' });
        continue;
      }
      // the repository's own files on main are not there before the pull request has merged (new generated pages)
      const ownMain = u.startsWith('https://github.com/fsharp-wasm/fsharp-wasm.github.io/blob/main/');
      // the cross-references that fsdocs guesses from a type name (into the docs of FSharp.Core or the .NET API) are warnings: they are made by the tool, from a name
      const guessed = refs.get(u).startsWith(`${base}/api/`);
      const fatal = !ownMain && !guessed && (internal || r.status === 404 || r.status === 410 || r.err === 'ENOTFOUND');
      (fatal ? bad : warn).push({ url: u, status: r.status || r.err, on: refs.get(u).replace(base, '') || '/' });
    }
  })
);
const table = (title, rows) =>
  rows.length
    ? [
        `#### ${title} (${rows.length})`,
        '',
        '| status | link | on page |',
        '|---|---|---|',
        ...rows.map((r) => `| ${r.status} | ${r.url} | ${r.on} |`),
        '',
      ].join('\n')
    : '';
const report = [
  `### Link check of ${base}`,
  '',
  `${pages.length} pages, ${urls.length} links${internalOnly ? ' (internal only)' : ''}: **${bad.length} broken**, ${warn.length} warnings.`,
  '',
  table('Broken', bad),
  table('Warnings (timeouts, server errors of other sites)', warn),
].join('\n');
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + '\n');
process.exit(bad.length ? 1 : 0);
