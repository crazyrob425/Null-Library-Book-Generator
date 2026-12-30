import test from 'node:test';
import assert from 'node:assert/strict';
import { applyChapterDraft, chapterDraftChanged } from './chapterDraft.ts';

const outline = () => ({
  title: 'Draft Book',
  subtitle: 'Keep the edits',
  tableOfContents: [
    { chapter: 1, title: 'One', summary: 'First', content: 'Original chapter one.' },
    { chapter: 2, title: 'Two', summary: 'Second', content: 'Original chapter two.' },
  ],
});

test('chapterDraftChanged ignores an untouched buffer', () => {
  assert.equal(chapterDraftChanged('Original chapter one.', 'Original chapter one.'), false);
  assert.equal(chapterDraftChanged(undefined, ''), false);
});

test('chapterDraftChanged detects typed prose that was never saved', () => {
  assert.equal(
    chapterDraftChanged('Original chapter one.', 'Original chapter one.\n\nA paragraph the author just typed.'),
    true,
  );
});

test('applyChapterDraft keeps the edited chapter and leaves the others alone', () => {
  const next = applyChapterDraft(outline(), {
    chapterIndex: 0,
    content: 'Original chapter one.\n\nA paragraph the author just typed.',
  });
  assert.equal(next.tableOfContents[0].content, 'Original chapter one.\n\nA paragraph the author just typed.');
  assert.equal(next.tableOfContents[1].content, 'Original chapter two.');
  assert.equal(next.title, 'Draft Book');
});

test('applyChapterDraft is a no-op when the draft matches storage or is missing', () => {
  const current = outline();
  assert.equal(applyChapterDraft(current, null), current);
  assert.equal(
    applyChapterDraft(current, { chapterIndex: 0, content: 'Original chapter one.' }),
    current,
  );
  assert.equal(
    applyChapterDraft(current, { chapterIndex: 9, content: 'no such chapter' }),
    current,
  );
});
