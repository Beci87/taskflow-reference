import test from 'node:test';
import assert from 'node:assert/strict';
import { ALLOWED_PRIORITIES } from '../src/tasks/taskDomain.js';

test('TaskFlow baseline: engedélyezett prioritási szintek elérhetők', () => {
  assert.deepEqual(ALLOWED_PRIORITIES, ['LOW', 'MEDIUM', 'HIGH']);
});
