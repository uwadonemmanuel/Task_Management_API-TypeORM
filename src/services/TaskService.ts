import { AppDataSource } from '../config/database';
import { Task, TaskStatus } from '../entities/Task';
import { Comment } from '../entities/Comment';
import { Activity, ActivityType } from '../entities/Activity';
import { AppError } from '../middleware/errorHandler';

export class TaskService {
  private taskRepository = AppDataSource.getRepository(Task);
  private commentRepository = AppDataSource.getRepository(Comment);
  private activityRepository = AppDataSource.getRepository(Activity);

  async getAllTasks(filters: {
    status?: TaskStatus;
    priority?: string;
    assigneeId?: string;
    teamId?: string;
    creatorId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const {
      status,
      priority,
      assigneeId,
      teamId,
      creatorId,
      search,
      page = 1,
      limit = 20,
    } = filters;

    const queryBuilder = this.taskRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.assignee', 'assignee')
      .leftJoinAndSelect('task.creator', 'creator')
      .leftJoinAndSelect('task.team', 'team');

    if (status) {
      queryBuilder.andWhere('task.status = :status', { status });
    }

    if (priority) {
      queryBuilder.andWhere('task.priority = :priority', { priority });
    }

    if (assigneeId) {
      queryBuilder.andWhere('task.assigneeId = :assigneeId', { assigneeId });
    }

    if (teamId) {
      queryBuilder.andWhere('task.teamId = :teamId', { teamId });
    }

    if (creatorId) {
      queryBuilder.andWhere('task.creatorId = :creatorId', { creatorId });
    }

    if (search) {
      queryBuilder.andWhere(
        '(task.title ILIKE :search OR task.description ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    const skip = (Number(page) - 1) * Number(limit);
    queryBuilder.skip(skip).take(Number(limit));
    queryBuilder.orderBy('task.createdAt', 'DESC');

    const [tasks, total] = await queryBuilder.getManyAndCount();

    return {
      tasks,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    };
  }

  async getTaskById(id: string) {
    const task = await this.taskRepository.findOne({
      where: { id },
      relations: ['assignee', 'creator', 'team', 'comments', 'comments.user'],
    });

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    return task;
  }

  async createTask(data: Partial<Task>, userId: string) {
    const task = this.taskRepository.create({
      ...data,
      creatorId: userId,
    });

    const savedTask = await this.taskRepository.save(task);

    // Create activity log
    await this.activityRepository.save({
      type: ActivityType.TASK_CREATED,
      description: `Task "${task.title}" was created`,
      userId,
      taskId: savedTask.id,
    });

    return this.getTaskById(savedTask.id);
  }

  async updateTask(id: string, updates: Partial<Task>, userId: string) {
    const task = await this.taskRepository.findOne({ where: { id } });

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    const oldStatus = task.status;
    Object.assign(task, updates);
    const savedTask = await this.taskRepository.save(task);

    // Log status change
    if (updates.status && updates.status !== oldStatus) {
      await this.activityRepository.save({
        type: ActivityType.TASK_STATUS_CHANGED,
        description: `Task status changed from ${oldStatus} to ${updates.status}`,
        userId,
        taskId: id,
        metadata: { oldStatus, newStatus: updates.status },
      });
    } else if (Object.keys(updates).length > 0) {
      await this.activityRepository.save({
        type: ActivityType.TASK_UPDATED,
        description: `Task "${task.title}" was updated`,
        userId,
        taskId: id,
      });
    }

    return this.getTaskById(savedTask.id);
  }

  async deleteTask(id: string, userId: string) {
    const task = await this.taskRepository.findOne({ where: { id } });

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    await this.taskRepository.remove(task);

    // Log deletion
    await this.activityRepository.save({
      type: ActivityType.TASK_DELETED,
      description: `Task "${task.title}" was deleted`,
      userId,
      metadata: { taskTitle: task.title },
    });

    return { message: 'Task deleted successfully' };
  }

  async addComment(taskId: string, userId: string, content: string) {
    const task = await this.taskRepository.findOne({ where: { id: taskId } });

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    const comment = this.commentRepository.create({
      content,
      userId,
      taskId,
    });

    const savedComment = await this.commentRepository.save(comment);

    // Log comment
    await this.activityRepository.save({
      type: ActivityType.COMMENT_ADDED,
      description: 'A comment was added to the task',
      userId,
      taskId,
    });

    return this.commentRepository.findOne({
      where: { id: savedComment.id },
      relations: ['user'],
    });
  }
}

