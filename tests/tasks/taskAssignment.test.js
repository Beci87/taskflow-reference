import test from 'node:test';
import assert from 'node:assert/strict';
import { assignTaskUser, BusinessRuleError, ForbiddenError } from '../../src/tasks/taskDomain.js';
import { TaskService } from '../../src/tasks/taskService.js';

test('TDD-01 (happy path): aktív projekt tag kijelölhető felelősként', () => {
  // Arrange
  const task = { id: 't-1', projectId: 'p-1', title: 'Feladat', status: 'BACKLOG', assigneeUserId: null };

  // Act
  const updated = assignTaskUser(task, 'user-2');

  // Assert
  assert.equal(updated.assigneeUserId, 'user-2');
});

test('TDD-02 (edge case): IN_PROGRESS feladat felelőse eltávolítható (null)', () => {
  // Arrange
  const task = { id: 't-2', projectId: 'p-1', title: 'Folyamatban', status: 'IN_PROGRESS', assigneeUserId: 'user-2' };

  // Act
  const updated = assignTaskUser(task, null);

  // Assert
  assert.equal(updated.assigneeUserId, null);
});

test('TDD-03 (invalid): DONE státuszú feladatról nem távolítható el a felelős (BR-01)', () => {
  // Arrange
  const doneTask = { id: 't-3', projectId: 'p-1', title: 'Kész feladat', status: 'DONE', assigneeUserId: 'user-2' };

  // Act & Assert
  assert.throws(() => assignTaskUser(doneTask, null), BusinessRuleError);
});

test('TDD-04 (invalid): nem projekt tag nem jelölhető ki felelősként a service-ben', () => {
  // Arrange
  const saved = [];
  const service = new TaskService({
    taskRepository: { save: (t) => saved.push(t), findByProjectId: () => saved },
    membershipRepository: { isProjectMember: (p, u) => p === 'p-1' && u === 'member-1' },
  });
  const task = { id: 't-4', projectId: 'p-1', title: 'Feladat', status: 'BACKLOG', assigneeUserId: null };

  // Act & Assert
  assert.throws(
    () => service.assignTask({ actorUserId: 'member-1', task, assigneeUserId: 'outsider-9' }),
    ForbiddenError
  );
  assert.equal(saved.length, 0);
});
