import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { MetricsService } from '../metrics/metrics.service';
import { CreateTodoDto, UpdateTodoDto } from './dto/todo.dto';
import { Todo } from './todo.entity';

@Injectable()
export class TodosService {
  constructor(
    @InjectRepository(Todo)
    private readonly todoRepository: Repository<Todo>,
    private readonly metrics: MetricsService,
    @InjectPinoLogger(TodosService.name)
    private readonly logger: PinoLogger,
  ) {}

  async findAll(): Promise<Todo[]> {
    try {
      const todos = await this.todoRepository.find({
        order: { created_at: 'DESC' },
      });
      this.metrics.recordTodoOperation('list', 'success');
      return todos;
    } catch {
      this.metrics.recordTodoOperation('list', 'error');
      throw new Error('Failed to list todos');
    }
  }

  async create(dto: CreateTodoDto): Promise<Todo> {
    const title = dto.title.trim();

    if (!title) {
      this.metrics.recordTodoOperation('create', 'validation_error');
      throw new BadRequestException('title is required and must be a non-empty string');
    }

    try {
      const todo = this.todoRepository.create({
        id: uuidv4(),
        title,
        completed: false,
      });
      const saved = await this.todoRepository.save(todo);
      this.metrics.recordTodoOperation('create', 'success');
      this.logger.info({ todoId: saved.id }, 'Todo created');
      return saved;
    } catch {
      this.metrics.recordTodoOperation('create', 'error');
      throw new Error('Failed to create todo');
    }
  }

  async update(id: string, dto: UpdateTodoDto): Promise<Todo> {
    if (dto.title === undefined && dto.completed === undefined) {
      this.metrics.recordTodoOperation('update', 'validation_error');
      throw new BadRequestException('at least one of title or completed is required');
    }

    const todo = await this.todoRepository.findOne({ where: { id } });
    if (!todo) {
      this.metrics.recordTodoOperation('update', 'not_found');
      throw new NotFoundException('todo not found');
    }

    if (dto.title !== undefined) {
      const title = dto.title.trim();
      if (!title) {
        this.metrics.recordTodoOperation('update', 'validation_error');
        throw new BadRequestException('title must be a non-empty string');
      }
      todo.title = title;
    }

    if (dto.completed !== undefined) {
      todo.completed = dto.completed;
    }

    try {
      const saved = await this.todoRepository.save(todo);
      this.metrics.recordTodoOperation('update', 'success');
      return saved;
    } catch {
      this.metrics.recordTodoOperation('update', 'error');
      throw new Error('Failed to update todo');
    }
  }

  async remove(id: string): Promise<void> {
    const result = await this.todoRepository.delete({ id });

    if (result.affected === 0) {
      this.metrics.recordTodoOperation('delete', 'not_found');
      throw new NotFoundException('todo not found');
    }

    this.metrics.recordTodoOperation('delete', 'success');
    this.logger.info({ todoId: id }, 'Todo deleted');
  }
}
