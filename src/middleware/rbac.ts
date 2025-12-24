import { Response, NextFunction } from 'express';
import { AppDataSource } from '../config/database';
import { TeamMember, TeamRole } from '../entities/TeamMember';
import { Task } from '../entities/Task';
import { AuthRequest } from './auth';

export { TeamRole };

export const requireAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (req.user?.role !== 'admin') {
    res.status(403).json({ error: 'Admin access required' });
    return;
  }
  next();
};

export const requireTeamRole = (requiredRole: TeamRole) => {
  return async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { teamId } = req.params;
      const userId = req.user!.id;

      const teamMemberRepository = AppDataSource.getRepository(TeamMember);
      const membership = await teamMemberRepository.findOne({
        where: { teamId, userId },
      });

      if (!membership) {
        res.status(403).json({ error: 'Not a team member' });
        return;
      }

      const roleHierarchy = {
        [TeamRole.MEMBER]: 1,
        [TeamRole.ADMIN]: 2,
        [TeamRole.OWNER]: 3,
      };

      if (roleHierarchy[membership.role] < roleHierarchy[requiredRole]) {
        res.status(403).json({ error: `Team ${requiredRole} access required` });
        return;
      }

      (req as any).teamRole = membership.role;
      next();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };
};

export const requireTaskAccess = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const taskRepository = AppDataSource.getRepository(Task);
    const task = await taskRepository.findOne({
      where: { id },
      relations: ['team'],
    });

    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    // Creator or assignee always has access
    if (task.creatorId === userId || task.assigneeId === userId) {
      next();
      return;
    }

    // Check team membership if task belongs to a team
    if (task.teamId) {
      const teamMemberRepository = AppDataSource.getRepository(TeamMember);
      const membership = await teamMemberRepository.findOne({
        where: { teamId: task.teamId, userId },
      });

      if (membership) {
        next();
        return;
      }
    }

    res.status(403).json({ error: 'Access denied to this task' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

