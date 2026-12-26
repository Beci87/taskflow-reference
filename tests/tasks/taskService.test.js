import test from 'node:test';
import assert from 'node:assert/strict';
import { TaskService } from '../../src/tasks/taskService.js';
import { ForbiddenError } from '../../src/tasks/taskDomain.js';

/**
 * Test Double szerepek indoklása (3. lépés):
 * - FakeTaskRepository (Fake): Valódi PostgreSQL adatbázis helyett memóriabeli tárolót ad,
 *   így az üzleti viselkedés (mentés és visszakeresés) hálózat és konténer nélkül ellenőrizhető.
 * - StubMembershipRepository (Stub): Előre rögzített tagsági válaszokat ad vissza
 *   (konfigurálható engedélyező/tiltó esetekhez) anélkül, hogy törékeny hívásszámláló mockot használnánk.
 */
class FakeTaskRepository {
  constructor() {
    this.savedTasks = [];
  }

  save(task) {
    this.savedTasks.push(task);
  }

  findByProjectId(projectId) {
    return this.savedTasks.filter((t) => t.projectId === projectId);
  }
}

class StubMembershipRepository {
  constructor(allowedPairs = []) {
    this.allowedPairs = allowedPairs;
  }

  isProjectMember(projectId, userId) {
    return this.allowedPairs.some((p) => p.projectId === projectId && p.userId === userId);
  }
}

test('sikeres feladatlétrehozásnál elmenti a normalizált feladatot a repository-ba (Fake + Stub)', () => {
  // Arrange
  const projectId = 'proj-100';
  const memberId = 'user-100';
  const fakeRepo = new FakeTaskRepository();
  const stubMembership = new StubMembershipRepository([{ projectId, userId: memberId }]);
  const service = new TaskService({
    taskRepository: fakeRepo,
    membershipRepository: stubMembership,
  });

  // Act
  const created = service.createProjectTask({
    actorUserId: memberId,
    projectId,
    payload: { title: '  DI és test double gyakorlat  ', priority: 'HIGH' },
  });

  // Assert – üzleti eredmény és a függőség felé küldött lényegi adatok ellenőrzése
  assert.equal(fakeRepo.savedTasks.length, 1);
  assert.equal(fakeRepo.savedTasks[0].id, created.id);
  assert.equal(fakeRepo.savedTasks[0].title, 'DI és test double gyakorlat');
  assert.equal(fakeRepo.savedTasks[0].status, 'BACKLOG');
  assert.equal(fakeRepo.savedTasks[0].priority, 'HIGH');
  assert.equal(service.listProjectTasks(projectId).length, 1);
});

test('nem projekt tag esetén ForbiddenError-t dob és nem hívja a repository mentést', () => {
  // Arrange
  const fakeRepo = new FakeTaskRepository();
  const stubMembership = new StubMembershipRepository([]);
  const service = new TaskService({
    taskRepository: fakeRepo,
    membershipRepository: stubMembership,
  });

  // Act & Assert
  assert.throws(
    () =>
      service.createProjectTask({
        actorUserId: 'outsider-1',
        projectId: 'proj-100',
        payload: { title: 'Jogosulatlan feladat' },
      }),
    ForbiddenError
  );
  assert.equal(fakeRepo.savedTasks.length, 0);
});

test('üres vagy túl rövid címnél ValidationError-t dob és nem hívja a repository save metódusát', () => {
  // Arrange
  const projectId = 'proj-100';
  const memberId = 'user-100';
  let saveCallCount = 0;

  const spyTaskRepo = {
    save() {
      saveCallCount += 1;
    },
    findByProjectId() {
      return [];
    },
  };
  const stubMembership = new StubMembershipRepository([{ projectId, userId: memberId }]);
  const service = new TaskService({
    taskRepository: spyTaskRepo,
    membershipRepository: stubMembership,
  });

  // Act & Assert
  assert.throws(
    () =>
      service.createProjectTask({
        actorUserId: memberId,
        projectId,
        payload: { title: '   ' },
      }),
    (err) => err.name === 'ValidationError' && err.status === 400
  );
  assert.equal(saveCallCount, 0, 'Hibás bemenetnél tilos a repository.save meghívása!');
});

test('elutasítja a feladatlétrehozást, ha a kijelölt felelős (assigneeUserId) nem projekt tag', () => {
  // Arrange
  const projectId = 'proj-100';
  const creatorId = 'user-100';
  const nonMemberAssigneeId = 'outsider-999';
  const fakeRepo = new FakeTaskRepository();
  const stubMembership = new StubMembershipRepository([{ projectId, userId: creatorId }]);
  const service = new TaskService({
    taskRepository: fakeRepo,
    membershipRepository: stubMembership,
  });

  // Act & Assert
  assert.throws(
    () =>
      service.createProjectTask({
        actorUserId: creatorId,
        projectId,
        payload: { title: 'Érvényes cím', assigneeUserId: nonMemberAssigneeId },
      }),
    ForbiddenError
  );
  assert.equal(fakeRepo.savedTasks.length, 0);

cat << 'EOF' > package.json
{
  "name": "taskflow-reference",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "check": "node scripts/quality-check.js",
    "test": "node --test tests/**/*.test.js",
    "test:run": "node --test --test-reporter=spec tests/**/*.test.js",
    "test:coverage": "node --test --experimental-test-coverage tests/**/*.test.js"
  },
  "engines": {
    "node": ">=20.0.0"
  }
}

test('elutasítja a feladatlétrehozást, ha a kijelölt felelős (assigneeUserId) nem projekt tag', () => {
  // Arrange
  const projectId = 'proj-100';
  const creatorId = 'user-100';
  const nonMemberAssigneeId = 'outsider-999';
  const fakeRepo = new FakeTaskRepository();
  const stubMembership = new StubMembershipRepository([{ projectId, userId: creatorId }]);
  const service = new TaskService({
    taskRepository: fakeRepo,
    membershipRepository: stubMembership,
  });

  // Act & Assert
  assert.throws(
    () =>
      service.createProjectTask({
        actorUserId: creatorId,
        projectId,
        payload: { title: 'Érvényes cím', assigneeUserId: nonMemberAssigneeId },
      }),
    ForbiddenError
  );
  assert.equal(fakeRepo.savedTasks.length, 0);
});
