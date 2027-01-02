#!/usr/bin/env node
// The API reference under /api: the XML documentation of the libraries of a layer, made into pages by fsdocs (FSharp.Formatting) with our own template (scripts/api/), written to
// public/api/<layer>/ (not committed; the build of the site copies it) and described in src/data/api-build.json (commit, day, what it took).
//
//   node scripts/api.mjs [--root=DIR]      DIR holds the checkouts (the folder that scripts/refresh.mjs fills)
//
// Needs the .NET SDK 10 on the PATH.  A library is documented if it builds under .NET (all of them do: their tests run there).  The pages are written from the doc comments
// as they are; a page that names a private repository or its customers is withheld and said.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PRIVATE, kind } from "./private.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const site = resolve(here, "..");
const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split("=")[1];
const root = resolve(arg("root") ?? join(process.env.RUNNER_TEMP ?? join(site, ".cache"), "fw-root"));
const today = new Date().toISOString().slice(0, 10);
const FSDOCS = "22.2.0";
const org = "fsharp-wasm";
// the layers that have a reference: the repository, the solution that builds its libraries
const LAYERS = [{ id: "core", repo: "fsharp-wasm-core", slnx: "FSharp.Wasm.Core.slnx", name: "FSharp.Wasm core libraries" }];

const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, stdio: ["ignore", "inherit", "inherit"], env: { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: "1", DOTNET_NOLOGO: "1" } });
const tools = join(root, ".tools");
if (!existsSync(join(tools, "fsdocs"))) run("dotnet", ["tool", "install", "--tool-path", tools, "fsdocs-tool", "--version", FSDOCS], site);

const out = join(site, "public/api");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
copyFileSync(join(here, "api/api.css"), join(out, "api.css"));
const built = {};
for (const l of LAYERS) {
  const dir = join(root, l.repo);
  const dest = join(out, l.id);
  const t0 = Date.now();
  run("dotnet", ["build", l.slnx, "-c", "Release", "-v", "q", "--nologo"], dir);
  const t1 = Date.now();
  const commit = execFileSync("git", ["rev-parse", "HEAD"], { cwd: dir, encoding: "utf8" }).trim();
  run(join(tools, "fsdocs"), ["build", "--input", join(here, "api"), "--output", dest, "--properties", "Configuration=Release", "--clean", "--nodefaultcontent", "--parameters", "fsdocs-collection-name", l.name, "root", `/api/${l.id}/`], dir);
  const t2 = Date.now();
  // the extra files of fsdocs that nothing on the site uses (a search index and two texts for machines) are not kept: 16 MB is enough
  for (const f of ["index.json", "llms.txt", "llms-full.txt", "api.css"]) rmSync(join(dest, f), { force: true });
  // the doc comments are written with `backticks`: a code span in the page; a page that names a private repository is withheld
  const withheld = [];
  let pages = 0;
  for (const f of readdirSync(join(dest, "reference"))) {
    const file = join(dest, "reference", f);
    // the links to the sources say "master" (fsdocs's default): they lead to the code the page was made from, the commit
    const html = kind(readFileSync(file, "utf8")).replaceAll(`github.com/${org}/${l.repo}/tree/master/`, `github.com/${org}/${l.repo}/blob/${commit}/`);
    if (PRIVATE.test(html)) { rmSync(file); withheld.push(f); continue; }
    writeFileSync(file, html.split(/(<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>)/).map((part, i) => (i % 2 ? part : part.replace(/`([^`\n<>]+)`/g, "<code>$1</code>"))).join(""));
    pages++;
  }
  built[l.id] = { name: l.name, repo: l.repo, commit, pages, withheld, seconds: { build: Math.round((t1 - t0) / 1000), docs: Math.round((t2 - t1) / 1000) } };
  console.error(`api/${l.id}: ${pages} pages from ${l.repo}@${commit.slice(0, 7)}, build ${built[l.id].seconds.build} s, docs ${built[l.id].seconds.docs} s${withheld.length ? `, ${withheld.length} withheld` : ""}`);
}
writeFileSync(join(site, "src/data/api-build.json"), JSON.stringify({ generatedOn: today, fsdocs: FSDOCS, layers: built }, null, 1) + "\n");
