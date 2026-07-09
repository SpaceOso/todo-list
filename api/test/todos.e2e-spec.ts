import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Todo } from '../src/todos/todo.entity';

const TEST_DB_URL =
  process.env.DATABASE_URL || 'postgresql://todo:todo@localhost:5432/todo_test';

describe('Todo API (e2e)', () => {
  let app: INestApplication<App>;
  let todoRepository: Repository<Todo>;

  beforeAll(async () => {
    process.env.DATABASE_URL = TEST_DB_URL;
    process.env.NODE_ENV = 'test';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    todoRepository = moduleFixture.get<Repository<Todo>>(getRepositoryToken(Todo));
  });

  afterAll(async () => {
    await todoRepository.clear();
    await app.close();
  });

  beforeEach(async () => {
    await todoRepository.clear();
  });

  describe('GET /health', () => {
    it('returns 200 with status ok', async () => {
      const res = await request(app.getHttpServer()).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
      expect(res.body).toHaveProperty('uptime');
      expect(res.body).toHaveProperty('version');
    });
  });

  describe('GET /ready', () => {
    it('returns 200 when database is reachable', async () => {
      const res = await request(app.getHttpServer()).get('/ready');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ready');
      expect(res.body.checks.database.healthy).toBe(true);
    });
  });

  describe('GET /metrics', () => {
    it('returns prometheus metrics', async () => {
      const res = await request(app.getHttpServer()).get('/metrics');
      expect(res.status).toBe(200);
      expect(res.text).toContain('process_cpu');
    });
  });

  describe('CRUD /api/todos', () => {
    it('creates, lists, updates, and deletes a todo', async () => {
      const createRes = await request(app.getHttpServer())
        .post('/api/todos')
        .send({ title: 'Write runbook' });
      expect(createRes.status).toBe(201);
      expect(createRes.body.title).toBe('Write runbook');
      expect(createRes.body.completed).toBe(false);

      const listRes = await request(app.getHttpServer()).get('/api/todos');
      expect(listRes.status).toBe(200);
      expect(listRes.body.todos).toHaveLength(1);

      const updateRes = await request(app.getHttpServer())
        .patch(`/api/todos/${createRes.body.id}`)
        .send({ completed: true });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.completed).toBe(true);

      const deleteRes = await request(app.getHttpServer()).delete(
        `/api/todos/${createRes.body.id}`,
      );
      expect(deleteRes.status).toBe(204);

      const emptyList = await request(app.getHttpServer()).get('/api/todos');
      expect(emptyList.body.todos).toHaveLength(0);
    });

    it('rejects empty title', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/todos')
        .send({ title: '  ' });
      expect(res.status).toBe(400);
    });

    it('returns 404 for unknown todo', async () => {
      const res = await request(app.getHttpServer())
        .patch('/api/todos/00000000-0000-0000-0000-000000000000')
        .send({ completed: true });
      expect(res.status).toBe(404);
    });
  });
});
