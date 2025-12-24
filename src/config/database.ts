import 'reflect-metadata';
import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import { User } from '../entities/User';
import { Task } from '../entities/Task';
import { Team } from '../entities/Team';
import { Comment } from '../entities/Comment';
import { Activity } from '../entities/Activity';
import { TeamMember } from '../entities/TeamMember';

// Load environment variables
dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || undefined,
  database: process.env.DB_DATABASE || 'taskmanagement',
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.NODE_ENV === 'development',
  entities: [User, Task, Team, Comment, Activity, TeamMember],
  migrations: ['src/migrations/*.ts'],
  subscribers: [],
});

