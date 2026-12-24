import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeHumanizedOutline } from './humanizeMerge.ts';

const outline = (chapters: { chapter: number; title: string; summary: string; content?: string; imageUrl?: string }[]) => ({
  title: 'Test Book',
  subtitle: 'A subtitle',
  tableOfContents: chapters,
});

test('replaces chapter prose when the live text still matches the humanize snapshot', () => {
  const snapshot = [
    { chapter: 1, title: 'One', summary: 's1', content: 'original one' },
    { chapter: 2, title: 'Two', summary: 's2', content: 'original two' },
  ];
  const humanized = [
    { ...snapshot[0], content: 'humanized one' },
    { ...snapshot[1], content: 'humanized two' },
  ];

  const merged = mergeHumanizedOutline(outline(snapshot), snapshot, humanized);

  assert.equal(merged.tableOfContents[0].content, 'humanized one');
  assert.equal(merged.tableOfContents[1].content, 'humanized two');
});

test('keeps a chapter that was rewritten while humanize was running', () => {
  const snapshot = [
    { chapter: 1, title: 'One', summary: 's1', content: 'original one', imageUrl: 'img-1' },
    { chapter: 2, title: 'Two', summary: 's2', content: 'original two' },
  ];
  const live = outline([
    snapshot[0],
    { ...snapshot[1], content: 'author rewrite of chapter two' },
  ]);
  const humanized = [
    { ...snapshot[0], content: 'humanized one' },
    { ...snapshot[1], content: 'humanized two' },
  ];

  const merged = mergeHumanizedOutline(live, snapshot, humanized);

  assert.equal(merged.tableOfContents[0].content, 'humanized one');
  assert.equal(merged.tableOfContents[1].content, 'author rewrite of chapter two');
  assert.equal(merged.tableOfContents[0].imageUrl, 'img-1');
});

test('preserves outline metadata from the latest book, not the stale snapshot', () => {
  const snapshot = [{ chapter: 1, title: 'One', summary: 's1', content: 'original' }];
  const latest = {
    ...outline(snapshot),
    title: 'Updated Title',
    bookBible: { characters: [], locations: [], keyEvents: [], themes: ['hope'] },
  };
  const humanized = [{ ...snapshot[0], content: 'humanized' }];

  const merged = mergeHumanizedOutline(latest, snapshot, humanized);

  assert.equal(merged.title, 'Updated Title');
  assert.deepEqual(merged.bookBible?.themes, ['hope']);
  assert.equal(merged.tableOfContents[0].content, 'humanized');
});
