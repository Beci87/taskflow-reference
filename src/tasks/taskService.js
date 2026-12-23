import { createTaskEntity, ForbiddenError } from './taskDomain.js';

export class InMemoryTaskService {
  constructor(memberships = []) {
    this.tasks = [];
    this.memberships = memberships;
  }

  createProjectTask({ actorUserId, projectId, payload }) {
    const isMember = this.memberships.some(
      (m) => m.projectId === projectId && m.userId === actorUserId
    );
    if (!isMember) {
      throw new ForbiddenError('Nincs jogosultsága feladatot létrehozni ebben a projektben.');
    }

    if (payload.assigneeUserId) {
      const isAssigneeMember = this.memberships.some(
        (m) => m.projectId === projectId && m.userId === payload.assigneeUserId
      );
      if (!isAssigneeMember) {
        throw new ForbiddenError('A kijelölt felelős nem tagja az adott projektnek.');
      }
    }

    const task = createTaskEntity({
      projectId,
      ...payload,
    });

    this.tasks.push(task);
    return task;
  }

  listProjectTasks(projectId) {
    return this.tasks.filter((t) => t.projectId === projectId);
  }
}
