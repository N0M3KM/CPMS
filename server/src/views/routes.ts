import type { Prisma, PrismaClient } from '@prisma/client';
import type { Express } from 'express';
import { submissionClosesAt } from '../domain/deadline.js';
import type { Clock } from '../platform/clock.js';
import { AppError } from '../platform/errors.js';
import { pickFields } from '../security/dto.js';
import type { SecurityKit } from '../security/kit.js';
import { scopeFor, teamWhere } from '../security/team-access.js';
import { parse, uuidSchema } from '../security/validate.js';
import { currentOf } from './current-revision.js';
import { noStore } from './no-store.js';
import { emptyProgressCounts, progressKey } from './progress-counts.js';
import { milestoneStatus } from './status.js';

const personFields = { id: true, name: true } as const;
const milestoneFields = { id: true, title: true, dueAt: true, gracePeriodMinutes: true } as const;
const teamSelect = {
  id: true,
  name: true,
  supervisor: { select: personFields },
  members: {
    orderBy: [{ student: { name: 'asc' } }, { studentId: 'asc' }],
    select: { student: { select: personFields } },
  },
  milestones: {
    orderBy: [{ dueAt: 'asc' }, { id: 'asc' }],
    select: {
      ...milestoneFields,
      closedAt: true,
      submissions: { orderBy: { revisionNo: 'desc' as const }, take: 1, select: { feedback: { select: { id: true } } } },
    },
  },
} satisfies Prisma.TeamSelect;

type TeamRow = Prisma.TeamGetPayload<{ select: typeof teamSelect }>;

function teamDto({ id, name, supervisor, members }: TeamRow) {
  return { id, name, supervisor, members: members.map(({ student }) => student) };
}

function milestoneDto(milestone: TeamRow['milestones'][number], now: Date) {
  const cutoff = submissionClosesAt(milestone);
  const status = milestoneStatus({
    submissionClosesAt: cutoff, closedAt: milestone.closedAt, submission: milestone.submissions[0] ?? null,
  }, now);
  return { ...pickFields(milestone, ['id', 'title', 'dueAt']), submissionClosesAt: cutoff, status } as const;
}

export function mountScopedViews(
  app: Express, security: SecurityKit, prisma: PrismaClient, clock: Clock,
): void {
  app.get('/api/teams', noStore, security.requireAuth, async (req, res) => {
    const where = teamWhere(scopeFor(req.principal!));
    const rows = await prisma.team.findMany({ where, select: teamSelect, orderBy: { name: 'asc' } });
    const now = clock.now();
    const teams = rows.map(team => {
      const progress = emptyProgressCounts();
      let nextDue: Omit<ReturnType<typeof milestoneDto>, 'status'> | null = null;
      for (const milestone of team.milestones) {
        const { status, ...candidate } = milestoneDto(milestone, now);
        progress[progressKey[status]]++;
        if (status !== 'NOT_SUBMITTED') continue;
        const cutoff = candidate.submissionClosesAt.getTime();
        const nextCutoff = nextDue?.submissionClosesAt.getTime() ?? Infinity;
        if (cutoff < nextCutoff || (cutoff === nextCutoff && nextDue && candidate.id < nextDue.id)) {
          nextDue = candidate;
        }
      }
      return { ...teamDto(team), progress, nextDue };
    });
    res.json({ teams });
  });

  app.get('/api/teams/:teamId', noStore, security.requireAuth, async (req, res) => {
    const id = parse(uuidSchema, req.params.teamId);
    const where = { ...teamWhere(scopeFor(req.principal!)), id };
    const team = await prisma.team.findFirst({
      where,
      select: { ...teamSelect, projectName: true, projectDescription: true },
    });
    if (!team) throw AppError.notFound();

    const now = clock.now();
    res.json({
      ...teamDto(team),
      projectName: team.projectName,
      projectDescription: team.projectDescription,
      milestones: team.milestones.map(milestone => milestoneDto(milestone, now)),
    });
  });

  app.get('/api/milestones/:milestoneId', noStore, security.requireAuth, async (req, res) => {
    const id = parse(uuidSchema, req.params.milestoneId);
    const milestone = await prisma.milestone.findFirst({
      where: { id, team: teamWhere(scopeFor(req.principal!)) },
      select: {
        ...milestoneFields,
        teamId: true,
        description: true,
        closedAt: true,
        submissions: {
          orderBy: { revisionNo: 'asc' },
          select: {
            id: true, revisionNo: true, title: true, description: true, link: true, submittedAt: true,
            feedback: { select: { id: true, comment: true, createdAt: true } },
            grade: { select: { score: true, createdAt: true, supervisor: { select: personFields } } },
          },
        },
      },
    });
    if (!milestone) throw AppError.notFound();

    // `submission` keeps its six Sprint 1 keys and is the current (last) revision; F-08 adds `revisions[]`.
    const { submissions, gracePeriodMinutes, ...rest } = milestone;
    const cutoff = submissionClosesAt({ dueAt: milestone.dueAt, gracePeriodMinutes });
    const revisions = submissions.map(({ id, revisionNo, title, description, link, submittedAt, feedback, grade }) =>
      ({ revisionNo, id, title, description, link, submittedAt, feedback, grade }));
    const current = currentOf(submissions);
    const submission = current && pickFields(current, ['id', 'title', 'description', 'link', 'submittedAt', 'feedback']);
    res.json({
      ...rest, submissionClosesAt: cutoff, submission, revisions,
      status: milestoneStatus({ submissionClosesAt: cutoff, closedAt: milestone.closedAt, submission }, clock.now()),
    });
  });
}
