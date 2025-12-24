import { body, ValidationChain } from 'express-validator';
import { TaskStatus, TaskPriority } from '../entities/Task';
import { TeamRole } from '../entities/TeamMember';

export const registerValidator: ValidationChain[] = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('firstName').trim().notEmpty(),
  body('lastName').trim().notEmpty(),
];

export const loginValidator: ValidationChain[] = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
];

export const taskValidator: ValidationChain[] = [
  body('title').trim().notEmpty().isLength({ min: 1, max: 255 }),
  body('description').optional().trim(),
  body('status')
    .optional()
    .isIn([TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.REVIEW, TaskStatus.DONE]),
  body('priority')
    .optional()
    .isIn([TaskPriority.LOW, TaskPriority.MEDIUM, TaskPriority.HIGH, TaskPriority.URGENT]),
  body('dueDate').optional().isISO8601(),
  body('tags').optional().isArray(),
  body('estimatedHours').optional().isNumeric(),
];

export const teamValidator: ValidationChain[] = [
  body('name').trim().notEmpty().isLength({ min: 1, max: 255 }),
  body('description').optional().trim(),
];

export const commentValidator: ValidationChain[] = [
  body('content').trim().notEmpty().isLength({ min: 1 }),
];

export const teamMemberValidator: ValidationChain[] = [
  body('userId').isUUID(),
  body('role')
    .optional()
    .isIn([TeamRole.OWNER, TeamRole.ADMIN, TeamRole.MEMBER]),
];

