import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApiFixture, id, validSubmission } from './helpers/api-fixture.js';
import { createTestPrisma } from './helpers/db.js';

// STRIDE "tampering by cross-site request" (NFR-08, SEC-03) on the Sprint 2 write routes. The origin check is shared
// middleware; this test proves it on the real routes with a real session: a foreign or missing Origin gets 403
// FORBIDDEN and the database does not change. AC-14 covers the same rule on a probe route.
const prisma = createTestPrisma();
const fx = createApiFixture(prisma);
const OPEN = id(202);          // Team A, open, no submission
const REVIEWED_SUB = id(301);  // Team A submission with feedback (milestone 201)
const FOREIGN = 'https://evil.example';
let s1: string; let a1: string;

beforeEach(async () => {
  await fx.reset();
  s1 = await fx.login('supervisor1@example.test');
  a1 = await fx.login('student.a1@example.test');
});
afterAll(() => prisma.$disconnect());

type Call = { name: string; cookie: () => string; method: 'post' | 'patch'; path: string; body: object };
const calls: Call[] = [
  { name: 'PATCH milestone (F-09)', cookie: () => s1, method: 'patch', path: `/api/milestones/${OPEN}`, body: { title: 'Changed by a foreign site' } },
  { name: 'close milestone (F-09)', cookie: () => s1, method: 'post', path: `/api/milestones/${OPEN}/close`, body: {} },
  { name: 'grade (F-10)', cookie: () => s1, method: 'post', path: `/api/submissions/${REVIEWED_SUB}/grade`, body: { score: 90 } },
  { name: 'first submission (F-04)', cookie: () => a1, method: 'post', path: `/api/milestones/${OPEN}/submission`, body: validSubmission },
];

async function snapshot() {
  const m = await prisma.milestone.findUniqueOrThrow({ where: { id: OPEN } });
  return {
    title: m.title, closedAt: m.closedAt,
    submissions: await prisma.submission.count(),
    grades: await prisma.grade.count(),
  };
}

describe('STRIDE tampering: foreign or missing Origin on the Sprint 2 write routes (NFR-08)', () => {
  for (const call of calls) {
    it(`SEC-03b refuses ${call.name} from a foreign Origin and from no Origin, and changes nothing`, async () => {
      const before = await snapshot();
      const foreign = await fx.api[call.method](call.path).set('Cookie', call.cookie()).set('Origin', FOREIGN).send(call.body);
      const missing = await fx.api[call.method](call.path).set('Cookie', call.cookie()).send(call.body);
      expect([foreign.status, foreign.body.error?.code]).toEqual([403, 'FORBIDDEN']);
      expect([missing.status, missing.body.error?.code]).toEqual([403, 'FORBIDDEN']);
      expect(await snapshot()).toEqual(before);
    });
  }

  it('SEC-03b refuses a revision (F-08) from a foreign Origin and from no Origin, and keeps only the original version', async () => {
    await fx.as(a1).post(`/api/milestones/${OPEN}/submission`).send(validSubmission).expect(201);
    const foreign = await fx.api.post(`/api/milestones/${OPEN}/revisions`).set('Cookie', a1).set('Origin', FOREIGN).send(validSubmission);
    const missing = await fx.api.post(`/api/milestones/${OPEN}/revisions`).set('Cookie', a1).send(validSubmission);
    expect([foreign.status, foreign.body.error?.code]).toEqual([403, 'FORBIDDEN']);
    expect([missing.status, missing.body.error?.code]).toEqual([403, 'FORBIDDEN']);
    const stored = await prisma.submission.findMany({ where: { milestoneId: OPEN }, select: { revisionNo: true, title: true } });
    expect(stored).toEqual([{ revisionNo: 1, title: validSubmission.title }]);
  });

  it('SEC-03b accepts the same requests from the app origin (control case)', async () => {
    await fx.as(s1).patch(`/api/milestones/${OPEN}`).send({ title: 'Renamed from the app' }).expect(200);
    await fx.as(a1).post(`/api/milestones/${OPEN}/submission`).send(validSubmission).expect(201);
  });
});
