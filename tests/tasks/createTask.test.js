import test from 'node:test';
import assert from 'node:assert/strict';
import { InMemoryTaskService } from '../../src/tasks/taskService.js';
import { handlePostProjectTask } from '../../src/tasks/taskApiHandler.js';

const projectId = '3fa85f64-5717-4562-b3fc-2c963f66afa6';
const memberId = '11111111-1111-1111-1111-111111111111';
const outsiderId = '99999999-9999-9999-9999-999999999999';

test('POST /projects/{id}/tasks: érvényes kérésnél 201 Created és BACKLOG státusz', () => {
  const service = new InMemoryTaskService([{ projectId, userId: memberId, role: 'MEMBER' }]);
  const resOk = handlePostProjectTask({
    service,
    actorUserId: memberId,
    projectId,
    body: { title: 'Új feladat létrehozása', priority: 'HIGH' },
  });
  assert.equal(resOk.status, 201);
  assert.equal(resOk.body.status, 'BACKLOG');
  assert.equal(service.listProjectTasks(projectId).length, 1);
});

test('POST /projects/{id}/tasks: túl rövid címnél 400 ProblemDetails válasz', () => {
  const service = new InMemoryTaskService([{ projectId, userId: memberId, role: 'MEMBER' }]);
  const resInvalid = handlePostProjectTask({
    service,
    actorUserId: memberId,
    projectId,
    body: { title: 'ab' },
  });
  assert.equal(resInvalid.status, 400);
  assert.equal(resInvalid.contentType, 'application/problem+json');
});

test('POST /projects/{id}/tasks: jogosulatlan felhasználónál 403 ProblemDetails válasz', () => {
  const service = new InMemoryTaskService([{ projectId, userId: memberId, role: 'MEMBER' }]);
  const resForbidden = handlePostProjectTask({
    service,
    actorUserId: outsiderId,
    projectId,
    body: { title: 'Érvényes cím' },
  });
  assert.equal(resForbidden.status, 403);
  assert.equal(resForbidden.contentType, 'application/problem+json');
});
