const request = require('supertest');
const { createApp } = require('../src/app');
const { initDb, closeDb, getPool } = require('../src/db');

const TEST_DB_URL = process.env.DATABASE_URL || 'postgresql://todo:todo@localhost:5432/todo_test';

describe('Todo API', () => {
  let app;

  beforeAll(async () => {
    process.env.DATABASE_URL = TEST_DB_URL;
    await initDb();
    app = createApp();
  });

  afterAll(async () => {
    await getPool().query('DELETE FROM todos');
    await closeDb();
  });

  beforeEach(async () => {
    await getPool().query('DELETE FROM todos');
  });

  describe('GET /health', () => {
    it('returns 200 with status ok', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
      expect(res.body).toHaveProperty('uptime');
      expect(res.body).toHaveProperty('version');
    });
  });

  describe('GET /ready', () => {
    it('returns 200 when database is reachable', async () => {
      const res = await request(app).get('/ready');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ready');
      expect(res.body.checks.database.healthy).toBe(true);
    });
  });

  describe('GET /metrics', () => {
    it('returns prometheus metrics', async () => {
      const res = await request(app).get('/metrics');
      expect(res.status).toBe(200);
      expect(res.text).toContain('process_cpu');
    });
  });

  describe('CRUD /api/todos', () => {
    it('creates, lists, updates, and deletes a todo', async () => {
      const createRes = await request(app)
        .post('/api/todos')
        .send({ title: 'Write runbook' });
      expect(createRes.status).toBe(201);
      expect(createRes.body.title).toBe('Write runbook');
      expect(createRes.body.completed).toBe(false);

      const listRes = await request(app).get('/api/todos');
      expect(listRes.status).toBe(200);
      expect(listRes.body.todos).toHaveLength(1);

      const updateRes = await request(app)
        .patch(`/api/todos/${createRes.body.id}`)
        .send({ completed: true });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.completed).toBe(true);

      const deleteRes = await request(app).delete(`/api/todos/${createRes.body.id}`);
      expect(deleteRes.status).toBe(204);

      const emptyList = await request(app).get('/api/todos');
      expect(emptyList.body.todos).toHaveLength(0);
    });

    it('rejects empty title', async () => {
      const res = await request(app).post('/api/todos').send({ title: '  ' });
      expect(res.status).toBe(400);
    });

    it('returns 404 for unknown todo', async () => {
      const res = await request(app)
        .patch('/api/todos/00000000-0000-0000-0000-000000000000')
        .send({ completed: true });
      expect(res.status).toBe(404);
    });
  });
});
