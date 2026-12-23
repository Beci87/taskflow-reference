import { randomUUID } from 'node:crypto';

export const ALLOWED_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];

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

export function createTaskEntity({ projectId, title, description = null, priority = 'MEDIUM', assigneeUserId = null }) {
  if (!projectId || typeof projectId !== 'string') {
    throw new ValidationError('A projectId megadása kötelező.', {
      projectId: ['Érvényes projekt azonosító szükséges.'],
    });
  }

  const normalizedTitle = typeof title === 'string' ? title.trim() : '';

  if (normalizedTitle.length < 3 || normalizedTitle.length > 120) {
    throw new ValidationError('A feladat címének 3 és 120 karakter között kell lennie.', {
      title: ['A cím hossza legalább 3, legfeljebb 120 karakter lehet.'],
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
