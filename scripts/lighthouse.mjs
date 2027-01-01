#!/usr/bin/env node
// Lighthouse of a running copy of the site on a few pages, phone and desktop: performance, accessibility, best practices, SEO.  A score under its floor is red.
//
//   node scripts/lighthouse.mjs [http://localhost:4321]        needs Chrome (CHROME_PATH) and `npx lighthouse`
import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const base = (process.argv.find((a) => a.startsWith('http')) ?? 'http://localhost:4321').replace(/\/$/, '');
const pages = ['/', '/docs/getting-started', '/sdk', '/releases', '/demos', '/status'];
const floor = { performance: 90, accessibility: 95, 'best-practices': 90, seo: 95 }; // percent; measured 2027-01-01 on the live site: 100 / 96-100 / 96-100 / 100
const maxCls = 0.1; // "good" by Web Vitals; the site is meant to have no layout shift
const out = mkdtempSync(join(tmpdir(), 'lh-'));
const rows = [];
const shifts = [];
let red = 0;
for (const path of pages)
  for (const preset of ['mobile', 'desktop']) {
    // three runs, the one with the median performance score is reported: a shared CI machine is noisy (the same page measured 77, 94 and 98 in three runs of one day)
    const runs = [0, 1, 2].map((i) => {
      const file = join(out, `${preset}${path.replace(/\W+/g, '_')}-${i}.json`);
      execFileSync(
        'npx',
        [
          '--yes',
          'lighthouse@12',
          base + path,
          `--output=json`,
          `--output-path=${file}`,
          '--quiet',
          '--chrome-flags=--headless --no-sandbox',
          ...(preset === 'desktop' ? ['--preset=desktop'] : []),
          '--only-categories=performance,accessibility,best-practices,seo',
        ],
        { stdio: ['ignore', 'ignore', 'inherit'] }
      );
      return JSON.parse(readFileSync(file, 'utf8'));
    });
    const r = runs.sort((x, y) => x.categories.performance.score - y.categories.performance.score)[1];
    const sc = Object.fromEntries(Object.keys(floor).map((k) => [k, Math.round(r.categories[k].score * 100)]));
    const low = Object.keys(floor).filter((k) => sc[k] < floor[k]);
    const a = r.audits;
    const cls = a["cumulative-layout-shift"].numericValue;
    if (cls > maxCls) {
      low.push(`CLS ${cls.toFixed(3)} > ${maxCls}`);
      for (const i of a["layout-shifts"]?.details?.items ?? []) shifts.push(`- ${preset} ${path}: ${i.score.toFixed(3)} \`${(i.node?.selector ?? "").slice(0, 120)}\``);
    }
    if (low.length) red++;
    rows.push(
      `| ${path} | ${preset} | ${Object.keys(floor)
        .map((k) => (sc[k] < floor[k] ? `**${sc[k]}**` : sc[k]))
        .join(
          ' | '
        )} | ${a['largest-contentful-paint'].displayValue} | ${a['cumulative-layout-shift'].displayValue} | ${a['total-blocking-time'].displayValue} |${low.length ? ` under the floor: ${low.join(', ')}` : ''}`
    );
  }
const report = [
  `### Lighthouse of ${base}`,
  '',
  `Floors: ${Object.entries(floor)
    .map(([k, v]) => `${k} ${v}`)
    .join(', ')}. ${red} of ${rows.length} runs under a floor.`,
  '',
  '| page | device | perf | a11y | best practices | SEO | LCP | CLS | TBT | |',
  '|---|---|---|---|---|---|---|---|---|---|',
  ...rows,
  '',
  ...(shifts.length ? ['#### What shifted', '', ...shifts] : []),
  '',
].join('\n');
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + '\n');
process.exit(red ? 1 : 0);
