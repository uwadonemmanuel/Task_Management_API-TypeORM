import { Router } from 'express';
import { TeamController } from '../controllers/TeamController';
import { authenticate } from '../middleware/auth';
import { requireTeamRole, TeamRole } from '../middleware/rbac';
import { teamValidator, teamMemberValidator } from '../utils/validators';

const router = Router();
const teamController = new TeamController();

router.use(authenticate);

router.get('/', teamController.getAllTeams.bind(teamController));
router.get('/:id', teamController.getTeamById.bind(teamController));
router.post('/', teamValidator, teamController.createTeam.bind(teamController));
router.put('/:id', requireTeamRole(TeamRole.ADMIN), teamValidator, teamController.updateTeam.bind(teamController));
router.delete('/:id', requireTeamRole(TeamRole.OWNER), teamController.deleteTeam.bind(teamController));
router.post('/:id/members', requireTeamRole(TeamRole.ADMIN), teamMemberValidator, teamController.addMember.bind(teamController));
router.delete('/:id/members/:userId', requireTeamRole(TeamRole.ADMIN), teamController.removeMember.bind(teamController));
router.put('/:id/members/:userId/role', requireTeamRole(TeamRole.OWNER), teamController.updateMemberRole.bind(teamController));

export default router;

