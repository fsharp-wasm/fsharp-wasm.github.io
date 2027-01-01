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
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const site = resolve(here, "..");
const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split("=")[1];
const only = new Set((arg("only") ?? "sdk,releases").split(","));
const root = resolve(arg("root") ?? join(process.env.RUNNER_TEMP ?? join(site, ".cache"), "fw-root"));
const org = "fsharp-wasm";
const today = new Date().toISOString().slice(0, 10);
const data = (f) => join(site, "src/data", f);
const save = (f, o) => writeFileSync(data(f), JSON.stringify(o, null, 1) + "\n");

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
