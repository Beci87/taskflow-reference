import http from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { InMemoryTaskService } from './tasks/taskService.js';
import { handlePostProjectTask } from './tasks/taskApiHandler.js';

function loadSecretFromFile(filePath, fallback = '') {
  if (filePath && existsSync(filePath)) {
    return readFileSync(filePath, 'utf-8').trim();
  }
  return fallback;
}

const PORT = Number(process.env.PORT) || 3000;
const APP_ENV = process.env.APP_ENV || 'development';
const DB_PASSWORD_FILE = process.env.DB_PASSWORD_FILE || '/run/secrets/db_password';
const dbPassword = loadSecretFromFile(DB_PASSWORD_FILE, process.env.DB_PASSWORD || '');

const defaultProjectId = '3fa85f64-5717-4562-b3fc-2c963f66afa6';
const defaultUserId = '11111111-1111-1111-1111-111111111111';

const taskService = new InMemoryTaskService([
  { projectId: defaultProjectId, userId: defaultUserId, role: 'ADMIN' },
]);

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'GET' && url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        status: 'ok',
        service: 'taskflow-api',
        env: APP_ENV,
        secretConfigured: Boolean(dbPassword),
        timestamp: new Date().toISOString(),
      })
    );
    return;
  }

  const tasksMatch = url.pathname.match(/^\/projects\/([^/]+)\/tasks$/);
  if (tasksMatch && req.method === 'GET') {
    const projectId = tasksMatch[1];
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(taskService.listProjectTasks(projectId)));
    return;
  }

  if (tasksMatch && req.method === 'POST') {
    const projectId = tasksMatch[1];
    const actorUserId = req.headers['x-user-id'] || defaultUserId;
    let rawBody = '';
    req.on('data', (chunk) => {
      rawBody += chunk;
    });
    req.on('end', () => {
      let parsed = {};
      try {
        parsed = rawBody ? JSON.parse(rawBody) : {};
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/problem+json' });
        res.end(
          JSON.stringify({
            type: 'https://taskflow.local',
            title: 'Invalid JSON',
            status: 400,
            detail: 'A kérés törzse nem érvényes JSON formátum.',
          })
        );
        return;
      }

      const result = handlePostProjectTask({
        service: taskService,
        actorUserId,
        projectId,
        body: parsed,
      });

      res.writeHead(result.status, { 'Content-Type': result.contentType });
      res.end(JSON.stringify(result.body));
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/problem+json' });
  res.end(
    JSON.stringify({
      type: 'https://taskflow.local',
      title: 'Not Found',
      status: 404,
      detail: 'A kért végpont nem található.',
    })
  );
});

server.listen(PORT, '0.0.0', () => {
  console.log(`TaskFlow API fut a ${PORT} porton (env: ${APP_ENV})`);
});
