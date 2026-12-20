interface PackableChapter {
  chapter?: number;
  content?: string;
}

interface PackableOutline {
  tableOfContents?: PackableChapter[];
}

export function chaptersMissingContent(outline: PackableOutline | null | undefined): PackableChapter[] {
  if (!outline?.tableOfContents?.length) return [];
  return outline.tableOfContents.filter(
    (chapter) => !chapter.content || chapter.content.trim().length === 0
  );
}

export function assertManuscriptComplete(outline: PackableOutline | null | undefined): asserts outline is PackableOutline {
  if (!outline?.tableOfContents?.length) {
    throw new Error('Cannot package: book outline is missing or has no chapters.');
  }

  const missing = chaptersMissingContent(outline);
  if (missing.length > 0) {
    const labels = missing.map((chapter) => String(chapter.chapter ?? '?')).join(', ');
    throw new Error(
      `Cannot package: chapter(s) ${labels} have no written content. Generate every chapter before exporting.`
    );
  }
}

/** Deep-copy the outline for export. Refuses incomplete manuscripts instead of dropping chapters. */
export function cloneOutlineForPackaging<T extends PackableOutline>(outline: T): T {
  assertManuscriptComplete(outline);
  return JSON.parse(JSON.stringify(outline)) as T;
}
