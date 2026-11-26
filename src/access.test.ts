import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isAllowedOrigin, parsePrivateOrigin, requiresAccessKey } from './access.ts';

const remote = 'https://english.example.ts.net';

test('private access accepts only a bare HTTPS origin', () => {
  assert.equal(parsePrivateOrigin(remote + '/'), remote);
  assert.equal(parsePrivateOrigin(undefined), undefined);
  for (const value of ['http://english.example.ts.net', remote + '/login', remote + '?key=test', remote + '#token', 'https://user:pass@english.example.ts.net', 'not a URL']) {
    assert.throws(() => parsePrivateOrigin(value), /PRIVATE_ORIGIN/);
  }
});

test('private reverse proxy requires a key even though the listener remains loopback', () => {
  assert.equal(requiresAccessKey(true, undefined), false);
  assert.equal(requiresAccessKey(false, undefined), true);
  assert.equal(requiresAccessKey(true, remote), true);
});

test('exact private HTTPS origin works with preserved and rewritten upstream hosts', () => {
  assert.equal(isAllowedOrigin(new URL(remote.replace('https:', 'http:') + '/api/voice'), remote, remote), true);
  assert.equal(isAllowedOrigin(new URL('http://127.0.0.1:4173/api/voice'), remote, remote), true);
});

test('private access rejects insecure, lookalike, wrong-port and null origins', () => {
  const url = new URL('http://english.example.ts.net/api/voice');
  for (const origin of ['http://english.example.ts.net', remote + '.evil.test', remote + ':444', 'null', 'https://evil.test']) {
    assert.equal(isAllowedOrigin(url, origin, remote), false);
  }
});

test('local same-origin requests and clients without Origin still work', () => {
  const url = new URL('http://127.0.0.1:4173/api/voice');
  assert.equal(isAllowedOrigin(url, 'http://127.0.0.1:4173', remote), true);
  assert.equal(isAllowedOrigin(url, undefined, remote), true);
  assert.equal(isAllowedOrigin(url, 'http://127.0.0.1:9999', remote), false);
});
