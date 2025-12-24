import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { TaskService } from '../services/TaskService';
import { validationResult } from 'express-validator';

export class TaskController {
  private taskService = new TaskService();

  async getAllTasks(req: AuthRequest, res: Response) {
    try {
      const filters = {
        status: req.query.status as string,
        priority: req.query.priority as string,
        assigneeId: req.query.assigneeId as string,
        teamId: req.query.teamId as string,
        creatorId: req.query.creatorId as string,
        search: req.query.search as string,
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 20,
      };

      const result = await this.taskService.getAllTasks(filters);
      res.json(result);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  }

  async getTaskById(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const task = await this.taskService.getTaskById(id);
      res.json(task);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  }

  async createTask(req: AuthRequest, res: Response) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const userId = req.user!.id;
      const task = await this.taskService.createTask(req.body, userId);
      res.status(201).json(task);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  }

  async updateTask(req: AuthRequest, res: Response) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { id } = req.params;
      const userId = req.user!.id;
      const task = await this.taskService.updateTask(id, req.body, userId);
      res.json(task);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  }

  async deleteTask(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.id;
      const result = await this.taskService.deleteTask(id, userId);
      res.json(result);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  }

  async addComment(req: AuthRequest, res: Response) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { id } = req.params;
      const userId = req.user!.id;
      const { content } = req.body;
      const comment = await this.taskService.addComment(id, userId, content);
      res.status(201).json(comment);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  }
}

