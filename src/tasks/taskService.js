import { createTaskEntity, ForbiddenError } from './taskDomain.js';

export class TaskService {
  constructor({ taskRepository, membershipRepository }) {
    if (!taskRepository || !membershipRepository) {
      throw new Error('A TaskService működéséhez taskRepository és membershipRepository szükséges (DI).');
    }
    this.taskRepository = taskRepository;
    this.membershipRepository = membershipRepository;
  }

  createProjectTask({ actorUserId, projectId, payload }) {
    if (!this.membershipRepository.isProjectMember(projectId, actorUserId)) {
      throw new ForbiddenError('Nincs jogosultsága feladatot létrehozni ebben a projektben.');
    }

    if (payload.assigneeUserId) {
      if (!this.membershipRepository.isProjectMember(projectId, payload.assigneeUserId)) {
        throw new ForbiddenError('A kijelölt felelős nem tagja az adott projektnek.');
      }
    }

    const task = createTaskEntity({
      projectId,
      ...payload,
    });

    this.taskRepository.save(task);
    return task;
  }

  listProjectTasks(projectId) {
    return this.taskRepository.findByProjectId(projectId);
  }
}

export class InMemoryTaskService extends TaskService {
  constructor(memberships = []) {

cat << 'EOF' > src/tasks/taskService.js
import { createTaskEntity, ForbiddenError } from './taskDomain.js';

export class TaskService {
  constructor({ taskRepository, membershipRepository }) {
    if (!taskRepository || !membershipRepository) {
      throw new Error('A TaskService működéséhez taskRepository és membershipRepository szükséges (DI).');
    }
    this.taskRepository = taskRepository;
    this.membershipRepository = membershipRepository;
  }

  createProjectTask({ actorUserId, projectId, payload }) {
    if (!this.membershipRepository.isProjectMember(projectId, actorUserId)) {
      throw new ForbiddenError('Nincs jogosultsága feladatot létrehozni ebben a projektben.');
    }

    if (payload.assigneeUserId) {
      if (!this.membershipRepository.isProjectMember(projectId, payload.assigneeUserId)) {
        throw new ForbiddenError('A kijelölt felelős nem tagja az adott projektnek.');
      }
    }

    const task = createTaskEntity({
      projectId,
      ...payload,
    });

    this.taskRepository.save(task);
    return task;
  }

  listProjectTasks(projectId) {
    return this.taskRepository.findByProjectId(projectId);
  }
}

export class InMemoryTaskService extends TaskService {
  constructor(memberships = []) {
    const tasks = [];
    super({
      taskRepository: {
        save(task) {
          tasks.push(task);
        },
        findByProjectId(projectId) {
          return tasks.filter((t) => t.projectId === projectId);
        },
      },
      membershipRepository: {
        isProjectMember(projectId, userId) {
          return memberships.some((m) => m.projectId === projectId && m.userId === userId);
        },
      },
    });
    this.tasks = tasks;
    this.memberships = memberships;
  }
}
