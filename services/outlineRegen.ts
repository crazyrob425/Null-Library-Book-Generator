import type { BookOutline, Chapter } from '../types';

/**
 * Apply an outline-only regeneration onto the book the author already has.
 *
 * The model is asked for titles and summaries, not chapter bodies. A response
 * that omits `content` (or sends an empty string) must not erase prose,
 * illustrations, or the story bible already stored on the outline.
 */
export function applyRegeneratedOutline(
  current: BookOutline,
  incoming: Partial<BookOutline> | null | undefined,
): BookOutline {
  const nextChapters = incoming?.tableOfContents;
  if (!Array.isArray(nextChapters) || nextChapters.length === 0) {
    throw new Error(
      'Regeneration returned no chapters. The existing manuscript was left unchanged.',
    );
  }

  const previous = current.tableOfContents ?? [];
  const sameLength = nextChapters.length === previous.length;
  const matchedByNumber = new Set<Chapter>();

  const tableOfContents: Chapter[] = nextChapters.map((raw, index) => {
    const chapter = raw && typeof raw === 'object' ? raw : {};
    let source: Chapter | undefined;
    if (typeof chapter.chapter === 'number') {
      source = previous.find((item) => item.chapter === chapter.chapter);
    }
    if (source) matchedByNumber.add(source);

    const chapterNumber =
      typeof chapter.chapter === 'number' ? chapter.chapter : (source?.chapter ?? index + 1);

    return {
      ...(source ?? {}),
      chapter: chapterNumber,
      title: nonEmptyString(chapter.title) ?? source?.title ?? `Chapter ${chapterNumber}`,
      summary: typeof chapter.summary === 'string' ? chapter.summary : (source?.summary ?? ''),
      isGeneratingPrompt: false,
      isGeneratingImage: false,
    };
  });

  // Same-sized rewrite that renumbered every chapter: keep each body with its position.
  // A shorter list is a partial reply, so leftover prose is appended instead of dropped.
  if (matchedByNumber.size === 0 && sameLength) {
    previous.forEach((source, index) => {
      tableOfContents[index] = {
        ...tableOfContents[index],
        content: source.content,
        imagePrompt: source.imagePrompt,
        imageUrl: source.imageUrl,
        illustrationStyle: source.illustrationStyle,
        embeddings: source.embeddings,
      };
    });
  } else {
    for (const source of previous) {
      if (matchedByNumber.has(source)) continue;
      if (!source.content || source.content.trim().length === 0) continue;
      tableOfContents.push({
        ...source,
        isGeneratingPrompt: false,
        isGeneratingImage: false,
      });
    }
  }

  return {
    ...current,
    title: nonEmptyString(incoming?.title) ?? current.title,
    subtitle: typeof incoming?.subtitle === 'string' ? incoming.subtitle : current.subtitle,
    tableOfContents,
  };
}

function nonEmptyString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value : undefined;
}
