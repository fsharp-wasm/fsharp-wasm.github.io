import type { CollectionEntry } from 'astro:content';

type Doc = CollectionEntry<'docs'>;
const byOrder = (a: Doc, b: Doc) => (a.data.order ?? 99) - (b.data.order ?? 99) || a.data.title.localeCompare(b.data.title);

/** The documents in groups: a group stands where its first document stands; a document without a group is in "Start". */
export const groupDocs = (docs: Doc[]) => {
  const groups = new Map<string, Doc[]>();
  for (const d of [...docs].sort(byOrder)) {
    const g = d.data.group ?? 'Start';
    groups.set(g, [...(groups.get(g) ?? []), d]);
  }
  return [...groups].map(([name, docs]) => ({ name, docs }));
};
