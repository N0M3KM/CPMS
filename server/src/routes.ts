import type { PrismaClient } from '@prisma/client';
import type { Express } from 'express';
import { mountFeedbackWrites } from './feedback/routes.js';
import { mountGradeWrites } from './grades/routes.js';
import { mountMilestoneWrites } from './milestones/routes.js';
import type { Clock } from './platform/clock.js';
import { mountSearch } from './search/routes.js';
import type { SecurityKit } from './security/kit.js';
import { mountSubmissionWrites } from './submissions/routes.js';
import { mountTeamManagement } from './teams/manage.js';
import { mountScopedViews } from './views/routes.js';
import { mountProgress } from './views/progress.js';
import { mountTeamProject } from './teams/project.js';

// Single list of feature routes. server.ts and the tests both use it, so the route matrix
// test sees exactly the routes that production serves.
export function mountFeatureRoutes(app: Express, security: SecurityKit, prisma: PrismaClient, clock: Clock): void {
  mountScopedViews(app, security, prisma, clock);
  mountProgress(app, security, prisma, clock);
  mountSearch(app, security, prisma, clock);
  mountTeamProject(app, security, prisma);
  mountMilestoneWrites(app, security, prisma, clock);
  mountSubmissionWrites(app, security, prisma, clock);
  mountTeamManagement(app, security, prisma);
  mountFeedbackWrites(app, security, prisma);
  mountGradeWrites(app, security, prisma);
}
