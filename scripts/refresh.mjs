#!/usr/bin/env node
// Regenerates the data of the site from the repositories, so that no list on the site is typed by hand.
//
//   node scripts/refresh.mjs                      all steps, checkouts in $RUNNER_TEMP/fw-root or ./.cache/root
//   node scripts/refresh.mjs --only=sdk,releases  some steps (sdk = sdk.json + stack-map.json, releases = releases.json)
//   node scripts/refresh.mjs --root=DIR           use (and update) the checkouts in DIR, one folder per repository, lower case
//
// A repository counts only if the GitHub API lists it as PUBLIC (type=public); a private one is never cloned, named or linked.  The catalogue and the stack map come
// from the tools of the compiler repository (tools/stack-map), run over the checkouts; a library gets a nuget.org link only when nuget.org answers for it.
// GITHUB_TOKEN, when set, is used for the rate limit only.  Every file written carries the day it was generated on.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const site = resolve(here, "..");
const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split("=")[1];
const only = new Set((arg("only") ?? "sdk,releases,docs,status,changelog,concepts,demos,brand").split(","));
const root = resolve(arg("root") ?? join(process.env.RUNNER_TEMP ?? join(site, ".cache"), "fw-root"));
const org = "fsharp-wasm";
const today = new Date().toISOString().slice(0, 10);
const data = (f) => join(site, "src/data", f);
const save = (f, o) => writeFileSync(data(f), JSON.stringify(o, null, 1) + "\n");

// the school and the logistics application may be named as what they are, never by repository; anything else private stops that document (it is skipped and said)
const KIND = [[/fsharp-wasm-teach|\bTeach\b/g, "the school application"], [/fsharp-wasm-logistic|\bLogistic\b/g, "the logistics application"], [/(?<=\*\*)teach(?=\*\*)/g, "the school application"], [/(?<=, )teach(?=[,;])/g, "school"], [/(?<=, )logistic(?=[,;])/g, "logistics"]];
const kind = (t) => KIND.reduce((x, [re, to]) => x.replace(new RegExp(`\\s*\\(\`?(?:${re.source})\`?\\)`, "g"), "").replace(re, to), t);
const PRIVATE = /fsharp-wasm-(finance-connectors|outreach)|finance-connectors|\bZRA\b|Zambia Revenue|Smart Invoice/i;
/** A text of a repository made fit for the site: the school and logistics applications named as what they are; the lines that name anything else private are dropped and counted. */
const clean = (text) => { const lines = kind(text).split("\n"); const kept = lines.filter((l) => !PRIVATE.test(l)); return { text: kept.join("\n"), dropped: lines.length - kept.length }; };

const api = async (path) => {
  const r = await fetch(`https://api.github.com/${path}`, { headers: { accept: "application/vnd.github+json", ...(process.env.GITHUB_TOKEN && { authorization: `Bearer ${process.env.GITHUB_TOKEN}` }) } });
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
  return r.json();
};
const pages = async (path) => { const all = []; for (let p = 1; ; p++) { const b = await api(`${path}${path.includes("?") ? "&" : "?"}per_page=100&page=${p}`); all.push(...b); if (b.length < 100) return all; } };
const git = (cwd, ...a) => execFileSync("git", a, { cwd, stdio: ["ignore", "pipe", "inherit"], encoding: "utf8" });

// --repos=a,b,c names the repositories instead of asking the API (for a machine that may not list the organisation); the caller vouches that they are public
const named = arg("repos")?.split(",").map((name) => ({ name, clone_url: `https://github.com/${org}/${name}`, default_branch: "main" }));
const repos = named ?? (await pages(`orgs/${org}/repos?type=public`)).filter((r) => !r.fork && !r.archived && !r.private && r.name !== `${org}.github.io`);
console.error(`${repos.length} public repositories`);

// one shallow checkout per repository (develop where there is one, the default branch else), in a folder of the lower-case name
mkdirSync(root, { recursive: true });
for (const r of repos) {
  const dir = join(root, r.name.toLowerCase());
  const heads = git(root, "ls-remote", "--heads", r.clone_url).split("\n").filter(Boolean).map((l) => l.split("refs/heads/")[1]);
  const branch = ["develop", r.default_branch, "main"].find((b) => heads.includes(b));
  if (!branch) { console.error(`${r.name}: no branch yet, skipped`); continue; }
  if (existsSync(join(dir, ".git"))) { git(dir, "fetch", "-q", "--depth", "1", "origin", branch); git(dir, "reset", "-q", "--hard", "FETCH_HEAD"); }
  else git(root, "clone", "-q", "--depth", "1", "--branch", branch, r.clone_url, dir);
}

const tool = (name, ...a) => JSON.parse(execFileSync("node", [join(root, "fsharp-wasm/tools/stack-map", name), root, "--json", ...a], { encoding: "utf8", maxBuffer: 1 << 26 }));

if (only.has("sdk")) {
  const sdk = tool("catalogue.mjs");
  // nuget.org is asked for every packed library, a few at a time: 404 means "not published" (no link); any other failure is retried and then stops the run (a timeout is not "not published")
  const nuget = async (name) => {
    for (let t = 1; ; t++) {
      try {
        const r = await fetch(`https://api.nuget.org/v3-flatcontainer/${name.toLowerCase()}/index.json`, { signal: AbortSignal.timeout(20000) });
        if (r.status === 404) return null;
        if (r.ok) return (await r.json()).versions.at(-1);
        throw new Error(`HTTP ${r.status}`);
      } catch (e) { if (t === 4) throw new Error(`nuget.org for ${name}: ${e.message}`); await new Promise((ok) => setTimeout(ok, 2000 * t)); }
    }
  };
  const queue = sdk.libraries.filter((l) => l.packed);
  for (const l of sdk.libraries) l.nuget = null;
  await Promise.all(Array.from({ length: 6 }, async () => { for (let l; (l = queue.pop()); ) l.nuget = await nuget(l.name); }));
  for (const l of sdk.libraries) l.does = kind(l.does);
  save("sdk.json", { ...sdk, generatedOn: today, nugetCheckedOn: today });
  save("stack-map.json", { ...tool("stack-map.mjs"), generatedOn: today });
  console.error(`sdk.json: ${sdk.libraries.length} libraries, ${sdk.libraries.filter((l) => l.nuget).length} on nuget.org`);
}

if (only.has("releases")) {
  // the GitHub releases of every public repository that has any, newest first; the bodies are not kept (generated text with the names of people in it)
  const out = [];
  for (const r of repos) for (const x of await pages(`repos/${org}/${r.name}/releases`)) if (!x.draft) out.push({ repo: r.name, tag: x.tag_name, name: x.name || x.tag_name, date: x.published_at.slice(0, 10), prerelease: x.prerelease, url: x.html_url });
  out.sort((a, b) => b.date.localeCompare(a.date) || a.repo.localeCompare(b.repo));
  save("releases.json", { generatedOn: today, releases: out });
  console.error(`releases.json: ${out.length} releases in ${new Set(out.map((x) => x.repo)).size} repositories`);
}

if (only.has("docs")) {
  // Get started: the block that the compiler's release workflow runs as a stranger before it publishes anything (verbatim), and the guide of the compiler repository beside it
  const c = join(root, "fsharp-wasm");
  const sha = git(c, "rev-parse", "HEAD").trim();
  const wf = readFileSync(join(c, ".github/workflows/release.yml"), "utf8");
  const m = wf.match(/((?:^ *#.*\n)+) *- name: (Smoke test of the tool and the template[^\n]*)\n *run: \|\n((?: {10,}.*\n|\n)+)/m);
  if (!m) throw new Error("the smoke test of release.yml was not found: the step was renamed or moved");
  const dedent = (t) => { const ls = t.replace(/\n+$/, "").split("\n"); const n = Math.min(...ls.filter(Boolean).map((l) => l.match(/^ */)[0].length)); return ls.map((l) => l.slice(n)).join("\n"); };
  const why = dedent(m[1].replace(/^ *# ?/gm, ""));
  const src = `https://github.com/${org}/fsharp-wasm/blob/${sha}`;
  // the record of the last run by hand (src/data/verified.json), shown first and dated; the page claims nothing that it does not say
  const v = JSON.parse(readFileSync(data("verified.json"), "utf8"));
  const verified = `## Verified on ${v.version}, ${v.on}

Run by hand (${v.where}):

\`\`\`bash
${v.ran.join("\n")}
\`\`\`

${v.result}

**What the run found:** ${v.findings.join(" ")}

**Not verified:** ${v.notVerified.join("; ")}.

`;
  // a relative link of the guide is a link into the compiler's repository at that commit (the guide is at docs/)
  const guide = clean(readFileSync(join(c, "docs/getting-started.md"), "utf8")).text.replace(/^# .*\n+/, "")
    .replace(/\]\((?![a-z]+:|\/|#)([^)\s#]+)(#[^)\s]*)?\)/gi, (_all, href, hash = "") => `](${src}/${href.startsWith("../") ? href.slice(3) : `docs/${href.replace(/^\.\//, "")}`}${hash})`);
  writeFileSync(join(site, "src/content/docs/getting-started.md"), `---
title: Getting Started
description: From nothing to an F# program running as WebAssembly GC, then to one that uses a library from NuGet. The path that the release workflow tests, as it runs it, and the guide of the compiler repository.
order: 1
tags:
  - getting-started
  - tutorial
---

<!-- Generated by scripts/refresh.mjs from fsharp-wasm@${sha.slice(0, 7)} on ${today}; do not edit: change the source. -->

# Getting started

*Made on ${today} from the compiler repository at commit [\`${sha.slice(0, 7)}\`](${src}). Nothing on this page is typed into the site except the record of the run by hand, which has its own day.*

${verified}## The path that every release is tested on

${why}

This is the step **${m[2]}** of [\`release.yml\`](${src}/.github/workflows/release.yml), exactly as it is run. Here \`$RUNNER_TEMP\` is a temporary folder of the CI runner and \`publish/nuget\`
the packages that are about to be published, and \`\${{ steps.version.outputs.value }}\` the version being released; you use nuget.org instead (see step 1 below). This page does not say that a given release passed: the run of the release workflow says that.

\`\`\`bash
${dedent(m[3])}
\`\`\`

## The guide of the compiler repository

The text below is [\`docs/getting-started.md\`](${src}/docs/getting-started.md) of the compiler, as it is at that commit. The day and the version in its "What was verified" note are its own.

${guide}`);
  console.error(`docs: getting-started.md from fsharp-wasm@${sha.slice(0, 7)}`);
}

if (only.has("status")) {
  // The repositories and their workflows, read from .github/workflows of every public checkout.  The badges of the page are drawn live by GitHub; what this keeps true is WHICH
  // repositories and workflows there are.  What a workflow runs ("what") and the choice of branches are kept from the file as it was; a new workflow gets its leading comment, else its name.
  const file = data("status.json");
  const old = JSON.parse(readFileSync(file, "utf8"));
  const out = {};
  const names = [...Object.keys(old.repos), ...repos.map((r) => r.name).filter((n) => !(n in old.repos)).sort()];
  for (const name of names) {
    const dir = join(root, name.toLowerCase(), ".github/workflows");
    const had = old.repos[name] ?? { workflows: [] };
    if (!existsSync(dir)) { if (name in old.repos && !repos.some((r) => r.name === name)) out[name] = had; else { const about = repos.find((r) => r.name === name)?.description ?? had.about; out[name] = { ...(about && { about }), workflows: [], ...(had.gate && { gate: had.gate }) }; } continue; }
    const workflows = readdirSync(dir).filter((f) => /\.ya?ml$/.test(f)).sort().map((f) => {
      const text = readFileSync(join(dir, f), "utf8");
      const wname = text.match(/^name:\s*["']?(.+?)["']?\s*$/m)?.[1] ?? f;
      const lead = text.split("\n").filter((l) => l.trim() !== "").slice(0, 6).filter((l, i, a) => a.slice(0, i + 1).every((x) => x.startsWith("#"))).map((l) => l.replace(/^#\s?/, "")).join(" ");
      const kept = had.workflows.find((w) => w.file === f);
      return kept ?? { file: f, name: wname, what: lead || wname, ...(/release|publish|deploy|pages/i.test(`${f} ${wname}`) && { badge: false }) };
    });
    const about = repos.find((r) => r.name === name)?.description ?? had.about;
    out[name] = { ...(about && { about }), workflows, ...(had.gate && { gate: had.gate }) };
  }
  save("status.json", { ...old, updatedOn: today, repos: out });
  console.error(`status.json: ${Object.keys(out).length} repositories, ${Object.values(out).reduce((n, e) => n + e.workflows.length, 0)} workflows`);
}

if (only.has("changelog")) {
  // The sections of every CHANGELOG.md: `## [version] - date (note)` up to the next `## `.  The unreleased part is not kept (it changes with every commit; the page links the file).
  const out = {};
  for (const r of repos) {
    const f = join(root, r.name.toLowerCase(), "CHANGELOG.md");
    if (!existsSync(f)) continue;
    const parts = readFileSync(f, "utf8").split(/^## /m).slice(1);
    const sections = parts.map((p) => { const [head, ...body] = p.split("\n"); const m = head.match(/^\[([^\]]+)\](?: - (\d{4}-\d{2}-\d{2}))?\s*(.*)$/); return m && { version: m[1], date: m[2] ?? null, note: kind(m[3]), text: clean(body.join("\n")).text.trim() }; }).filter((x) => x && x.version !== "Unreleased");
    if (sections.length) out[r.name] = sections;
  }
  save("changelog.json", { generatedOn: today, repos: out });
  console.error(`changelog.json: ${Object.values(out).reduce((n, s) => n + s.length, 0)} sections in ${Object.keys(out).length} repositories`);
}

if (only.has("concepts")) {
  // The concept and reference documents of the repositories (docs/*.md), made into pages of /docs: the title is the first heading, the description the first paragraph, a link to a
  // sibling document is a link to its page (or to GitHub where it is not published here).  Never edited by hand: change the source.  A text that names a private repository or
  // its customers stops the step.
  const SETS = [
    // [repository, short name of the slug, group, order base, files (null = all but the excluded)]
    ["fsharp-wasm-core", "core", "Libraries: base and data", 20, null, ["consolidation"]],
    ["fsharp-wasm-workflow", "workflow", "Libraries: processes and workflows", 60, null, []],
    ["fsharp-wasm-graphics", "graphics", "Libraries: graphics and charts", 70, ["ARCHITECTURE", "accessibility", "charts", "which-chart", "figures", "dashboards", "performance"], []],
    ["fsharp-wasm", "compiler", "The compiler", 10, ["type-mapping", "host-interop", "component-model", "bcl-coverage", "wasm-gc-backend", "faq"], []],
    ["fsharp-wasm-runtime", "runtime", "The browser runtime", 80, ["BrowserApi", "Dsl", "Advanced"], []],
    // the organisation's guide for contributors: a file of the root of the .github repository, not of a docs/ folder
    [".github", "", "Start", 1.5, ["CONTRIBUTING"], []],
  ];
  const sub = (repo) => (repo === ".github" ? "" : "docs/");
  const dest = join(site, "src/content/docs");
  const slugOf = (short, f) => `${short ? `${short}-` : ""}${f.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const published = new Map();
  for (const [repo, short, , , files, skip] of SETS) {
    const dir = join(root, repo, sub(repo));
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".md")).map((x) => x.slice(0, -3)).filter((x) => (files ?? [x]).includes(x) && !skip.includes(x))) published.set(`${repo}/${f.toLowerCase()}`, slugOf(short, f));
  }
  let n = 0;
  for (const [repo, short, group, base, files, skip] of SETS) {
    const dir = join(root, repo, sub(repo));
    if (!existsSync(dir)) continue;
    const sha = git(join(root, repo), "rev-parse", "HEAD").trim();
    const blob = `https://github.com/${org}/${repo}/blob/${sha}`;
    const names = [...published.keys()].filter((k) => k.startsWith(`${repo}/`));
    for (const [i, key] of names.sort().entries()) {
      const file = readdirSync(dir).find((x) => x.toLowerCase() === `${key.split("/")[1]}.md`);
      const raw = kind(readFileSync(join(dir, file), "utf8"));
      if (PRIVATE.test(raw)) { console.error(`concepts: ${repo}/${sub(repo)}${file} names a private repository or its customers: not published`); continue; }
      const title = raw.match(/^# (.+)$/m)?.[1].replace(/`/g, "") ?? file.slice(0, -3);
      const para = raw.replace(/^# .*\n/, "").split(/\n\s*\n/).map((p) => p.trim()).find((p) => p && !/^(#|```|\||[-*] |>|<)/.test(p)) ?? "";
      const description = para.replace(/\s+/g, " ").replace(/[*_`]|\[([^\]]+)\]\([^)]*\)/g, "$1").slice(0, 200);
      const body = raw.replace(/\]\(([^)#\s]+?)(#[^)\s]*)?\)/g, (all, href, hash = "") => {
        if (/^([a-z]+:|\/|#)/i.test(href)) return all;
        const hit = published.get(`${repo}/${href.replace(/\.md$/, "").toLowerCase()}`);
        return hit && href.endsWith(".md") ? `](/docs/${hit}${hash})` : `](${blob}/${sub(repo)}${href.replace(/^\.\//, "")}${hash})`;
      });
      writeFileSync(join(dest, `${published.get(key)}.md`), `---
title: ${JSON.stringify(title)}
description: ${JSON.stringify(description)}
order: ${base + i / 100}
group: ${JSON.stringify(group)}
source: ${JSON.stringify(`${blob}/${sub(repo)}${file}`)}
generatedOn: ${today}
---

<!-- Generated by scripts/refresh.mjs from ${repo}/${sub(repo)}${file}@${sha.slice(0, 7)} on ${today}; do not edit: change the source. -->

${body}

---

*From [\`${repo}/${sub(repo)}${file}\`](${blob}/${sub(repo)}${file}) at commit \`${sha.slice(0, 7)}\`, made into this page on ${today}.*
`);
      n++;
    }
  }
  console.error(`concepts: ${n} documents`);
}

if (only.has("demos")) {
  // Which demos answer today, and when their site was deployed (the Last-Modified of the page: GitHub Pages sets it when the site is published).  The list of demos is src/data/catalog.ts.
  const { demos, notLive, demoUrl } = await import(join(site, "src/data/catalog.ts"));
  const probe = async (url) => {
    for (let t = 1; ; t++) {
      try {
        const r = await fetch(url, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(20000) });
        const lm = r.headers.get("last-modified");
        return { status: r.status, deployed: r.ok && lm ? new Date(lm).toISOString().slice(0, 10) : null };
      } catch (e) { if (t === 3) return { status: 0, deployed: null }; await new Promise((ok) => setTimeout(ok, 1500 * t)); }
    }
  };
  const out = {};
  for (const d of demos) out[d.id] = await probe(demoUrl(d));
  const missing = {};
  for (const n of notLive) missing[n.title] = await probe(n.url);
  save("demos-live.json", { generatedOn: today, demos: out, notLive: missing });
  const bad = Object.entries(out).filter(([, v]) => v.status !== 200).map(([k, v]) => `${k} ${v.status}`);
  console.error(`demos-live.json: ${demos.length} demos, ${bad.length} not answering${bad.length ? ": " + bad.join(", ") : ""}; not live: ${Object.entries(missing).map(([k, v]) => `${k} ${v.status}`).join(", ")}`);
}

if (only.has("brand")) {
  // The design tokens are made in fsharp-wasm-core (design/tokens.json and tokens.css, FSharp.Wasm.Design); the page /brand, the downloads and the page's contrast table read the copies.
  const core = join(root, "fsharp-wasm-core");
  const d = join(core, "design");
  copyFileSync(join(d, "tokens.json"), data("brand-tokens.json"));
  mkdirSync(join(site, "public/brand"), { recursive: true });
  for (const f of ["tokens.json", "tokens.css"]) copyFileSync(join(d, f), join(site, "public/brand", f));
  const commit = git(core, "log", "-1", "--format=%H %cs", "--", "design/tokens.json").trim().split(" ");
  // a shallow checkout knows only its head: the commit then is the head's, which is said
  save("brand-source.json", { repo: "fsharp-wasm-core", commit: commit[0] || git(core, "rev-parse", "HEAD").trim(), date: commit[1] ?? today, generatedOn: today });
  console.error(`brand: tokens of fsharp-wasm-core@${(commit[0] ?? "").slice(0, 7)}`);
}

// The gate: whatever was written above (and whatever is written by hand in the data and the pages) must not name a private repository, its customers or the tax authority it serves.
{
  const bad = [];
  const scan = (dir, re) => { for (const f of readdirSync(dir, { recursive: true })) if (re.test(f)) { const t = readFileSync(join(dir, f), "utf8"); const m = t.match(new RegExp(`.{0,40}(?:${PRIVATE.source}|fsharp-wasm-(?:teach|logistic)).{0,40}`, "i")); if (m) bad.push(`${f}: ${m[0].replace(/\s+/g, " ")}`); } };
  scan(join(site, "src/data"), /\.(json|ts)$/); scan(join(site, "src/content"), /\.mdx?$/); scan(join(site, "src/pages"), /\.(astro|md)$/);
  if (bad.length) throw new Error(`private names on the site:\n${bad.join("\n")}`);
}
