import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const appSource = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '..', 'App.tsx'),
  'utf8',
);

test('App exposes a Next Step control that advances the wizard', () => {
  assert.match(
    appSource,
    /Next Step/,
    'Without a Next Step control the outline, write, illustrate, and review steps are unreachable after market research.',
  );
  assert.match(
    appSource,
    /setCurrentStep\(\s*(?:s|step)\s*=>\s*(?:s|step)\s*\+\s*1\s*\)/,
    'Next Step must increment currentStep so the author can leave the outline.',
  );
});

test('Next Step stays disabled until canProceed allows the current step', () => {
  assert.match(
    appSource,
    /disabled=\{\s*!canProceed\(\)\s*\}/,
    'Forward navigation must stay gated by canProceed so empty steps cannot be skipped.',
  );
});

test('authors can step backward from later wizard screens', () => {
  assert.match(
    appSource,
    /setCurrentStep\(\s*(?:s|step)\s*=>\s*(?:s|step)\s*-\s*1\s*\)/,
    'A Back control is required to return to earlier steps after advancing.',
  );
});
