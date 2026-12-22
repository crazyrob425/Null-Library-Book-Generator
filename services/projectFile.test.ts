import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { restoredProjectFromFile } from './projectFile.ts';

const outline = {
  title: 'Loaded Book',
  subtitle: 'A subtitle',
  tableOfContents: [{ chapter: 1, title: 'One', summary: 'Start' }],
};

describe('restoredProjectFromFile', () => {
  it('replaces omitted cover, marketing, and outline with empty values', () => {
    const restored = restoredProjectFromFile({
      currentStep: 1,
      marketReport: { trendAnalysis: 'trend' },
      bookOutline: outline,
    });

    assert.equal(restored.bookCoverUrl, null);
    assert.equal(restored.kdpMarketingInfo, null);
    assert.equal(restored.authorProfile, null);
    assert.equal(restored.bookBible, null);
    assert.equal(restored.researchContext, null);
    assert.equal(restored.automationPayload, null);
    assert.equal(restored.selectedGenre, null);
    assert.deepEqual(restored.bookOutline, outline);
    assert.equal(restored.currentStep, 1);
  });

  it('restores Market Research when currentStep is 0', () => {
    const restored = restoredProjectFromFile({
      mode: 0,
      currentStep: 0,
      marketReport: null,
      bookOutline: null,
    });

    assert.equal(restored.currentStep, 0);
    assert.equal(restored.mode, 0);
    assert.equal(restored.bookOutline, null);
    assert.equal(restored.hasViewedReport, false);
  });

  it('keeps explicit nulls instead of treating them as missing', () => {
    const restored = restoredProjectFromFile({
      currentStep: 4,
      bookOutline: outline,
      bookCoverUrl: null,
      kdpMarketingInfo: null,
      marketReport: { trendAnalysis: 'trend' },
    });

    assert.equal(restored.bookCoverUrl, null);
    assert.equal(restored.kdpMarketingInfo, null);
    assert.equal(restored.currentStep, 4);
  });

  it('falls back to Market Research when a later step has no outline', () => {
    const restored = restoredProjectFromFile({
      currentStep: 4,
      bookOutline: null,
      bookCoverUrl: 'data:image/png;base64,abc',
    });

    assert.equal(restored.currentStep, 0);
    assert.equal(restored.bookOutline, null);
    assert.equal(restored.bookCoverUrl, 'data:image/png;base64,abc');
  });
});
