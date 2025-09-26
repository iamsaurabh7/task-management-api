import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { TaskRepository } from '@task-management-api/data-access';
import {
  CreateTaskDto,
  UpdateTaskDto,
  TaskQueryDto,
  TaskDocument,
  TaskStatus,
  UserRole,
  AuthUser,
} from '@task-management-api/models';
import { PaginationHelper } from '@task-management-api/utils';

@Injectable()
export class TasksService {
  constructor(private readonly taskRepository: TaskRepository) {}

  async create(
    createTaskDto: CreateTaskDto,
    userId: string
  ): Promise<TaskDocument> {
    const taskData: any = {
      ...createTaskDto,
      userId,
      status: createTaskDto.status || TaskStatus.TODO,
    };
    
    // Convert dueDate string to Date if present
    if (createTaskDto.dueDate) {
      taskData.dueDate = new Date(createTaskDto.dueDate);
    }
    
    const task = await this.taskRepository.create(taskData);

    return task;
  }

  async findAll(query: TaskQueryDto, user: AuthUser) {
    const { page, limit, sortBy, order } = PaginationHelper.parseQueryParams(query);
    
    // Build filter query
    const filterQuery: any = {};
    
    // If not admin, only show user's own tasks
    if (user.role !== UserRole.ADMIN) {
      filterQuery.userId = user.id;
    }
    
    // Apply filters
    if (query.status) {
      filterQuery.status = query.status;
    }
    
    if (query.priority) {
      filterQuery.priority = query.priority;
    }

    const { data, total } = await this.taskRepository.findWithPagination(
      filterQuery,
      page,
      limit,
      sortBy,
      order
    );

    return PaginationHelper.createPaginatedResponse(data, total, page, limit);
  }

  async findOne(id: string, user: AuthUser): Promise<TaskDocument> {
    const task = await this.taskRepository.findById(id);
    
    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (user.role !== UserRole.ADMIN && task.userId !== user.id) {
      throw new ForbiddenException('You do not have permission to view this task');
    }

    return task;
  }

  async update(
    id: string,
    updateTaskDto: UpdateTaskDto,
    user: AuthUser
  ): Promise<TaskDocument> {
    // First check if task exists and user has permission
    const existingTask = await this.findOne(id, user);

    // If status is changing to DONE, set completedAt
    if (updateTaskDto.status === TaskStatus.DONE && existingTask.status !== TaskStatus.DONE) {
      (updateTaskDto as any).completedAt = new Date();
    }

    const task = await this.taskRepository.update(
      { _id: id },
      updateTaskDto
    );

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async remove(id: string, user: AuthUser): Promise<void> {
    // First check if task exists and user has permission
    await this.findOne(id, user);

    const result = await this.taskRepository.delete({ _id: id });
    
    if (!result) {
      throw new NotFoundException('Task not found');
    }
  }

  async getMyTasks(userId: string, query: TaskQueryDto) {
    const { page, limit, sortBy, order } = PaginationHelper.parseQueryParams(query);
    
    // Build filter query
    const filterQuery: any = {};
    
    // Apply filters
    if (query.status) {
      filterQuery.status = query.status;
    }
    
    if (query.priority) {
      filterQuery.priority = query.priority;
    }

    const { data, total } = await this.taskRepository.findUserTasksWithPagination(
      userId,
      filterQuery,
      page,
      limit,
      sortBy,
      order
    );

    return PaginationHelper.createPaginatedResponse(data, total, page, limit);
  }

  async getOverdueTasks(user: AuthUser): Promise<TaskDocument[]> {
    const overdueTasks = await this.taskRepository.findOverdueTasks();
    
    // Filter based on user role
    if (user.role !== UserRole.ADMIN) {
      return overdueTasks.filter(task => task.userId === user.id);
    }
    
    return overdueTasks;
  }

  async completeTask(id: string, user: AuthUser): Promise<TaskDocument> {
    // First check if task exists and user has permission
    await this.findOne(id, user);

    const task = await this.taskRepository.completeTask(id);
    
    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async getTaskStatsByUser(userId: string) {
    const tasks = await this.taskRepository.findByUserId(userId);
    
    const stats = {
      total: tasks.length,
      todo: tasks.filter(t => t.status === TaskStatus.TODO).length,
      inProgress: tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length,
      done: tasks.filter(t => t.status === TaskStatus.DONE).length,
    };

    return stats;
  }
}