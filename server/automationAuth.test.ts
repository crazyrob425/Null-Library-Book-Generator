import test from 'node:test';
import assert from 'node:assert/strict';
import { authorizeAutomationToken, readAutomationTokenFromUrl } from './automationAuth.ts';

test('rejects a connection when the server token is missing', () => {
  assert.equal(authorizeAutomationToken('client-token', ''), false);
  assert.equal(authorizeAutomationToken('client-token', undefined), false);
});

test('rejects a connection when the client token is missing or wrong', () => {
  assert.equal(authorizeAutomationToken('', 'server-token'), false);
  assert.equal(authorizeAutomationToken(undefined, 'server-token'), false);
  assert.equal(authorizeAutomationToken('other-token', 'server-token'), false);
});

test('accepts a connection only when the tokens match', () => {
  assert.equal(authorizeAutomationToken('server-token', 'server-token'), true);
});

test('reads the token from the websocket request URL', () => {
  assert.equal(readAutomationTokenFromUrl('/?token=abc123'), 'abc123');
  assert.equal(readAutomationTokenFromUrl('/'), '');
  assert.equal(readAutomationTokenFromUrl(undefined), '');
});
