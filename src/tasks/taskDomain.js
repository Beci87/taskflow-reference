import { randomUUID } from 'node:crypto';

export const ALLOWED_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];
export const ALLOWED_STATUSES = ['BACKLOG', 'IN_PROGRESS', 'REVIEW', 'DONE'];

export class ValidationError extends Error {
  constructor(detail, fieldErrors = {}) {
    super(detail);
    this.name = 'ValidationError';
    this.status = 400;
    this.type = 'https://taskflow.local';
    this.title = 'Validation Failed';
    this.detail = detail;
    this.errors = fieldErrors;
  }
}

export class ForbiddenError extends Error {
  constructor(detail = 'Nincs jogosultsága feladatot létrehozni ebben a projektben.') {
    super(detail);
    this.name = 'ForbiddenError';
    this.status = 403;
    this.type = 'https://taskflow.local';
    this.title = 'Forbidden';
    this.detail = detail;
  }
}

export function normalizeAndValidateTitle(rawTitle) {
  const normalizedTitle = typeof rawTitle === 'string' ? rawTitle.trim() : '';

  if (normalizedTitle.length < 3 || normalizedTitle.length > 120) {
    throw new ValidationError('A feladat címének 3 és 120 karakter között kell lennie.', {
      title: ['A cím hossza legalább 3, legfeljebb 120 karakter lehet.'],
    });
  }

  return normalizedTitle;
}

export function createTaskEntity({ projectId, title, description = null, priority = 'MEDIUM', assigneeUserId = null }) {
  if (!projectId || typeof projectId !== 'string') {
    throw new ValidationError('A projectId megadása kötelező.', {
      projectId: ['Érvényes projekt azonosító szükséges.'],
    });
  }

  const normalizedTitle = normalizeAndValidateTitle(title);

  if (description !== null && description !== undefined && typeof description === 'string' && description.length > 2000) {
    throw new ValidationError('A feladat leírása legfeljebb 2000 karakter lehet.', {
      description: ['A leírás hossza nem haladhatja meg a 2000 karaktert.'],
    });
  }

  if (!ALLOWED_PRIORITIES.includes(priority)) {
    throw new ValidationError('Érvénytelen prioritási érték.', {
      priority: [`Engedélyezett értékek: ${ALLOWED_PRIORITIES.join(', ')}`],
    });
  }

  return {
    id: randomUUID(),
    projectId,
    title: normalizedTitle,
    description: description ?? null,
    status: 'BACKLOG',
    priority,
    assigneeUserId: assigneeUserId ?? null,
    createdAt: new Date().toISOString(),
  };
}

export class BusinessRuleError extends Error {
  constructor(detail) {
    super(detail);
    this.name = 'BusinessRuleError';
    this.status = 409;
    this.type = 'https://taskflow.local';
    this.title = 'Business Rule Violation';
    this.detail = detail;
  }
}

export function changeTaskStatus(task, nextStatus) {
  if (!ALLOWED_STATUSES.includes(nextStatus)) {
    throw new ValidationError('Érvénytelen feladat státusz.', {
      status: [`Engedélyezett státuszok: ${ALLOWED_STATUSES.join(', ')}`],
    });
  }

  if (nextStatus === 'DONE' && !task.assigneeUserId) {
    throw new BusinessRuleError('Felelős nélküli feladat nem helyezhető DONE státuszba (BR-01).');
  }

  return {
    ...task,
    status: nextStatus,
  };
}

export function assignTaskUser(task, assigneeUserId) {
  if (!assigneeUserId && task.status === 'DONE') {
    throw new BusinessRuleError('DONE státuszú feladatról nem távolítható el a felelős (BR-01).');
  }

  return {
    ...task,
    assigneeUserId: assigneeUserId ?? null,
  };
}
