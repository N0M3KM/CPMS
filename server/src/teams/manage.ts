import { Prisma, type PrismaClient } from '@prisma/client';
import type { Express } from 'express';
import { z } from 'zod';
import { AppError } from '../platform/errors.js';
import type { SecurityKit } from '../security/kit.js';
import { principalOf } from '../security/principal.js';
import { parse, uuidSchema } from '../security/validate.js';
import { noStore } from '../views/no-store.js';

const renameSchema = z.strictObject({ name: z.string().trim().min(1).max(100) });
const addMemberSchema = z.strictObject({ studentId: uuidSchema });
const candidateQuery = z.strictObject({ q: z.string().trim().min(1).max(254) });

function uniqueConflict(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

export function mountTeamManagement(app: Express, security: SecurityKit, prisma: PrismaClient): void {
  const supervisorOnly = [noStore, security.requireAuth, security.requireRole('SUPERVISOR')];

  app.patch('/api/teams/:teamId', ...supervisorOnly, ...security.jsonBody, async (req, res) => {
    const id = parse(uuidSchema, req.params.teamId);
    const supervisorId = principalOf(req).userId;
    const { name } = parse(renameSchema, req.body);
    try {
      const result = await prisma.team.updateMany({ where: { id, supervisorId }, data: { name } });
      if (result.count === 0) throw AppError.notFound();
    } catch (error) {
      if (uniqueConflict(error)) throw AppError.conflict('TEAM_NAME_EXISTS', 'A team already uses that name.');
      throw error;
    }
    res.sendStatus(204);
  });

  app.get('/api/teams/:teamId/member-candidates', ...supervisorOnly, async (req, res) => {
    await security.teams.requireTeam(principalOf(req), String(req.params.teamId));
    const { q } = parse(candidateQuery, req.query);
    const students = await prisma.user.findMany({
      where: {
        role: 'STUDENT',
        membership: null,
        OR: [{ name: { contains: q, mode: 'insensitive' } }, { email: { equals: q, mode: 'insensitive' } }],
      },
      select: { id: true, name: true },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      take: 20,
    });
    res.json({ students });
  });

  app.post('/api/teams/:teamId/members', ...supervisorOnly, ...security.jsonBody, async (req, res) => {
    const { id: teamId } = await security.teams.requireTeam(principalOf(req), String(req.params.teamId));
    const { studentId } = parse(addMemberSchema, req.body);
    const student = await prisma.user.findFirst({
      where: { id: studentId, role: 'STUDENT' }, select: { id: true },
    });
    if (!student) throw AppError.notFound();
    try {
      await prisma.teamMember.create({ data: { teamId, studentId } });
    } catch (error) {
      if (uniqueConflict(error)) {
        throw AppError.conflict('STUDENT_ALREADY_ASSIGNED', 'That student already belongs to a team.');
      }
      throw error;
    }
    res.status(201).end();
  });

  app.delete('/api/teams/:teamId/members/:studentId', ...supervisorOnly, ...security.jsonBody, async (req, res) => {
    const { id: teamId } = await security.teams.requireTeam(principalOf(req), String(req.params.teamId));
    const studentId = parse(uuidSchema, req.params.studentId);
    const result = await prisma.teamMember.deleteMany({ where: { teamId, studentId } });
    if (result.count === 0) throw AppError.notFound();
    res.sendStatus(204);
  });
}
