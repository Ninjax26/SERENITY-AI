import test from 'node:test';
import assert from 'node:assert/strict';
import { paths, legacyDestination } from '../src/lib/destinations.ts';

test('legacy bookmarks resolve to canonical tool pages', () => {
  for (const [key, path] of Object.entries({chat: paths.chat, mood: paths.mood,
    mindfulness: paths.mindfulness, wellnessinsights: paths.dashboard, smartjournaling: paths.journal})) {
    assert.equal(legacyDestination('?' + key), path);
  }
});

test('unrelated query values do not open a tool', () => {
  assert.equal(legacyDestination('?utm_source=mood'), undefined);
  assert.equal(legacyDestination('?code=chat'), undefined);
});
