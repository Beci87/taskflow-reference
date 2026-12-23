import assert from 'node:assert/strict';
import { InMemoryTaskService } from '../../src/tasks/taskService.js';
import { handlePostProjectTask } from '../../src/tasks/taskApiHandler.js';

const projectId = '3fa85f64-5717-4562-b3fc-2c963f66afa6';
const memberId = '11111111-1111-1111-1111-111111111111';
const outsiderId = '99999999-9999-9999-9999-999999999999';

const service = new InMemoryTaskService([{ projectId, userId: memberId, role: 'MEMBER' }]);

// 1. Happy path (201 Created)
const resOk = handlePostProjectTask({
  service,
  actorUserId: memberId,
  projectId,
  body: { title: 'Új feladat létrehozása', priority: 'HIGH' },
});
assert.equal(resOk.status, 201);
assert.equal(resOk.body.status, 'BACKLOG');
assert.equal(service.listProjectTasks(projectId).length, 1);

// 2. Negatív eset - túl rövid cím (400 Bad Request, ProblemDetails)
const resInvalid = handlePostProjectTask({
  service,
  actorUserId: memberId,
  projectId,
  body: { title: 'ab' },
});
assert.equal(resInvalid.status, 400);
assert.equal(resInvalid.contentType, 'application/problem+json');

// 3. Negatív eset - jogosulatlan felhasználó (403 Forbidden, ProblemDetails)
const resForbidden = handlePostProjectTask({
  service,
  actorUserId: outsiderId,
  projectId,
  body: { title: 'Érvényes cím' },
});
assert.equal(resForbidden.status, 403);
assert.equal(resForbidden.contentType, 'application/problem+json');

console.log('Minden createTask teszt sikeresen lefutott (3/3)!');
