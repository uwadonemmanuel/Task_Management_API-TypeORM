import { AppDataSource } from '../config/database';
import { Team } from '../entities/Team';
import { TeamMember, TeamRole } from '../entities/TeamMember';
import { Activity, ActivityType } from '../entities/Activity';
import { AppError } from '../middleware/errorHandler';

export class TeamService {
  private teamRepository = AppDataSource.getRepository(Team);
  private teamMemberRepository = AppDataSource.getRepository(TeamMember);
  private activityRepository = AppDataSource.getRepository(Activity);

  async getAllTeams(userId?: string) {
    const queryBuilder = this.teamRepository
      .createQueryBuilder('team')
      .leftJoinAndSelect('team.owner', 'owner')
      .leftJoinAndSelect('team.members', 'members')
      .leftJoinAndSelect('members.user', 'memberUser');

    if (userId) {
      queryBuilder.where('team.ownerId = :userId', { userId }).orWhere(
        'members.userId = :userId',
        { userId }
      );
    }

    return queryBuilder.getMany();
  }

  async getTeamById(id: string) {
    const team = await this.teamRepository.findOne({
      where: { id },
      relations: ['owner', 'members', 'members.user', 'tasks'],
    });

    if (!team) {
      throw new AppError('Team not found', 404);
    }

    return team;
  }

  async createTeam(data: { name: string; description?: string }, ownerId: string) {
    const team = this.teamRepository.create({
      ...data,
      ownerId,
    });

    const savedTeam = await this.teamRepository.save(team);

    // Add owner as team member with OWNER role
    await this.teamMemberRepository.save({
      teamId: savedTeam.id,
      userId: ownerId,
      role: TeamRole.OWNER,
    });

    // Log team creation
    await this.activityRepository.save({
      type: ActivityType.TEAM_CREATED,
      description: `Team "${team.name}" was created`,
      userId: ownerId,
      teamId: savedTeam.id,
    });

    return this.getTeamById(savedTeam.id);
  }

  async updateTeam(id: string, updates: Partial<Team>, userId: string) {
    const team = await this.teamRepository.findOne({ where: { id } });

    if (!team) {
      throw new AppError('Team not found', 404);
    }

    // Check if user is owner or admin
    const membership = await this.teamMemberRepository.findOne({
      where: { teamId: id, userId },
    });

    if (!membership || (membership.role !== TeamRole.OWNER && membership.role !== TeamRole.ADMIN)) {
      throw new AppError('Only team owners and admins can update the team', 403);
    }

    Object.assign(team, updates);
    return this.teamRepository.save(team);
  }

  async deleteTeam(id: string, userId: string) {
    const team = await this.teamRepository.findOne({ where: { id } });

    if (!team) {
      throw new AppError('Team not found', 404);
    }

    if (team.ownerId !== userId) {
      throw new AppError('Only team owner can delete the team', 403);
    }

    await this.teamRepository.remove(team);
    return { message: 'Team deleted successfully' };
  }

  async addMember(teamId: string, userId: string, newUserId: string, role: TeamRole = TeamRole.MEMBER) {
    const team = await this.teamRepository.findOne({ where: { id: teamId } });

    if (!team) {
      throw new AppError('Team not found', 404);
    }

    // Check if requester has permission
    const requesterMembership = await this.teamMemberRepository.findOne({
      where: { teamId, userId },
    });

    if (!requesterMembership || (requesterMembership.role !== TeamRole.OWNER && requesterMembership.role !== TeamRole.ADMIN)) {
      throw new AppError('Only team owners and admins can add members', 403);
    }

    // Check if user is already a member
    const existingMember = await this.teamMemberRepository.findOne({
      where: { teamId, userId: newUserId },
    });

    if (existingMember) {
      throw new AppError('User is already a team member', 400);
    }

    const member = this.teamMemberRepository.create({
      teamId,
      userId: newUserId,
      role,
    });

    const savedMember = await this.teamMemberRepository.save(member);

    // Log member addition
    await this.activityRepository.save({
      type: ActivityType.MEMBER_ADDED,
      description: 'A new member was added to the team',
      userId,
      teamId,
      metadata: { newMemberId: newUserId, role },
    });

    return this.teamMemberRepository.findOne({
      where: { id: savedMember.id },
      relations: ['user'],
    });
  }

  async removeMember(teamId: string, userId: string, memberUserId: string) {
    const team = await this.teamRepository.findOne({ where: { id: teamId } });

    if (!team) {
      throw new AppError('Team not found', 404);
    }

    // Check if requester has permission
    const requesterMembership = await this.teamMemberRepository.findOne({
      where: { teamId, userId },
    });

    if (!requesterMembership || (requesterMembership.role !== TeamRole.OWNER && requesterMembership.role !== TeamRole.ADMIN)) {
      throw new AppError('Only team owners and admins can remove members', 403);
    }

    // Cannot remove owner
    if (team.ownerId === memberUserId) {
      throw new AppError('Cannot remove team owner', 400);
    }

    const member = await this.teamMemberRepository.findOne({
      where: { teamId, userId: memberUserId },
    });

    if (!member) {
      throw new AppError('Member not found', 404);
    }

    await this.teamMemberRepository.remove(member);

    // Log member removal
    await this.activityRepository.save({
      type: ActivityType.MEMBER_REMOVED,
      description: 'A member was removed from the team',
      userId,
      teamId,
      metadata: { removedMemberId: memberUserId },
    });

    return { message: 'Member removed successfully' };
  }

  async updateMemberRole(teamId: string, userId: string, memberUserId: string, newRole: TeamRole) {
    const team = await this.teamRepository.findOne({ where: { id: teamId } });

    if (!team) {
      throw new AppError('Team not found', 404);
    }

    // Only owner can change roles
    if (team.ownerId !== userId) {
      throw new AppError('Only team owner can change member roles', 403);
    }

    // Cannot change owner role
    if (team.ownerId === memberUserId) {
      throw new AppError('Cannot change owner role', 400);
    }

    const member = await this.teamMemberRepository.findOne({
      where: { teamId, userId: memberUserId },
    });

    if (!member) {
      throw new AppError('Member not found', 404);
    }

    member.role = newRole;
    return this.teamMemberRepository.save(member);
  }
}

