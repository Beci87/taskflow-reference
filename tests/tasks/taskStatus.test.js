import test from 'node:test';
import assert from 'node:assert/strict';
import { changeTaskStatus, BusinessRuleError, ValidationError } from '../../src/tasks/taskDomain.js';

test('TC-01 (happy path): felelőssel rendelkező feladat DONE státuszba léphet', () => {
  // Arrange
  const task = { id: 't-1', title: 'Teszt írása', status: 'IN_PROGRESS', assigneeUserId: 'user-1' };

  // Act
  const updated = changeTaskStatus(task, 'DONE');

  // Assert
  assert.equal(updated.status, 'DONE');
});

test('TC-02 (boundary): felelős nélküli feladat REVIEW státuszba még átléphet', () => {
  // Arrange
  const unassignedTask = { id: 't-2', title: 'Kód review', status: 'IN_PROGRESS', assigneeUserId: null };

  // Act
  const updated = changeTaskStatus(unassignedTask, 'REVIEW');

  // Assert
  assert.equal(updated.status, 'REVIEW');
});

test('TC-03 (invalid): felelős nélküli feladat DONE státuszba állítását elutasítja (BR-01)', () => {
  // Arrange
  const unassignedTask = { id: 't-3', title: 'Lezáratlan feladat', status: 'IN_PROGRESS', assigneeUserId: null };

  // Act & Assert
  assert.throws(() => changeTaskStatus(unassignedTask, 'DONE'), BusinessRuleError);
  assert.throws(() => changeTaskStatus(unassignedTask, 'UNKNOWN_STATUS'), ValidationError);
});
