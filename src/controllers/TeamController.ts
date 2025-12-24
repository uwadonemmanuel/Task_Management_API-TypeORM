import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { TeamService } from '../services/TeamService';
import { validationResult } from 'express-validator';

export class TeamController {
  private teamService = new TeamService();

  async getAllTeams(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const teams = await this.teamService.getAllTeams(userId);
      res.json(teams);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  }

  async getTeamById(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const team = await this.teamService.getTeamById(id);
      res.json(team);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  }

  async createTeam(req: AuthRequest, res: Response) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const userId = req.user!.id;
      const team = await this.teamService.createTeam(req.body, userId);
      res.status(201).json(team);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  }

  async updateTeam(req: AuthRequest, res: Response) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { id } = req.params;
      const userId = req.user!.id;
      const team = await this.teamService.updateTeam(id, req.body, userId);
      res.json(team);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  }

  async deleteTeam(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.id;
      const result = await this.teamService.deleteTeam(id, userId);
      res.json(result);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  }

  async addMember(req: AuthRequest, res: Response) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { id } = req.params;
      const userId = req.user!.id;
      const { userId: newUserId, role } = req.body;
      const member = await this.teamService.addMember(id, userId, newUserId, role);
      res.status(201).json(member);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  }

  async removeMember(req: AuthRequest, res: Response) {
    try {
      const { id, userId: memberUserId } = req.params;
      const userId = req.user!.id;
      const result = await this.teamService.removeMember(id, userId, memberUserId);
      res.json(result);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  }

  async updateMemberRole(req: AuthRequest, res: Response) {
    try {
      const { id, userId: memberUserId } = req.params;
      const userId = req.user!.id;
      const { role } = req.body;
      const member = await this.teamService.updateMemberRole(id, userId, memberUserId, role);
      res.json(member);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  }
}

