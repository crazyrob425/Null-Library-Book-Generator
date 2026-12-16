import test from 'node:test';
import assert from 'node:assert/strict';
import { applyRegeneratedOutline } from './outlineRegen.ts';
import type { BookOutline } from '../types.ts';

const manuscript: BookOutline = {
  title: 'Original Title',
  subtitle: 'Original Subtitle',
  bookBible: {
    characters: [{ name: 'Ada', description: 'Protagonist', role: 'lead', firstAppearance: 1 }],
    locations: [],
    keyEvents: [],
    themes: ['loyalty'],
  },
  tableOfContents: [
    {
      chapter: 1,
      title: 'Old One',
      summary: 'Old summary one',
      content: 'Chapter one prose that must survive.',
      imageUrl: 'data:image/png;base64,aaa',
      imagePrompt: 'a lighthouse',
    },
    {
      chapter: 2,
      title: 'Old Two',
      summary: 'Old summary two',
      content: 'Chapter two prose that must survive.',
    },
  ],
};

test('outline regeneration keeps stored prose, illustrations, and the story bible', () => {
  const revised = applyRegeneratedOutline(manuscript, {
    title: 'Revised Title',
    subtitle: 'Revised Subtitle',
    tableOfContents: [
      { chapter: 1, title: 'New One', summary: 'New summary one', content: '' },
      { chapter: 2, title: 'New Two', summary: 'New summary two' },
    ],
  });

  assert.equal(revised.title, 'Revised Title');
  assert.equal(revised.subtitle, 'Revised Subtitle');
  assert.equal(revised.tableOfContents.length, 2);
  assert.equal(revised.tableOfContents[0].title, 'New One');
  assert.equal(revised.tableOfContents[0].summary, 'New summary one');
  assert.equal(revised.tableOfContents[0].content, 'Chapter one prose that must survive.');
  assert.equal(revised.tableOfContents[0].imageUrl, 'data:image/png;base64,aaa');
  assert.equal(revised.tableOfContents[0].imagePrompt, 'a lighthouse');
  assert.equal(revised.tableOfContents[1].content, 'Chapter two prose that must survive.');
  assert.equal(revised.bookBible?.characters[0].name, 'Ada');
  assert.deepEqual(revised.bookBible?.themes, ['loyalty']);
});

test('a same-length rewrite that renumbers chapters keeps each body in place', () => {
  const revised = applyRegeneratedOutline(manuscript, {
    title: 'Revised Title',
    subtitle: 'Revised Subtitle',
    tableOfContents: [
      { chapter: 10, title: 'Renamed One', summary: 'S1' },
      { chapter: 11, title: 'Renamed Two', summary: 'S2' },
    ],
  });

  assert.equal(revised.tableOfContents.length, 2);
  assert.equal(revised.tableOfContents[0].content, 'Chapter one prose that must survive.');
  assert.equal(revised.tableOfContents[1].content, 'Chapter two prose that must survive.');
  assert.equal(revised.tableOfContents[0].title, 'Renamed One');
});

test('a shorter outline appends written chapters the reply dropped', () => {
  const revised = applyRegeneratedOutline(manuscript, {
    title: 'Revised Title',
    subtitle: 'Revised Subtitle',
    tableOfContents: [{ chapter: 1, title: 'Only One', summary: 'S1' }],
  });

  assert.equal(revised.tableOfContents.length, 2);
  assert.equal(revised.tableOfContents[0].content, 'Chapter one prose that must survive.');
  assert.equal(revised.tableOfContents[1].chapter, 2);
  assert.equal(revised.tableOfContents[1].content, 'Chapter two prose that must survive.');
});

test('an empty regeneration does not replace the manuscript', () => {
  assert.throws(
    () => applyRegeneratedOutline(manuscript, { title: 'Nope', subtitle: '', tableOfContents: [] }),
    /left unchanged/,
  );
  assert.throws(
    () => applyRegeneratedOutline(manuscript, { title: 'Nope', subtitle: '' }),
    /left unchanged/,
  );
});
