import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApiFixture, id, validSubmission } from './helpers/api-fixture.js';
import { createTestPrisma } from './helpers/db.js';

const prisma = createTestPrisma();
const fx = createApiFixture(prisma);
const path = '/api/progress';
const empty = { notSubmitted: 0, submitted: 0, reviewed: 0, overdue: 0, closed: 0 };
const board = (cookie: string) => fx.as(cookie).get(path).expect(200).expect('Cache-Control', 'no-store');
const student = () => fx.login('student.a1@example.test');
const supervisor = () => fx.login('supervisor1@example.test');
const row = (counts: Partial<typeof empty> = {}) => ({ ...empty, ...counts });

beforeEach(() => fx.reset());
afterAll(() => prisma.$disconnect());

describe('F-11 scoped progress board', () => {
  it('TEST-73 returns only supervised rows with a whitelist and stable order', async () => {
    const s1 = await supervisor();
    const s2 = await fx.login('supervisor2@example.test');
    await prisma.milestone.update({ where: { id: id(202) }, data: { closedAt: fx.clock.now() } });
    const { body } = await board(s1);
    expect(body).toEqual({
      teams: [
        { id: id(101), name: 'Team A', supervisor: { id: id(1), name: expect.any(String) },
          progress: row({ reviewed: 1, closed: 1 }), total: 2 },
        { id: id(102), name: 'Team B', supervisor: { id: id(1), name: expect.any(String) },
          progress: row({ overdue: 1, submitted: 1 }), total: 2 },
      ],
      totals: { ...row({ reviewed: 1, closed: 1, overdue: 1, submitted: 1 }), total: 4 },
    });
    expect((await board(s2)).body.teams).toEqual([
      { id: id(103), name: 'Team C', supervisor: { id: id(2), name: expect.any(String) },
        progress: row({ notSubmitted: 1 }), total: 1 },
    ]);
    await prisma.team.update({ where: { id: id(102) }, data: { name: 'Alpha team' } });
    expect((await board(s1)).body.teams.map((team: { id: string }) => team.id)).toEqual([id(102), id(101)]);
  });

  it('TEST-74 limits students to their membership', async () => {
    const a = await student();
    const b = await fx.login('student.b1@example.test');
    expect((await board(a)).body.teams.map((team: { id: string }) => team.id)).toEqual([id(101)]);
    expect((await board(b)).body.teams.map((team: { id: string }) => team.id)).toEqual([id(102)]);
  });

  it('TEST-75 counts every milestone exactly once, including rows beyond the search cap', async () => {
    const s1 = await supervisor();
    await prisma.milestone.createMany({
      data: Array.from({ length: 1_001 }, (_, i) => ({
        id: id(2000 + i), title: 'Counted milestone', teamId: id(101), createdById: id(1), dueAt: fx.clock.now(),
      })),
    });
    const { body } = await board(s1);
    expect(body.teams[0]).toMatchObject({ progress: row({ notSubmitted: 1002, reviewed: 1 }), total: 1003 });
    expect(body.totals).toEqual({ ...row({ notSubmitted: 1002, reviewed: 1, overdue: 1, submitted: 1 }), total: 1005 });
  });

  it('TEST-76 observes deadline, close and current-revision precedence', async () => {
    const a = await student();
    const s1 = await supervisor();
    const now = fx.clock.now();
    await prisma.milestone.update({ where: { id: id(203) }, data: { closedAt: now } });
    await prisma.milestone.update({ where: { id: id(202) }, data: { dueAt: now } });
    expect((await board(s1)).body.totals).toEqual({ ...row({ reviewed: 1, notSubmitted: 1, closed: 1, submitted: 1 }), total: 4 });

    await prisma.milestone.update({ where: { id: id(201) }, data: { dueAt: now } });
    await fx.as(a).post('/api/milestones/' + id(201) + '/revisions').send(validSubmission).expect(201);
    await fx.as(s1).post('/api/milestones/' + id(201) + '/close').send({}).expect(200);
    fx.clock.advance(1);
    const { body } = await board(s1);
    expect(body.teams[0].progress).toEqual(row({ submitted: 1, overdue: 1 }));
    expect(body.teams[1].progress).toEqual(row({ closed: 1, submitted: 1 }));
  });

  it('TEST-77 returns zero totals for unassigned users and a zero row for an empty team', async () => {
    const a = await student();
    const s2 = await fx.login('supervisor2@example.test');
    const s1 = await supervisor();
    await prisma.teamMember.deleteMany({ where: { studentId: id(11) } });
    await prisma.team.update({ where: { id: id(103) }, data: { supervisorId: id(1) } });
    await prisma.team.create({ data: { id: id(104), name: 'Team D', supervisorId: id(1) } });
    for (const cookie of [a, s2]) {
      expect((await board(cookie)).body).toEqual({ teams: [], totals: { ...empty, total: 0 } });
    }
    expect((await board(s1)).body.teams.at(-1)).toMatchObject({ id: id(104), progress: empty, total: 0 });
  });

  it('TEST-78 isolates totals from foreign creation, submission, feedback and closure', async () => {
    const a = await student();
    const s1 = await supervisor();
    const s2 = await fx.login('supervisor2@example.test');
    const c = await fx.login('student.c1@example.test');
    const visible = async () => (await Promise.all([board(a), board(s1)])).map(result => result.body);
    const original = await visible();
    const created = await fx.as(s2).post('/api/teams/' + id(103) + '/milestones')
      .send({ title: 'Foreign progress check', dueAt: new Date(fx.clock.now().getTime() + 3_600_000).toISOString() }).expect(201);
    const milestone = created.body.id;
    expect(await visible()).toEqual(original);
    const submitted = await fx.as(c).post('/api/milestones/' + milestone + '/submission').send(validSubmission).expect(201);
    expect(await visible()).toEqual(original);
    await fx.as(s2).post('/api/submissions/' + submitted.body.id + '/feedback')
      .send({ comment: 'Synthetic review of the foreign progress milestone.' }).expect(201);
    expect(await visible()).toEqual(original);
    await fx.as(s2).post('/api/milestones/' + milestone + '/close').send({}).expect(200);
    expect(await visible()).toEqual(original);
  });

  it.each([0, 15, 30, 60])('TEST-102 agrees with detail and search at grace %i boundaries', async gracePeriodMinutes => {
    let a = await student();
    const dueAt = fx.clock.now();
    await prisma.milestone.update({ where: { id: id(202) }, data: { dueAt, gracePeriodMinutes } });
    const expected = async (status: string) => {
      const view = fx.as(a);
      const [progress, detail, team, search] = await Promise.all([
        board(a),
        view.get('/api/milestones/' + id(202)).expect(200),
        view.get('/api/teams/' + id(101)).expect(200),
        view.get('/api/search?q=Prototype&status=' + status).expect(200),
      ]);
      expect(progress.body.teams[0].progress).toEqual(row({
        reviewed: 1, ...(status === 'OVERDUE' ? { overdue: 1 } : { notSubmitted: 1 }),
      }));
      expect(detail.body.status).toBe(status);
      expect(team.body.milestones.find((item: { id: string }) => item.id === id(202)).status).toBe(status);
      expect(search.body.items.map((item: { id: string }) => item.id)).toEqual([id(202)]);
    };
    await expected('NOT_SUBMITTED');
    fx.clock.advance(gracePeriodMinutes * 60_000);
    // The fixture session lasts one hour. Authenticate again at the 60-minute boundary.
    if (gracePeriodMinutes === 60) a = await student();
    await expected('NOT_SUBMITTED');
    fx.clock.advance(1);
    await expected('OVERDUE');
  });

  it('TEST-102 refreshes counts after deadline edit and feedback, including a new app instance', async () => {
    const s1 = await supervisor();
    const before = await board(s1);
    const dueAt = new Date(fx.clock.now().getTime() + 60_000).toISOString();
    await fx.as(s1).patch('/api/milestones/' + id(203)).send({ dueAt }).expect(200);
    await fx.as(s1).post('/api/submissions/' + id(302) + '/feedback')
      .send({ comment: 'The requirements are ready for review.' }).expect(201);
    const after = await board(s1);
    expect(before.body.teams[1].progress).toEqual(row({ overdue: 1, submitted: 1 }));
    expect(after.body.teams[1].progress).toEqual(row({ notSubmitted: 1, reviewed: 1 }));
    const restarted = createApiFixture(prisma);
    const fresh = await restarted.login('supervisor1@example.test');
    expect((await restarted.as(fresh).get(path).expect(200)).body).toEqual(after.body);
  });

  it('TEST-104 requires authentication first, rejects query keys and does not cache or leak errors', async () => {
    await fx.api.get(path + '?teamId=foreign').expect(401).expect('Cache-Control', 'no-store');
    const a = await student();
    for (const query of ['teamId=foreign', 'q=a&q=b']) {
      const response = await fx.as(a).get(path + '?' + query).expect(400).expect('Cache-Control', 'no-store');
      expect(response.body).toEqual({ error: { code: 'VALIDATION_ERROR', message: 'The request is not valid.' } });
    }
    await fx.as(a).post('/api/auth/logout').expect(200);
    const revoked = await fx.as(a).get(path).expect(401);
    const expiring = await student();
    fx.clock.advance(3_600_001);
    const expired = await fx.as(expiring).get(path).expect(401);
    for (const response of [revoked, expired]) {
      expect(response.body).toEqual({ error: { code: 'UNAUTHENTICATED', message: expect.any(String) } });
    }
  });
});
