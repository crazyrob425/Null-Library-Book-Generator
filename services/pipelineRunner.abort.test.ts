import test from 'node:test';
import assert from 'node:assert/strict';
import { PipelineRunner } from './pipelineRunner.ts';

const authorProfile = {
  name: 'Ada',
  contact: '',
  bio: '',
  expertise: '',
  birthday: '',
  socialMedia: {},
  photo: null,
  actionPhoto: null,
  criticReviews: [],
  autoGenerate: false,
};

test('abort marks the runner cancelled and records the reason', () => {
  const runner = new PipelineRunner({
    topic: 'test',
    bookGenre: 'fiction',
    authorProfile,
  });
  runner.abort('Closed by user');
  assert.equal(runner.state.aborted, true);
  assert.equal(runner.state.abortReason, 'Closed by user');
});

test('a run aborted before start reports abort instead of done', async () => {
  let done = false;
  let abortReason = '';
  const runner = new PipelineRunner(
    {
      topic: 'test',
      bookGenre: 'fiction',
      authorProfile,
    },
    {
      onDone: () => {
        done = true;
      },
      onAbort: (reason) => {
        abortReason = reason;
      },
    },
  );
  runner.abort('Closed by user');
  await runner.run();
  assert.equal(done, false);
  assert.equal(abortReason, 'Closed by user');
});
