import assert from 'node:assert/strict';
import test from 'node:test';

import { validateSightingInput } from './validation';

test('trims sighting fields and keeps the observation date', () => {
  const result = validateSightingInput({
    birdId: ' european-robin ',
    observedAt: '2026-01-02T10:00:00.000Z',
    location: ' Garden hide ',
    notes: ' Near the feeder '
  });

  assert.deepEqual(result, {
    birdId: 'european-robin',
    observedAt: '2026-01-02T10:00:00.000Z',
    location: 'Garden hide',
    notes: 'Near the feeder'
  });
});

test('requires a bird', () => {
  assert.throws(() => validateSightingInput({ birdId: ' ', location: 'Garden' }), /Choose a bird/);
});

test('requires a location', () => {
  assert.throws(() => validateSightingInput({ birdId: 'european-robin', location: ' ' }), /Add a location/);
});

test('rejects an invalid observation date', () => {
  assert.throws(
    () => validateSightingInput({ birdId: 'european-robin', location: 'Garden', observedAt: 'not-a-date' }),
    /Invalid observation date/
  );
});
