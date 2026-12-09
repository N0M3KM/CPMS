import type { PrismaClient } from '@prisma/client';
import type { Express } from 'express';
import { z } from 'zod';
import { AppError } from '../platform/errors.js';
import type { SecurityKit } from '../security/kit.js';
import { principalOf } from '../security/principal.js';
import { scopeFor, teamWhere } from '../security/team-access.js';
import { parse, uuidSchema } from '../security/validate.js';
import { noStore } from '../views/no-store.js';

const detailsSchema = z.strictObject({
  projectName: z.string().trim().min(1).max(100),
  projectDescription: z.string().trim().min(1).max(1000),
});

export function mountTeamProject(app: Express, security: SecurityKit, prisma: PrismaClient): void {
  app.put('/api/teams/:teamId/project', noStore, security.requireAuth, ...security.jsonBody, async (req, res) => {
    const id = parse(uuidSchema, req.params.teamId);
    const details = parse(detailsSchema, req.body);
    const scope = teamWhere(scopeFor(principalOf(req)));
    const result = await prisma.team.updateMany({ where: { id, ...scope }, data: details });
    if (result.count === 0) throw AppError.notFound();
    res.sendStatus(204);
  });
}
