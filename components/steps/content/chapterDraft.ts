export interface ChapterDraft {
  chapterIndex: number;
  content: string;
}

interface DraftableChapter {
  content?: string;
}

interface DraftableOutline {
  tableOfContents: DraftableChapter[];
}

/** True when the editor buffer differs from the chapter stored on the outline. */
export function chapterDraftChanged(stored: string | undefined, edited: string): boolean {
  return (stored || '') !== edited;
}

/**
 * Copy an in-progress editor draft onto the outline.
 * Other chapters, images, and outline metadata stay unchanged.
 */
export function applyChapterDraft<T extends DraftableOutline>(
  outline: T,
  draft: ChapterDraft | null | undefined,
): T {
  if (!draft) return outline;
  if (draft.chapterIndex < 0 || draft.chapterIndex >= outline.tableOfContents.length) {
    return outline;
  }
  const current = outline.tableOfContents[draft.chapterIndex];
  if (!chapterDraftChanged(current.content, draft.content)) return outline;
  return {
    ...outline,
    tableOfContents: outline.tableOfContents.map((chapter, index) =>
      index === draft.chapterIndex ? { ...chapter, content: draft.content } : chapter,
    ),
  };
}
