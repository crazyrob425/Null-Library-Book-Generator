/**
 * Chapter editor draft sync.
 *
 * The manuscript editor keeps unsaved keystrokes in local state. The parent
 * outline is replaced often for reasons that do not change the stored
 * chapter text: story-bible extraction after generation, illustration style
 * clicks, and every keystroke in the image prompt. Those updates must not
 * reload the textarea from the last saved chapter.
 *
 * Stored text is applied only when the user selects a different chapter, or
 * when that stored text itself changes (generation, save, regeneration).
 */

export interface EditorSyncState {
  chapterIndex: number | null;
  storedContent: string;
  draft: string;
}

export function syncEditorDraft(
  previous: EditorSyncState,
  next: { chapterIndex: number | null; storedContent: string },
): EditorSyncState {
  if (
    previous.chapterIndex !== next.chapterIndex ||
    previous.storedContent !== next.storedContent
  ) {
    return {
      chapterIndex: next.chapterIndex,
      storedContent: next.storedContent,
      draft: next.storedContent,
    };
  }
  return previous;
}
