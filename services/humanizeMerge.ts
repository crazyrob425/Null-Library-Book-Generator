export interface HumanizeChapter {
  chapter: number;
  title: string;
  summary: string;
  content?: string;
  imagePrompt?: string;
  imageUrl?: string;
  illustrationStyle?: string;
  isGeneratingPrompt?: boolean;
  isGeneratingImage?: boolean;
}

export interface HumanizeOutline {
  title: string;
  subtitle: string;
  tableOfContents: HumanizeChapter[];
  bookBible?: unknown;
  bookGenre?: unknown;
  researchContext?: unknown;
}

/**
 * Apply a humanize pass onto the latest outline without clobbering chapters
 * whose prose changed while the pass was running.
 *
 * `snapshot` is the table of contents captured when humanize started.
 * `humanized` is the pass result for those same indexes.
 * If the live chapter text no longer matches the snapshot, the live chapter
 * is kept so a concurrent edit or AI rewrite is not overwritten.
 */
export function mergeHumanizedOutline<T extends HumanizeOutline>(
  latest: T,
  snapshot: HumanizeChapter[],
  humanized: HumanizeChapter[],
): T {
  return {
    ...latest,
    tableOfContents: latest.tableOfContents.map((chapter, index) => {
      const before = snapshot[index];
      const after = humanized[index];
      if (!before || !after) return chapter;
      if ((chapter.content ?? '') !== (before.content ?? '')) return chapter;
      return {
        ...chapter,
        content: after.content,
      };
    }),
  };
}
