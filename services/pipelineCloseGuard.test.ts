import test from 'node:test';
import assert from 'node:assert/strict';
import { pipelineCloseNeedsConfirm } from './pipelineCloseGuard.ts';

test('closing during a run or gate requires confirmation', () => {
  assert.match(pipelineCloseNeedsConfirm('running', false) ?? '', /discarded/i);
  assert.match(pipelineCloseNeedsConfirm('gate', false) ?? '', /discarded/i);
});

test('closing after completion without loading requires confirmation', () => {
  assert.match(pipelineCloseNeedsConfirm('done', true) ?? '', /manuscript/i);
  assert.equal(pipelineCloseNeedsConfirm('done', false), null);
});

test('setup and aborted closes do not need confirmation', () => {
  assert.equal(pipelineCloseNeedsConfirm('setup', false), null);
  assert.equal(pipelineCloseNeedsConfirm('aborted', false), null);
});
