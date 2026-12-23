import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const indicator = readFileSync(join(here, 'StepIndicator.tsx'), 'utf8');
const app = readFileSync(join(here, '../../App.tsx'), 'utf8');

test('StepIndicator invokes the same click callback App passes', () => {
  assert.match(app, /<StepIndicator[^>]*onStepClick=\{handleStepChange\}/);
  assert.match(indicator, /onStepClick:\s*\(step:\s*AppStep\)\s*=>\s*void/);
  assert.match(indicator, /\{\s*currentStep,\s*onStepClick\s*\}/);
  assert.match(indicator, /onClick=\{\(\)\s*=>\s*onStepClick\(step\.id\)\}/);
  assert.doesNotMatch(indicator, /\bsetStep\b/);
});
