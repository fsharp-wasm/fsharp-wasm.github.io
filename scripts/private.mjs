// What the site may say of the private repositories: the school and the logistics application are named as what they are, never by repository or name; what names anything
// else that is private (the finance connectors, the outreach space, the tax authority they serve) is not published.  One place, used by every generator.

// the school and the logistics application may be named as what they are, never by repository; anything else private stops that document (it is skipped and said)
export const KIND = [[/fsharp-wasm-teach|\bTeach\b/g, "the school application"], [/fsharp-wasm-logistic|\bLogistic\b/g, "the logistics application"], [/(?<=\*\*)teach(?=\*\*)/g, "the school application"], [/(?<=, )teach(?=[,;])/g, "school"], [/(?<=, )logistic(?=[,;])/g, "logistics"]];
export const kind = (t) => KIND.reduce((x, [re, to]) => x.replace(new RegExp(`\\s*\\(\`?(?:${re.source})\`?\\)`, "g"), "").replace(re, to), t);
export const PRIVATE = /fsharp-wasm-(finance-connectors|outreach)|finance-connectors|\bZRA\b|Zambia Revenue|Smart Invoice/i;
/** A text of a repository made fit for the site: the school and logistics applications named as what they are; the lines that name anything else private are dropped and counted. */
export const clean = (text) => { const lines = kind(text).split("\n"); const kept = lines.filter((l) => !PRIVATE.test(l)); return { text: kept.join("\n"), dropped: lines.length - kept.length }; };

