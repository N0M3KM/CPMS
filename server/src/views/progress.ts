import type { PrismaClient } from '@prisma/client';
import type { Express } from 'express';
import { z } from 'zod';
import { submissionClosesAt } from '../domain/deadline.js';
import type { Clock } from '../platform/clock.js';
import type { SecurityKit } from '../security/kit.js';
import { principalOf } from '../security/principal.js';
import { scopeFor, teamWhere } from '../security/team-access.js';
import { parse } from '../security/validate.js';
import { noStore } from './no-store.js';
import { emptyProgressCounts, progressKey } from './progress-counts.js';
import { milestoneStatus } from './status.js';

const noQuery = z.strictObject({});

export function mountProgress(app: Express, security: SecurityKit, prisma: PrismaClient, clock: Clock): void {
  app.get('/api/progress', noStore, security.requireAuth, async (req, res) => {
    parse(noQuery, req.query);
    const rows = await prisma.team.findMany({
      where: teamWhere(scopeFor(principalOf(req))),
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      select: {
        id: true,
        name: true,
        supervisor: { select: { id: true, name: true } },
        milestones: {
          select: {
            dueAt: true,
            gracePeriodMinutes: true,
            closedAt: true,
            submissions: { orderBy: { revisionNo: 'desc' }, take: 1, select: { feedback: { select: { id: true } } } },
          },
        },
      },
    });
    const now = clock.now();
    const totals = { ...emptyProgressCounts(), total: 0 };
    const teams = rows.map(({ id, name, supervisor, milestones }) => {
      const progress = emptyProgressCounts();
      for (const milestone of milestones) {
        const status = milestoneStatus({
          submissionClosesAt: submissionClosesAt(milestone),
          closedAt: milestone.closedAt,
          submission: milestone.submissions[0] ?? null,
        }, now);
        const key = progressKey[status];
        progress[key]++;
        totals[key]++;
      }
      const total = milestones.length;
      totals.total += total;
      return { id, name, supervisor, progress, total };
    });
    res.json({ teams, totals });
  });
}
