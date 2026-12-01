import test from 'node:test';
import assert from 'node:assert/strict';
import { syncEditorDraft, type EditorSyncState } from './editorDraft.ts';

const saved = 'The original chapter prose.';

function dirty(): EditorSyncState {
  return {
    chapterIndex: 0,
    storedContent: saved,
    draft: `${saved}\n\nA paragraph the author just typed and has not saved.`,
  };
}

test('outline updates that do not change stored chapter text keep the unsaved draft', () => {
  const previous = dirty();
  // Story-bible extraction, illustration style, and image-prompt edits all
  // replace the outline object while leaving this chapter's content string alone.
  const next = syncEditorDraft(previous, { chapterIndex: 0, storedContent: saved });
  assert.equal(next, previous);
  assert.match(next.draft, /has not saved/);
});

test('a new stored chapter replaces the draft', () => {
  const generated = 'The full chapter returned by generation.';
  const next = syncEditorDraft(dirty(), { chapterIndex: 0, storedContent: generated });
  assert.equal(next.draft, generated);
  assert.equal(next.storedContent, generated);
});

test('selecting another chapter loads that chapter, not the previous draft', () => {
  const other = 'Chapter two, already saved.';
  const next = syncEditorDraft(dirty(), { chapterIndex: 1, storedContent: other });
  assert.equal(next.chapterIndex, 1);
  assert.equal(next.draft, other);
});

test('clearing stored content clears the draft', () => {
  const next = syncEditorDraft(dirty(), { chapterIndex: 0, storedContent: '' });
  assert.equal(next.draft, '');
});
