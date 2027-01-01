import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mergeGeneratedChapter, mergeGeneratedToc } from './manuscriptMerge.ts';
import type { Chapter } from '../types.ts';

const chapter = (overrides: Partial<Chapter> = {}): Chapter => ({
  chapter: 1,
  title: 'The Door',
  summary: 'A door opens.',
  ...overrides,
});

describe('mergeGeneratedChapter', () => {
  it('keeps a chapter that finished streaming after Generate Full Book snapshotted a partial draft', () => {
    const snapshot = chapter({ content: 'The door' });
    const live = chapter({ content: 'The door opened onto a quiet street, and Mara stepped through.' });
    const generated = chapter({ content: 'The door' });

    const merged = mergeGeneratedChapter(live, snapshot, generated);

    assert.equal(merged.content, live.content);
  });

  it('writes generated content when the live chapter is unchanged from the snapshot', () => {
    const snapshot = chapter({ content: undefined });
    const live = chapter({ content: undefined });
    const generated = chapter({ content: 'A complete generated chapter.' });

    const merged = mergeGeneratedChapter(live, snapshot, generated);

    assert.equal(merged.content, 'A complete generated chapter.');
  });

  it('does not restore a stale illustration over one that finished during the run', () => {
    const snapshot = chapter({ content: 'Done.', imageUrl: undefined });
    const live = chapter({ content: 'Done.', imageUrl: 'data:image/png;base64,live' });
    const generated = chapter({ content: 'Done.', imageUrl: 'data:image/png;base64,stale' });

    const merged = mergeGeneratedChapter(live, snapshot, generated);

    assert.equal(merged.imageUrl, live.imageUrl);
  });
});

describe('mergeGeneratedToc', () => {
  it('preserves later live chapters while filling empty ones from the generation run', () => {
    const snapshot = [
      chapter({ chapter: 1, content: 'Partial' }),
      chapter({ chapter: 2, title: 'Next', content: undefined }),
    ];
    const live = [
      chapter({ chapter: 1, content: 'Partial chapter now complete.' }),
      chapter({ chapter: 2, title: 'Next', content: undefined }),
    ];
    const generated = [
      chapter({ chapter: 1, content: 'Partial' }),
      chapter({ chapter: 2, title: 'Next', content: 'Generated chapter two.' }),
    ];

    const merged = mergeGeneratedToc(live, snapshot, generated);

    assert.equal(merged[0].content, 'Partial chapter now complete.');
    assert.equal(merged[1].content, 'Generated chapter two.');
  });
});
