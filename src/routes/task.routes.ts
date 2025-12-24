import { Router } from 'express';
import { TaskController } from '../controllers/TaskController';
import { authenticate } from '../middleware/auth';
import { requireTaskAccess } from '../middleware/rbac';
import { taskValidator, commentValidator } from '../utils/validators';

const router = Router();
const taskController = new TaskController();

router.use(authenticate);

router.get('/', taskController.getAllTasks.bind(taskController));
router.get('/:id', requireTaskAccess, taskController.getTaskById.bind(taskController));
router.post('/', taskValidator, taskController.createTask.bind(taskController));
router.put('/:id', requireTaskAccess, taskValidator, taskController.updateTask.bind(taskController));
router.delete('/:id', requireTaskAccess, taskController.deleteTask.bind(taskController));
router.post('/:id/comments', requireTaskAccess, commentValidator, taskController.addComment.bind(taskController));

export default router;

