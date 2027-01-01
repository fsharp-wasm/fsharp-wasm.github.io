// The catalogue of what exists: demos, examples, benchmarks and tests of every fsharp-wasm repository.
// One source for the pages /demos, /examples, /benchmarks and /tests, so that a number is written once.
//
// Counts are from a recorded run (see `recordedOn`), not from a badge; where a suite has no count here it was not counted.
// `ci` says whether that repository's CI runs the suite.  A suite that does not run, or does not pass, is listed as such.

export const recordedOn = '2026-11-16';
/** Suites counted again after that run, each group on its own day: only these were counted again. */
export const recounts: { on: string; what: string[] }[] = [
  { on: '2026-11-22', what: ['String ABI', 'Host (graphics)', 'Widgets', 'Interact', 'the widget editor', 'the newsletter designer', 'the libraries of the core', 'the backend and the edge'] },
  { on: '2026-11-27', what: ['every suite of the compiler (tests/run-all.sh, 18 of 18 passed)'] },
];
export const updatedOn = recounts[recounts.length - 1].on;
const org = 'https://github.com/fsharp-wasm';
const pages = 'https://fsharp-wasm.github.io/fsharp-wasm-runtime';

export type Repo =
  | 'fsharp-wasm'
  | 'fsharp-wasm-core'
  | 'fsharp-wasm-runtime'
  | 'fsharp-wasm-graphics'
  | 'fsharp-glyph-aura'
  | 'fsharp-wasm-ide'
  | 'fsharp-wasm-newsletter'
  | 'fsharp-wasm-backend'
  | 'fsharp-wasm-edge'
  | 'fsharp-wasm-scada'
  | 'fsharp-wasmecto'
  | 'fsharp-wasm-saas'
  | 'fsharp-wasm-ecommerce'
  | 'fsharp-wasm-lumen'
  | 'fsharp-wasm-plan-editor'
  | 'fsharp-wasm-workflow';

export const repoUrl = (repo: Repo) => `${org}/${repo}`;
export const sourceUrl = (repo: Repo, path: string) => `${org}/${repo}/tree/main/${path}`;

// ── Demos: live in the browser ─────────────────────────────────────────────────────────────────────────────────────────

export type DemoGroup = 'apps' | 'platform' | 'graphics' | 'measure' | 'experimental' | 'earlier';
export interface Demo {
  id: string;
  title: string;
  summary: string;
  group: DemoGroup;
  icon: string;
  /** what the demo puts on the page: real HTML, or pixels drawn onto a canvas */
  output: 'html' | 'canvas' | 'html + worker';
  /** a page of this site that embeds the demo and says what it is and what was measured (instead of the bare demo) */
  page?: string;
  /** where the source is, when it is not `demos/<id>` of the runtime */
  source?: { repo: Repo; path: string };
  /** where the demo runs, when it is not `demos/<id>/` of the runtime's site */
  url?: string;
}
const site = 'https://fsharp-wasm.github.io';
export const demoUrl = (d: Demo) => d.url ?? `${pages}/demos/${d.id}/`;
export const demoSource = (d: Demo) => d.source ? sourceUrl(d.source.repo, d.source.path) : sourceUrl('fsharp-wasm-runtime', `demos/${d.id}`);

export const demos: Demo[] = [
  { id: 'counter', title: 'Counter', group: 'apps', icon: 'tabler:plus-minus', output: 'html', summary: 'Classic increment / decrement counter: model, update and view in F# (Elmish MVU).' },
  { id: 'todo', title: 'Todo list', group: 'apps', icon: 'tabler:checklist', output: 'html', summary: 'Add, complete and remove todos: the full model-update-view cycle in F#.' },
  { id: 'full-dashboard', title: 'Full dashboard', group: 'apps', icon: 'tabler:layout-dashboard', output: 'html', summary: 'The counter, the todo list, a canvas, a message bus and storage in one tabbed layout.' },
  { id: 'web-component', title: 'Web component', group: 'apps', icon: 'tabler:components', output: 'html', summary: 'A custom element, <code>&lt;fs-counter&gt;</code>, defined entirely in F#: embed it anywhere.' },
  { id: 'saas', title: 'SaaS boilerplate', group: 'apps', icon: 'tabler:building-store', output: 'canvas', source: { repo: 'fsharp-wasm-saas', path: '' }, summary: 'Sign-in with four demo accounts and their roles, a dashboard with charts, a data view of 1 800 customers (sort, filter, search, CSV export), plans and settings: the whole interface drawn on one canvas.' },
  { id: 'storefront', title: 'Storefront and cockpit', group: 'apps', icon: 'tabler:shopping-cart', output: 'canvas', source: { repo: 'fsharp-wasm-ecommerce', path: '' }, summary: 'A shop: furniture configured by rules (wood, width, legs, finish), a picture drawn from the choice, a price that follows, a cart with promotion codes, and the owner&rsquo;s cockpit of orders.' },
  { id: 'lumen', title: 'Lumen', group: 'apps', icon: 'tabler:device-gamepad-2', output: 'canvas', url: `${site}/fsharp-wasm-lumen/`, source: { repo: 'fsharp-wasm-lumen', path: '' }, summary: 'A breakout game: a lantern bounces between the player&rsquo;s paddle and the glass; mouse, finger or keyboard; a scene graph in WebAssembly GC, with a JavaScript version beside it.' },
  { id: 'plan-editor', title: 'Plan Editor', group: 'apps', icon: 'tabler:markdown', output: 'canvas', url: `${site}/fsharp-wasm-plan-editor/`, source: { repo: 'fsharp-wasm-plan-editor', path: '' }, summary: 'A Markdown editor for plans that are reviewed: the source beside its preview, comments on any passage, and the comments as instructions for a model. Documents stay in the browser.' },
  { id: 'newsletter', title: 'Newsletter Designer', group: 'apps', icon: 'tabler:mail-opened', output: 'html', url: `${site}/fsharp-wasm-newsletter/`, source: { repo: 'fsharp-wasm-newsletter', path: '' }, summary: 'Blocks (heading, text, image, button, quote, columns, footer) added to a newsletter with undo and redo, and a live preview.' },
  { id: 'indexeddb-crud', title: 'IndexedDB CRUD', group: 'platform', icon: 'tabler:database', output: 'html', summary: 'Create, read, update and delete records in IndexedDB, wired from F#.' },
  { id: 'realtime-pubsub', title: 'Realtime pub/sub', group: 'platform', icon: 'tabler:broadcast', output: 'html', summary: 'A message bus over a BroadcastChannel: open the page in two tabs and watch messages cross.' },
  { id: 'worker-actor', title: 'Worker actor', group: 'platform', icon: 'tabler:cpu', output: 'html + worker', summary: 'An actor running inside a Web Worker; the main thread sends messages and gets replies, all in F#.' },
  { id: 'actor-orchestra', title: 'Actor orchestra', group: 'platform', icon: 'tabler:topology-star-3', output: 'html + worker', summary: 'An Erlang-style orchestra for a Monte Carlo estimate of π: a supervised pool of four Web Workers, a mailbox per worker and an orchestrator that is a pure state machine. Kill or crash a worker mid-run and watch the supervisor restart it.' },
  { id: 'webgpu-basic', title: 'WebGPU basics', group: 'platform', icon: 'tabler:brand-speedtest', output: 'canvas', summary: 'A GPU compute pipeline bootstrapped from F#. Needs a browser with WebGPU.' },
  { id: 'canvas-draw', title: 'Canvas 2D', group: 'platform', icon: 'tabler:brush', output: 'canvas', summary: 'The whole of <code>Browser.Canvas</code> from F#: a gradient, transforms, a shadow, a clip, an even-odd fill, curves, dashes, text and a second canvas. The test reads its pixels.' },
  { id: 'canvas-mandelbrot', title: 'Mandelbrot', group: 'graphics', icon: 'tabler:math-function', output: 'canvas', summary: 'Escape-time calculation in F#; every calculation is a native WebAssembly GC call.' },
  { id: 'graphics-gallery', title: 'Scene gallery', group: 'graphics', icon: 'tabler:photo', output: 'canvas', summary: 'Thirteen scenes of the FSharp.Graphics library: shapes, strokes, gradients, shadows, transforms, layout, clipping, layers, text, animation, interaction, a dashboard and a stress test.' },
  { id: 'widget-editor', title: 'Widget editor', group: 'graphics', icon: 'tabler:layout-grid', output: 'canvas', summary: 'A design tool for widget layouts, itself written in F# and drawn by the module onto one canvas. Every command is one entry of one list and is reachable by the pointer, by keys, from the toolbar, from the context menu and from a command palette (Ctrl+K): rulers, guides, a grid, zoom, align and distribute, layers, undo, templates, and the F# it exports.' },
  { id: 'scada', title: 'SCADA: four plants', group: 'earlier', icon: 'tabler:gauge', output: 'canvas', summary: 'A control room drawn from F#: an ore crushing circuit, a corrugated board line, a bottle washing and filling line and a sand sorting plant, with animated process pictures, limits on every tag and ISA-18.2 alarms (raise, acknowledge, return, clear). The values are a model, not a plant.', source: { repo: 'fsharp-wasm-scada', path: 'demos/Scada' } },
  { id: 'mining', title: 'Mining control room', group: 'graphics', icon: 'tabler:building-factory-2', output: 'canvas', summary: 'The control room of a copper concentrator: an overview of the whole plant, one page for each area (crushing, milling, flotation, thickening, utilities) with its process picture and the faceplate of the drive you pick, the ISA-18.2 alarm summary, trends and a simulator. The plant is a model, not a plant.', source: { repo: 'fsharp-wasm-scada', path: 'demos/Mining' } },
  { id: 'plc', title: 'PLC: Structured Text', group: 'earlier', icon: 'tabler:cpu', output: 'canvas', summary: 'A soft PLC for IEC 61131-3 Structured Text, the language of CODESYS, compiled to WebAssembly GC with the page: an editor, scan cycles, TON, TOF, SR, CTU and PID, a process image, write and force, online change that keeps the state, and a supervisor that restarts a task that faults. It drives a sand sorting plant. The values are a model, not a plant.', source: { repo: 'fsharp-wasm-scada', path: 'demos/Plc' } },
  { id: 'wasmos', title: 'WasmOS', group: 'graphics', icon: 'tabler:app-window', output: 'html', summary: 'One F# program as Windows, macOS, Android or a Linux desktop: windows you drag, resize and minimise, a launcher, a menu and five apps.' },
  { id: 'plot', title: 'Plot', group: 'graphics', icon: 'tabler:chart-donut', output: 'canvas', summary: 'The charts of a report or a dashboard (bars, lines, areas, scatter, pie, donut, radar, gauge, funnel, treemap, waterfall) described by one value and drawn by the scene graph. The numbers are columns of one document: new data or an undo makes the chart slide to it.', source: { repo: 'fsharp-wasm-graphics', path: 'demo/FSharp.Graphics.Browser.Plot' } },
  { id: 'charts', title: 'Charts', group: 'graphics', icon: 'tabler:chart-line', output: 'canvas', summary: 'A line of ten million samples, a stream, a density map of five million points and 200 000 candles: a frame costs the pixels, not the points.' },
  { id: 'accounting-grid', title: 'Accounting grid', group: 'graphics', icon: 'tabler:table', output: 'canvas', summary: 'A ledger of a million journal lines as a pivot table that folds to its totals, turns, and opens the lines behind a cell; the budget is written with formulas.' },
  { id: 'bench', title: 'Benchmark', group: 'measure', icon: 'tabler:chart-bar', output: 'html + worker', summary: 'Thirteen kernels in F# and in plain JavaScript, measured in your browser, with the method and the spread.' },
  { id: 'webgpu-direct', title: 'WebGPU from F#', group: 'experimental', icon: 'tabler:flask', output: 'canvas', page: '/demos/webgpu', summary: 'WGSL pipelines, buffers, a texture read back as pixels, compute through text and through linear memory, all from <code>Browser.Gpu</code>. New: it works and has tests, the API will change.' },
];

// ── Examples: code to read and run ─────────────────────────────────────────────────────────────────────────────────────

export interface Example {
  title: string;
  repo: Repo;
  path: string;
  summary: string;
  /** how to run it, from the repository root */
  run?: string;
  kind: 'language' | 'components' | 'backend' | 'graphics' | 'text' | 'tools' | 'research';
  checks?: number;
}

export const examples: Example[] = [
  { title: 'Showcase: classic algorithms', repo: 'fsharp-wasm', path: 'tests/Showcase', kind: 'language', checks: 26, run: 'bash tests/Showcase/run.sh',
    summary: 'Fibonacci, primes, two Project Euler problems, Collatz, FizzBuzz, list and array pipelines, records, sorting, strings and options — compiled to WasmGC and checked on Node.' },
  { title: 'Component embed', repo: 'fsharp-wasm', path: 'examples/component-embed', kind: 'components', checks: 39, run: 'cd examples/component-embed && bash run.sh',
    summary: 'A small F# module (MathCore) compiled to WasmGC; its WIT world is generated and embedded with wasm-tools.' },
  { title: 'Component linking', repo: 'fsharp-wasm', path: 'examples/component-linking', kind: 'components', checks: 22, run: 'cd examples/component-linking && bash run.sh',
    summary: 'Two independent F# modules, MathCore and App, compiled separately and linked at run time: the app imports the core’s functions.' },
  { title: 'Ghost Todo', repo: 'fsharp-wasm-backend', path: 'demos/ghost-todo', kind: 'backend',
    summary: 'A server module in F#, 47 KB of WebAssembly GC: a todo list whose every change is a binary patch that a client applies to a shadow copy. Runs on six platforms in the test matrix.' },
  { title: 'Ghost Todo on a canvas', repo: 'fsharp-wasm-backend', path: 'demos/ghost-todo-canvas', kind: 'backend', checks: 22, run: 'bash build/build.sh --module canvas && node tests/e2e/canvas.mjs',
    summary: 'The second client of the same server, written in F# with the widgets of fsharp-wasm-graphics and drawn onto a canvas (197 KB of WebAssembly GC). It keeps a shadow of the list, applies the patches, copes with a server that is gone and can be operated by keyboard. Served by every platform at /canvas/; what it does shows on the first client and the other way round.' },
  { title: 'Ghost Todo benchmark', repo: 'fsharp-wasm-edge', path: 'bench', kind: 'backend', run: 'node bench/run.mjs',
    summary: 'The module against hand-written JavaScript and Hono on Node, Bun and workerd, with three implementations that answer identically: 1.8 times the hand-written JavaScript on a poll and 4 to 11 times where the answer is long on Node, after a bulk path for strings (14 to 24 times before; measured 2026-11-22, local and in-process); the numbers and what they mean are in the README.' },
  { title: 'Platform matrix', repo: 'fsharp-wasm-edge', path: 'tests/platforms', kind: 'backend', run: 'npm ci && node build/package.mjs && node tests/platforms/run.mjs',
    summary: 'The same module on Node, Bun, Deno, Cloudflare Workers (with a Durable Object), the Vercel and Netlify handlers: one command, identical answers.' },
  { title: 'Scene gallery sources', repo: 'fsharp-wasm-graphics', path: 'demo/FSharp.Graphics.Browser.Gallery', kind: 'graphics',
    summary: 'The module behind the live scene gallery and the thirteen scenes it shows (FSharp.Graphics.Scenes).' },
  { title: 'Scene renderer (PNG)', repo: 'fsharp-wasm-graphics', path: 'demo/FSharp.Graphics.Demo', kind: 'graphics', run: 'dotnet run --project demo/FSharp.Graphics.Demo -- --list',
    summary: 'Renders every scene with the software rasterizer to one PNG per scene plus an index page; exits 1 if a command stream is malformed.' },
  { title: 'Desktop runner', repo: 'fsharp-wasm-graphics', path: 'demo/FSharp.Graphics.DesktopRunner', kind: 'graphics',
    summary: 'A native desktop host for the same scenes: arrow keys switch scenes, B toggles the Skia and the software backend (same command stream, so a difference is a bug), F12 takes a screenshot.' },
  { title: 'Widget editor', repo: 'fsharp-wasm-ide', path: 'src', kind: 'tools',
    summary: 'The visual editor for FSharp.Graphics widget layouts, written in F# and compiled to WebAssembly GC; also a live demo.' },
  { title: 'GlyphAura demo', repo: 'fsharp-glyph-aura', path: 'demo/GlyphAura.Demo', kind: 'text', run: 'dotnet run --project demo/GlyphAura.Demo',
    summary: 'Shapes a line of text with GlyphAura and prints an ASCII rendering of the layout.' },
  { title: 'WIT component spikes', repo: 'fsharp-wasm-edge', path: 'docs/spikes/wit-glue', kind: 'research',
    summary: 'A WebAssembly GC module made a WIT component two ways (a second module for the memory; the adapters inside the module), run through jco on Node, with measured cost.' },
];

// ── Benchmarks ─────────────────────────────────────────────────────────────────────────────────────────────────────────

export interface Kernel {
  name: string;
  stresses: string;
  standard: string;
  note?: string;
}
export const kernels: Kernel[] = [
  { name: 'Mandelbrot', stresses: 'double arithmetic in a branchy inner loop', standard: '700² points' },
  { name: 'N-body', stresses: 'double arithmetic on small arrays, sqrt', standard: '1 000 000 steps' },
  { name: 'Spectral norm', stresses: 'nested loops, int→double, division', standard: 'n = 700' },
  { name: 'Matrix product', stresses: 'dense array reads and writes', standard: '400³' },
  { name: 'Sieve', stresses: 'byte-array writes with a stride', standard: '5 000 000' },
  { name: 'Fannkuch-redux', stresses: 'int array shuffling in tight loops', standard: 'n = 9' },
  { name: 'CRC-32', stresses: '32-bit integer operations, table lookups', standard: '16 000 000 bytes' },
  { name: 'Collatz', stresses: '64-bit integers (int64 in F#, doubles in JavaScript)', standard: 'starts < 300 000' },
  { name: 'Fibonacci', stresses: 'function calls, recursion', standard: 'fib 35' },
  { name: 'Binary trees', stresses: 'allocation and garbage collection', standard: 'depth 15' },
  { name: 'Word count', stresses: 'string building, hashing, comparison', standard: '1 200 000 words' },
  { name: 'Quicksort', stresses: 'int array partitioning, recursion', standard: '1 500 000 ints' },
  { name: 'List pipeline', stresses: 'map / filter / fold over a collection', standard: '3 000 000 elements', note: 'The compiler fuses the three steps into one loop; this row measures that optimisation and is left out of the second geometric mean.' },
];

export interface BenchSuite {
  title: string;
  where: string;
  summary: string;
  href?: string;
  run?: string;
}
export const benchSuites: BenchSuite[] = [
  { title: 'Speed — F# against JavaScript', where: 'fsharp-wasm-runtime', href: '/benchmarks#speed',
    summary: 'The thirteen kernels above, each written twice with the same algorithm, on Node, Deno, Bun and Chromium; cold call, warm-up, alternating samples, median and spread, results compared bit for bit.',
    run: 'node demos/bench/run.mjs --profile standard' },
  { title: 'Speed — in your browser', where: 'fsharp-wasm-runtime', href: `${pages}/demos/bench/`,
    summary: 'The same harness as a page: choose the kernels, see the chart and the table, download the JSON.' },
  { title: 'Binary size', where: 'fsharp-wasm-runtime', href: '/benchmarks#size',
    summary: 'Raw, gzip and brotli size of every module and of what each page loads: 6–172 KB raw, 2–49 KB with brotli.' },
  { title: 'Network — download and compile', where: 'fsharp-wasm-runtime', href: '/benchmarks#network',
    summary: 'Every module on five emulated networks (localhost, Wi-Fi, 4G, slow 4G, 3G) with three encodings; the benchmark page can also measure your own line.',
    run: 'E2E_ROOT=site node tests/e2e/network.mjs' },
  { title: 'Compiler optimisations, measured', where: 'fsharp-wasm-runtime', href: `${org}/fsharp-wasm-runtime/blob/main/docs/benchmarks.md`,
    summary: 'A/B runs with V8’s own inliner off, with the compiler’s optional inliner, and with packed bool[] / byte[] arrays; the reports are published as JSON.' },
  { title: '.NET against WebAssembly', where: 'fsharp-wasm', href: sourceUrl('fsharp-wasm', 'tests/Bench'),
    summary: 'The same F# functions on .NET (Release) and as WebAssembly on Node: the checksums must be identical, the times go to the CI job summary.',
    run: 'bash tests/Bench/run.sh' },
];

// ── Tests ──────────────────────────────────────────────────────────────────────────────────────────────────────────────

export interface Suite {
  name: string;
  what: string;
  /** named tests or checks in the recorded run */
  count?: number;
  /** a workload that is not a count of named tests (generated inputs) */
  workload?: string;
  ci: 'yes' | 'no';
  /** the same checks are counted in another suite: leave out of the totals */
  duplicate?: boolean;
  /** only when the suite does not pass right now */
  status?: string;
  run: string;
}
export interface RepoTests {
  repo: Repo;
  summary: string;
  suites: Suite[];
}

export const tests: RepoTests[] = [
  {
    repo: 'fsharp-wasm',
    summary: 'The compiler. tests/run-all.sh runs every suite and prints one table.',
    suites: [
      { name: 'QuickTest', count: 729, ci: 'yes', run: 'bash tests/QuickTest/run.sh',
        what: 'The compiler’s main regression suite: language features, collections, strings, closures, numerics, arrays; compiled once, run on Node. CI runs it three times: default, with unpacked bool[] / byte[], and with the inlining pass.' },
      { name: 'QuickTestMulti', workload: '17 domains, all passing', ci: 'yes', run: 'bash tests/QuickTestMulti/run.sh',
        what: 'The same kind of test, one compilation per domain (Array, Bitwise, Closures, DU, Exceptions, Interop, List, Map, Math, Option, Primitives, Printf, Result, Seq, Set, StringBuilder, Strings), so a failure names the area that broke.' },
      { name: 'Differential: .NET against wasm', workload: '392 functions, 183 012 calls: 179 115 identical, 0 disagreements, 3 896 where both sides fail, 1 known difference', ci: 'yes', run: 'bash tests/Differential/run-props.sh',
        what: 'Generated inputs go through the same F# functions on .NET (the reference) and as WebAssembly; the results must be identical. CI also runs it over the QuickTest and Showcase sources.' },
      { name: 'Showcase', count: 26, ci: 'yes', run: 'bash tests/Showcase/run.sh',
        what: 'Classic algorithms and small programs end to end (see Examples).' },
      { name: 'Host interop', count: 15, ci: 'yes', run: 'bash tests/HostInterop/run.sh',
        what: 'The host boundary: callbacks delivered later, strings and numbers across, 500 closures called and called again after a GC.' },
      { name: 'String ABI (exports)', count: 12, ci: 'yes', run: 'bash tests/StringAbi/run.sh',
        what: 'The module imports no wasm:js-string; the accessor exports exist; non-ASCII text round-trips; the empty string and null; a string of 10 000 characters.' },
      { name: 'IR pass tests', count: 27, workload: 'plus 50 000 random programs checked for equal results and unique binders', ci: 'yes', run: 'dotnet run -c Release --project tests/PassTests',
        what: 'Unit tests of the optimiser passes (pipe removal, partial application, shadowing, printf inlining, loop flattening), with property tests over generated programs.' },
      { name: 'Backend harness', workload: 'scenarios, and a closure fuzz of 30 720 checks with 0 failures', ci: 'yes', run: 'bash tests/BackendHarness/run.sh',
        what: 'Backend regression suite: every scenario goes through the binary encoder and through WAT and wasm-tools; the fuzzer generates closures and compares the variants.' },
      { name: 'BCL bootstrap', count: 11, ci: 'yes', run: 'bash tests/BclBootstrap/run.sh',
        what: 'The base library’s exceptions and math compiled through the backend and run.' },
      { name: 'Component embed', count: 39, ci: 'yes', run: 'cd examples/component-embed && bash run.sh', what: 'See Examples.' },
      { name: 'Component linking', count: 22, ci: 'yes', run: 'cd examples/component-linking && bash run.sh', what: 'See Examples.' },
      { name: 'Wasmecto tests (tests/Wasm)', count: 81, ci: 'yes', run: 'bash tests/Wasm/run-tests.sh',
        what: 'A test project written with the Wasmecto framework, compiled to WebAssembly and run in Node: language core, collections, closures, a compiler pipeline smoke test.' },
      { name: 'Dogfood: core libraries', count: 176, duplicate: true, ci: 'yes', run: 'bash tests/Dogfood/run.sh core-libs',
        what: 'The suites of fsharp-wasm-core (JSON and numbers, typed CSS and HTML, editing, columnar tables, the data graph, formulas, telemetry, actors), compiled by this compiler and run as WebAssembly: a real program is the gate, not a small test. The same tests run under .NET in the core repository, so they are not added to the total twice.' },
      { name: 'Dogfood: newsletter', count: 87, duplicate: true, ci: 'yes', run: 'bash tests/Dogfood/run.sh newsletter',
        what: 'The newsletter library’s suite as WebAssembly, and the designer module (an Elmish program on the HTML DSL) compiled, validated and loaded (463 245 bytes on 2026-11-27).' },
      { name: 'Dogfood: widget editor', ci: 'yes', run: 'bash tests/Dogfood/run.sh widget-editor',
        what: 'The whole FSharp.Graphics stack (widgets, scene, tea, canvas) compiled as one module of 312 993 bytes on 2026-11-27, validated, and its exports checked.' },
      { name: 'Dogfood: graphics libraries', count: 226, ci: 'yes', run: 'bash tests/Dogfood/run.sh graphics-libs',
        what: 'The science charts (169 checks), the charts on the data graph (37) and the diagrams (20) of fsharp-wasm-graphics, compiled as WebAssembly and run: the same checks as under .NET.' },
      { name: 'Dogfood: Amano.Tui', ci: 'yes', run: 'bash tests/Dogfood/run.sh tui',
        what: 'The terminal UI library’s dashboard frame is drawn under .NET and as WebAssembly; the checksums of the plain and the ANSI output must be identical.' },
      { name: 'Packages', count: 3, ci: 'yes', run: 'bash tests/Packages/run.sh',
        what: 'A program that uses a NuGet package: the package is packed from a fixture, restored into an empty packages folder, its sources land inside the program’s output folder and compile with it.' },
    ],
  },
  {
    repo: 'fsharp-wasm-core',
    summary: 'The F# base library of compiled programs.',
    suites: [
      { name: 'Libraries (Data, Ui, Edit, Icons)', count: 49, ci: 'yes', run: 'see tests/FSharp.Wasm.Libs.Tests', what: 'JSON and numbers, typed CSS and HTML, operations and undo history, and the icons, the same tests under .NET and as WebAssembly GC; the compiler compiles them as a gate.' },
      { name: 'Core tests (Expecto)', count: 90, ci: 'yes', run: 'dotnet run --project tests/FSharp.WasmCore.Tests -c Release',
        what: 'Dictionary, interfaces, math, ResizeArray, Stack and StringBuilder of the base library, under .NET with the BCL’s own types.' },
    ],
  },
  {
    repo: 'fsharp-wasmecto',
    summary: 'The test framework itself.',
    suites: [
      { name: 'Wasmecto’s own tests', count: 36, ci: 'yes', run: 'bash run-tests.sh',
        what: 'Dictionary, math, stack and StringBuilder tests compiled to WebAssembly with the Expecto-style framework, against the whole base library, and run in Node.' },
    ],
  },
  {
    repo: 'fsharp-wasm-runtime',
    summary: 'The browser runtime, the demos and the benchmarks.',
    suites: [
      { name: 'Site', ci: 'yes', run: 'node tests/e2e/site.mjs', what: 'The deployable site in Chromium: the landing page, the demos embedded in it, the live benchmark, every link.' },
      { name: 'Demos', ci: 'yes', run: 'node tests/e2e/demos.mjs', what: 'Every demo, compiled from F# to WasmGC, runs in a real Chromium and does what its source says.' },
      { name: 'Benchmark page', ci: 'yes', run: 'E2E_ROOT=site node tests/e2e/bench.mjs', what: 'The module and the worker load, every kernel agrees with its JavaScript twin, the chart and the table show every kernel, the tooltip answers, the JSON can be downloaded.' },
      { name: 'Benchmark on Node', ci: 'yes', run: 'node demos/bench/run.mjs --profile quick', what: 'The same harness from a terminal; exits 1 if a result differs.' },
      { name: 'Unit tests', ci: 'no', run: 'npm test', what: 'Elmish, HTML, CSS and pub/sub tests written in F#, compiled to WebAssembly and run.' },
      { name: 'Playwright specs', workload: '21 specs defined (gallery, Mandelbrot, counter, todo, web components)', ci: 'no', run: 'npx playwright test', what: 'Demo and web-component specs in Playwright.' },
    ],
  },
  {
    repo: 'fsharp-wasm-graphics',
    summary: 'The graphics stack: 281 tests and checks in five projects.',
    suites: [
      { name: 'Math', count: 37, workload: 'plus 200 generated cases', ci: 'yes', run: 'dotnet run --project tests/FSharp.Math.Tests -c Release', what: 'Vectors, matrices, colours, Bézier.' },
      { name: 'Unit and property', count: 118, workload: '63 unit and 55 property tests', ci: 'yes', run: 'dotnet run --project tests/FSharp.Graphics.Tests -c Release', what: 'The scene graph, layout, the command protocol and the TEA runtime.' },
      { name: 'Wasm entry', count: 30, ci: 'yes', run: 'dotnet run --project tests/FSharp.Graphics.WasmTests -c Release', what: 'The module entry points a host calls: mount, dispatch, render, submit.' },
      { name: 'Host', count: 81, ci: 'no', run: 'dotnet run --project tests/FSharp.Graphics.HostTests -c Release', what: 'Hit testing, dispatch, timelines and easing, the command protocol, software-backend pixels.' },
      { name: 'Widgets', count: 92, ci: 'yes', run: 'dotnet run --project tests/FSharp.Graphics.WidgetTests -c Release', what: 'Contrast of every theme pair (WCAG), the semantics of the widgets, the size of the targets, the keyboard (Tab order, Enter, Space, the arrows) and a button inside a scroll region.' },
      { name: 'Interact', count: 44, ci: 'yes', run: 'dotnet run --project tests/FSharp.Graphics.InteractTests -c Release', what: 'Where a drag lands: the slots, before / after / into, the innermost slot, the threshold of a drag, Escape.' },
      { name: 'Golden images', count: 18, ci: 'yes', run: 'dotnet run --project tests/FSharp.Graphics.GoldenTests -c Release -- --compare', what: 'Eighteen scenes rendered by the software rasterizer and compared with PNG goldens.' },
    ],
  },
  {
    repo: 'fsharp-glyph-aura',
    summary: 'Text shaping and layout.',
    suites: [
      { name: 'GlyphAura tests', count: 223, ci: 'yes', run: 'dotnet test tests/GlyphAura.Tests', what: 'OpenType shaping, SDF layout and glyph handling, including FsCheck property tests.' },
    ],
  },
  {
    repo: 'fsharp-wasm-ide',
    summary: 'The widget editor.',
    suites: [
      { name: 'Session test', count: 24, ci: 'yes', run: 'dotnet run --project tests/WidgetEditor.Session -c Release -- shots', what: 'Headless: a scripted pointer and keyboard session runs through the real hit tester and key path, the scenes are rendered by the software renderer, and the model is checked after every step; it writes the session’s screenshots.' },
      { name: 'Editor in Chromium', count: 20, ci: 'yes', run: 'node tests/e2e/editor.mjs', what: 'The compiled editor in a real Chromium: it draws everything on one canvas, so it is driven by pointer and key events at canvas coordinates and judged by what the canvas shows.' },
    ],
  },
  {
    repo: 'fsharp-wasm-newsletter',
    summary: 'The newsletter designer.',
    suites: [
      { name: 'Newsletter tests', count: 82, ci: 'yes', run: 'see tests/Newsletter.Tests', what: 'The blocks, the three outputs (email, web, text), the framework profiles, the checks, the undo history, drag and drop and the library of projects (ids, names, search, the index, the date arithmetic, opening, duplicating and deleting without ever keeping a project under the id of another); under .NET and as WebAssembly GC; the compiler compiles the library and the designer as a gate.' },
      { name: 'Designer in Chromium', ci: 'yes', run: 'node tests/e2e/designer.mjs', what: 'The compiled designer in a real Chromium: dragging a block, dragging from the palette, inline editing, icons, the library of projects (new, open, duplicate, delete, search, reload, the migration of the single project of earlier versions) and axe-core.' },
    ],
  },
  {
    repo: 'fsharp-wasm-backend',
    summary: 'Server modules and the .NET reference libraries.',
    suites: [
      { name: '.NET libraries', count: 96, ci: 'yes', run: 'dotnet test FSharp.Wasm.slnx -c Release', what: 'GGBP protocol, the shadow graph, reactive state, components, auth, contracts, observability.' },
      { name: 'Portable layer', count: 61, ci: 'yes', run: 'dotnet test FSharp.Wasm.slnx -c Release', what: 'The F# layer modules are built on, checked against the .NET reference: the encoding equals its bytes for 2 000 random patches; decoding bad input never raises. Seven of the tests are the shadow of the clients: the patches of 300 random steps applied in order give the server’s list.' },
      { name: 'Canvas client, in process', count: 10, ci: 'yes', run: 'dotnet test FSharp.Wasm.slnx -c Release', what: 'The canvas client against the real application in the same process: starting, adding, a second client that polls, a patch that comes twice, a gap in the patches, a server that is gone, a stale client.' },
      { name: 'Canvas client in Chromium', count: 12, ci: 'yes', run: 'bash build/build.sh --module canvas && node tests/e2e/canvas.mjs', what: 'The compiled module against the real Ghost Todo module on the host, next to the page of the first client: typing, a click and the keyboard sent as fast as a script can, and what each client does shows on the other.' },
      { name: 'Module on the host', count: 29, duplicate: true, workload: '29 checks on every platform that can run on a runner', ci: 'yes', run: 'see fsharp-wasm-edge', what: 'CI compiles GhostTodo.wasm and runs it on the host of fsharp-wasm-edge at a fixed revision.' },
    ],
  },
  {
    repo: 'fsharp-wasm-edge',
    summary: 'The host that runs modules on edge platforms.',
    suites: [
      { name: 'Platform matrix', count: 29, workload: '29 checks on 8 targets; the answers are compared: identical in 20 steps', ci: 'yes', run: 'node tests/platforms/run.mjs', what: 'Unicode, patches applied to a shadow, parallel requests, a rolling log, 404 / 405 / 400, CORS, the page, the canvas client below /canvas/; where there is storage, the state survives a restart.' },
      { name: 'Package checks', ci: 'yes', run: 'see .github/workflows/ci.yml', what: 'wrangler deploy --dry-run for Cloudflare and netlify build --offline for Netlify, without an account.' },
      { name: 'Live check', count: 29, duplicate: true, ci: 'no', run: 'node tests/platforms/live.mjs …', what: 'The same 29 checks against real deployments, run by the Deploy workflow after a deploy (not by CI), and tested against local servers. Against the live addresses on 2026-11-27: Cloudflare 29 of 29; Vercel and Netlify answer 503 until their shared store is set.' },
      { name: 'Workflow lint', ci: 'yes', run: 'actionlint', what: 'The workflows themselves.' },
    ],
  },
];

// ── Totals, derived ────────────────────────────────────────────────────────────────────────────────────────────────────

const named = tests.flatMap((r) => r.suites).filter((s) => s.count !== undefined && !s.duplicate);
export const totals = {
  /** named tests and checks, counted once (the platform checks are counted once, not per target) */
  tests: named.reduce((n, s) => n + (s.count ?? 0), 0),
  suites: tests.flatMap((r) => r.suites).length,
  repos: tests.length,
  demos: demos.length,
  kernels: kernels.length,
};

/** The big demos shown with a picture on the landing page and on /demos: WasmOS leads.  The first SCADA demos (four plants, the PLC) are in the list of earlier demos, below: the Mining control room is the SCADA demo to start with. */
export const featuredDemos = [
  {
    title: 'WasmOS: one F# program, four systems',
    badge: 'The universal shell',
    summary:
      'A small desktop (windows you drag, resize, minimise and maximise, a launcher, a menu, five apps) that is <b>Windows, macOS, Android or a Linux desktop</b> with one click. The model is a pure function (it also runs under .NET and is tested there); the module states the DOM and the page&rsquo;s CSS makes it look like each system. This is what the universal shell hosts: the same application in the chrome of the device it runs on.',
    image: '/img/demos/wasmos.jpg',
    alt: 'WasmOS on four systems at once: Windows, macOS, Android and a Linux desktop',
    href: `${pages}/demos/wasmos/`,
    source: 'https://github.com/fsharp-wasm/fsharp-wasm-embedded',
  },
  {
    title: 'Mining control room',
    badge: 'One page for each area',
    summary:
      'The control room of a copper concentrator: an <b>overview</b> of the whole plant, a page for crushing, milling, flotation, thickening and utilities with their process pictures, the faceplate of the drive you pick, the ISA-18.2 alarm summary, trends and a simulator. A menu switches between the areas and counts the alarms that wait in each. The values are a model, not a plant.',
    image: '/img/demos/mining.jpg',
    alt: 'The mining control room: the menu of the areas at the left, the overview with six figures, the four stages of the concentrator, the alarm strip and the plant control',
    href: `${pages}/demos/mining/`,
    source: sourceUrl('fsharp-wasm-scada', 'demos/Mining'),
  },
  {
    title: 'Widget editor',
    badge: 'Every command, many ways in',
    summary:
      'A design tool for widget layouts, itself written in F# and drawn onto one canvas. Every command is reachable by the pointer, by keys, from the toolbar, from the context menu and from the <b>command palette</b> (Ctrl+K), and <kbd>?</kbd> shows the keys and gestures: rulers, guides, a grid, zoom, align and distribute, layers, undo, templates, and the F# it exports.',
    image: '/img/demos/widget-editor.jpg',
    alt: 'The widget editor: a palette and the layers at the left, a design surface with a sign-in form between rulers, the inspector at the right',
    href: `${pages}/demos/widget-editor/`,
    source: sourceUrl('fsharp-wasm-ide', 'src/WidgetEditor'),
  },
  {
    title: 'Plot',
    badge: 'Charts that slide to new data',
    summary:
      'Bars, lines, areas, scatter, pie, donut, radar, gauge, funnel, treemap and waterfall, each described by one value and drawn by the scene graph. The numbers are columns of one document: new data or an undo makes the bars grow and shrink and a line become an area, and a chart that has arrived draws nothing.',
    image: '/img/demos/plot.jpg',
    alt: 'A chart of revenue by quarter: two series of bars in blue and green, a target line in amber with its break-even label, a legend below',
    href: `${pages}/demos/plot/`,
    source: sourceUrl('fsharp-wasm-graphics', 'demo/FSharp.Graphics.Browser.Plot'),
  },
  {
    title: 'Charts',
    badge: 'Ten million samples',
    summary: 'A line of ten million samples, a stream, five million points and 200 000 candles: a frame costs the pixels of the chart and not the points of the data.',
    image: '/img/demos/charts.jpg',
    alt: 'A line chart of ten million samples with spikes that every zoom still shows',
    href: `${pages}/demos/charts/`,
  },
  {
    title: 'Accounting grid',
    badge: 'A million journal lines',
    summary: 'A ledger as a pivot table that folds to its totals, turns and opens the lines behind a cell; the budget is written with formulas and every step is on a tape.',
    image: '/img/demos/accounting-grid.jpg',
    alt: 'The accounting grid: a pivot table of accounts by periods with totals',
    href: `${pages}/demos/accounting-grid/`,
  },
];

/** What has no page to open yet, and what was seen when: the address answered 404 on the day.  Checked by `scripts/refresh.mjs` (step demos), not written from memory. */
export const notLive: { title: string; what: string; url: string; source: { repo: Repo; path: string } }[] = [
  { title: 'Forecast', what: 'the forecast model of a company over time, as an application', url: `${pages}/demos/forecast/`, source: { repo: 'fsharp-wasm-runtime', path: 'demos/forecast' } },
  { title: 'Workflow editor', what: 'the editor of flows: steps joined by typed wires', url: `${site}/fsharp-wasm-workflow/`, source: { repo: 'fsharp-wasm-workflow', path: '' } },
];
