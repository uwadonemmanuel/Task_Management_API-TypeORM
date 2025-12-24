import { Response } from 'express';
import { AppDataSource } from '../config/database';
import { User } from '../entities/User';
import { AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

export class UserController {
  private userRepository = AppDataSource.getRepository(User);

  async getAllUsers(req: AuthRequest, res: Response) {
    try {
      const users = await this.userRepository.find({
        select: ['id', 'email', 'firstName', 'lastName', 'avatar', 'role', 'isActive', 'createdAt'],
      });
      res.json(users);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getUserById(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const user = await this.userRepository.findOne({
        where: { id },
        select: ['id', 'email', 'firstName', 'lastName', 'avatar', 'role', 'isActive', 'createdAt', 'updatedAt'],
      });

      if (!user) {
        throw new AppError('User not found', 404);
      }

      res.json(user);
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  }

  async updateProfile(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const { firstName, lastName, avatar } = req.body;

      const user = await this.userRepository.findOne({ where: { id: userId } });

      if (!user) {
        throw new AppError('User not found', 404);
      }

      if (firstName) user.firstName = firstName;
      if (lastName) user.lastName = lastName;
      if (avatar !== undefined) user.avatar = avatar;

      const updatedUser = await this.userRepository.save(user);
      const { password: _, ...userWithoutPassword } = updatedUser;

      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  }
}

