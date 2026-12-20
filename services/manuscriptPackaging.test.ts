import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assertManuscriptComplete,
  chaptersMissingContent,
  cloneOutlineForPackaging,
} from './manuscriptPackaging.ts';

const chapter = (n: number, content?: string) => ({
  chapter: n,
  title: `Chapter ${n}`,
  summary: `Summary ${n}`,
  content,
});

const outline = (chapters: ReturnType<typeof chapter>[]) => ({
  title: 'Test Book',
  subtitle: 'A subtitle',
  tableOfContents: chapters,
});

test('cloneOutlineForPackaging keeps every written chapter, including later ones', () => {
  const source = outline([
    chapter(1, 'Opening prose.'),
    chapter(2, 'Middle prose.'),
    chapter(3, 'Closing prose.'),
  ]);

  const packaged = cloneOutlineForPackaging(source);

  assert.equal(packaged.tableOfContents.length, 3);
  assert.equal(packaged.tableOfContents[2].content, 'Closing prose.');
  assert.notEqual(packaged, source);
  assert.notEqual(packaged.tableOfContents, source.tableOfContents);
});

test('cloneOutlineForPackaging refuses a manuscript whose later chapters are still empty', () => {
  const source = outline([
    chapter(1, 'Opening prose.'),
    chapter(2, 'Middle prose.'),
    chapter(3, ''),
    chapter(4),
  ]);

  assert.deepEqual(
    chaptersMissingContent(source).map((ch) => ch.chapter),
    [3, 4]
  );
  assert.throws(
    () => cloneOutlineForPackaging(source),
    /chapter\(s\) 3, 4 have no written content/
  );
  assert.equal(source.tableOfContents.length, 4);
  assert.equal(source.tableOfContents[1].content, 'Middle prose.');
});

test('assertManuscriptComplete refuses a hole in the middle of the table of contents', () => {
  const source = outline([
    chapter(1, 'Opening prose.'),
    chapter(2, '   '),
    chapter(3, 'Closing prose.'),
  ]);

  assert.throws(
    () => assertManuscriptComplete(source),
    /chapter\(s\) 2 have no written content/
  );
});

test('assertManuscriptComplete refuses an outline with no chapters', () => {
  assert.throws(
    () => assertManuscriptComplete(outline([])),
    /missing or has no chapters/
  );
});
