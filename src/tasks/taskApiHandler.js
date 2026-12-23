import { ValidationError, ForbiddenError } from './taskDomain.js';

export function handlePostProjectTask({ service, actorUserId, projectId, body }) {
  const instance = `/projects/${projectId}/tasks`;
  try {
    const created = service.createProjectTask({
      actorUserId,
      projectId,
      payload: body ?? {},
    });
    return {
      status: 201,
      contentType: 'application/json',
      body: created,
    };
  } catch (err) {
    if (err instanceof ValidationError) {
      return {
        status: 400,
        contentType: 'application/problem+json',
        body: {
          type: err.type,
          title: err.title,
          status: 400,
          detail: err.detail,
          instance,
          errors: err.errors,
        },
      };
    }
    if (err instanceof ForbiddenError) {
      return {
        status: 403,
        contentType: 'application/problem+json',
        body: {
          type: err.type,
          title: err.title,
          status: 403,
          detail: err.detail,
          instance,
        },
      };
    }
    throw err;
  }
}
