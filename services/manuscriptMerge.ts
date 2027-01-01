import type { Chapter } from '../types.ts';

const fieldChanged = (current?: string, snapshot?: string): boolean =>
  (current || '') !== (snapshot || '');

/**
 * Merge a Generate Full Book result into the live chapter.
 *
 * Full-manuscript generation snapshots the outline at click time, then writes
 * chapters back as each batch finishes. If a chapter stream, regen, or edit
 * landed after that snapshot, keep the live fields instead of restoring the
 * stale snapshot.
 */
export const mergeGeneratedChapter = (
  current: Chapter,
  snapshot: Chapter,
  generated: Chapter | undefined,
): Chapter => {
  if (!generated) return current;

  return {
    ...current,
    content: fieldChanged(current.content, snapshot.content)
      ? current.content
      : (generated.content ?? current.content),
    imagePrompt: fieldChanged(current.imagePrompt, snapshot.imagePrompt)
      ? current.imagePrompt
      : (generated.imagePrompt ?? current.imagePrompt),
    imageUrl: fieldChanged(current.imageUrl, snapshot.imageUrl)
      ? current.imageUrl
      : (generated.imageUrl ?? current.imageUrl),
    illustrationStyle: current.illustrationStyle ?? generated.illustrationStyle,
  };
};

export const mergeGeneratedToc = (
  currentToc: Chapter[],
  snapshotToc: Chapter[],
  generatedToc: Array<Chapter | undefined>,
): Chapter[] =>
  currentToc.map((chapter, index) =>
    mergeGeneratedChapter(chapter, snapshotToc[index] ?? chapter, generatedToc[index]),
  );
