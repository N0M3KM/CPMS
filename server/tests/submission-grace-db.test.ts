import { afterAll, beforeEach, expect, it } from 'vitest';
import { createApiFixture, id, SEED_NOW, validSubmission } from './helpers/api-fixture.js';
import { createTestPrisma } from './helpers/db.js';

const prisma = createTestPrisma();
const fx = createApiFixture(prisma);
const milestoneId = id(202);
const milestoneUrl = `/api/milestones/${milestoneId}`;
const dueAt = SEED_NOW;
const cutoff = new Date(dueAt.getTime() + 30 * 60_000);

beforeEach(fx.reset);
afterAll(() => prisma.$disconnect());

async function setGrace(gracePeriodMinutes = 30, scheduledDueAt = dueAt) {
  return prisma.milestone.update({
    where: { id: milestoneId },
    data: { dueAt: scheduledDueAt, gracePeriodMinutes },
  });
}

it('TEST-24 accepts an authorized first submission one millisecond after dueAt during grace', async () => {
  await setGrace();
  const student = fx.as(await fx.login('student.a1@example.test'));
  fx.clock.advance(1);

  const result = await student.post(`${milestoneUrl}/submission`).send(validSubmission);
  expect([result.status, result.body.error?.code]).toEqual([201, undefined]);
  expect(await prisma.submission.findUniqueOrThrow({ where: { id: result.body.id } })).toMatchObject({
    milestoneId, submittedById: id(11), submittedAt: new Date(dueAt.getTime() + 1),
  });
});

it.each([
  { gracePeriodMinutes: 30, offset: 0, status: 201, errorCode: undefined, rows: 1 },
  { gracePeriodMinutes: 0, offset: 0, status: 201, errorCode: undefined, rows: 1 },
  { gracePeriodMinutes: 0, offset: 1, status: 409, errorCode: 'DEADLINE_PASSED', rows: 0 },
])('TEST-24 with $gracePeriodMinutes minutes of grace at dueAt + $offset ms returns $status', async ({
  gracePeriodMinutes, offset, status, errorCode, rows,
}) => {
  await setGrace(gracePeriodMinutes);
  const student = fx.as(await fx.login('student.a1@example.test'));
  fx.clock.advance(offset);
  const result = await student.post(`${milestoneUrl}/submission`).send(validSubmission);
  expect([result.status, result.body.error?.code]).toEqual([status, errorCode]);
  expect(await prisma.submission.count({ where: { milestoneId } })).toBe(rows);
});

it.each([0, 1])('TEST-24 applies the inclusive final cutoff at cutoff + %i ms', async offset => {
  await setGrace();
  const student = fx.as(await fx.login('student.a1@example.test'));
  fx.clock.advance(cutoff.getTime() - dueAt.getTime() + offset);
  const response = await student.post(`${milestoneUrl}/submission`).send(validSubmission);
  expect([response.status, response.body.error?.code]).toEqual(
    offset === 0 ? [201, undefined] : [409, 'DEADLINE_PASSED'],
  );
  expect(await prisma.submission.count({ where: { milestoneId } })).toBe(offset === 0 ? 1 : 0);
});

it('TEST-46 accepts a revision at the cutoff and refuses a later revision', async () => {
  await setGrace();
  const student = fx.as(await fx.login('student.a1@example.test'));
  await student.post(`${milestoneUrl}/submission`).send(validSubmission).expect(201);
  fx.clock.advance(cutoff.getTime() - dueAt.getTime());
  await student.post(`${milestoneUrl}/revisions`).send(validSubmission).expect(201);
  fx.clock.advance(1);
  const result = await student.post(`${milestoneUrl}/revisions`).send(validSubmission).expect(409);
  expect(result.body.error.code).toBe('DEADLINE_PASSED');
  expect(await prisma.submission.count({ where: { milestoneId } })).toBe(2);
});

it('TEST-37 computes status and enforces ownership and manual closure during grace', async () => {
  await setGrace();
  const student = fx.as(await fx.login('student.a1@example.test'));
  const outsider = fx.as(await fx.login('student.b1@example.test'));
  const supervisor = fx.as(await fx.login('supervisor1@example.test'));
  fx.clock.advance(cutoff.getTime() - dueAt.getTime());
  const detail = await student.get(milestoneUrl).expect(200);
  expect(detail.body).toMatchObject({
    status: 'NOT_SUBMITTED', dueAt: dueAt.toISOString(), submissionClosesAt: cutoff.toISOString(),
  });
  await outsider.get(milestoneUrl).expect(404);
  await outsider.post(`${milestoneUrl}/submission`).send(validSubmission).expect(404);
  fx.clock.advance(1);
  expect((await student.get(milestoneUrl).expect(200)).body.status).toBe('OVERDUE');
  fx.clock.advance(-1);
  await supervisor.post(`${milestoneUrl}/close`).send({}).expect(200);
  const result = await student.post(`${milestoneUrl}/submission`).send(validSubmission).expect(409);
  expect(result.body.error.code).toBe('MILESTONE_CLOSED');
  expect(await prisma.submission.count({ where: { milestoneId } })).toBe(0);
});

it('TEST-36 chooses the next outstanding milestone by cutoff, then ID', async () => {
  await setGrace();
  const fixture = { title: 'Cutoff order fixture', teamId: id(101), createdById: id(1) };
  await prisma.milestone.createMany({ data: [
    { ...fixture, id: id(220), dueAt, gracePeriodMinutes: 15 },
    { ...fixture, id: id(219), dueAt: new Date(dueAt.getTime() + 15 * 60_000) },
  ] });
  const supervisor = fx.as(await fx.login('supervisor1@example.test'));
  const result = await supervisor.get('/api/teams').expect(200);
  expect(result.body.teams).toEqual(expect.arrayContaining([
    expect.objectContaining({ id: id(101), nextDue: expect.objectContaining({ id: id(219) }) }),
  ]));
});

it('TEST-17/18 validates and persists the creation setting, defaulting to zero', async () => {
  const supervisor = fx.as(await fx.login('supervisor1@example.test'));
  const endpoint = `/api/teams/${id(101)}/milestones`;
  const input = { title: 'Grace period fixture', dueAt: new Date(dueAt.getTime() + 60_000).toISOString() };
  const defaulted = await supervisor.post(endpoint).send(input).expect(201);
  expect(defaulted.body).toMatchObject({ gracePeriodMinutes: 0, submissionClosesAt: input.dueAt });
  for (const gracePeriodMinutes of [0, 15, 30, 60]) {
    const result = await supervisor.post(endpoint).send({ ...input, gracePeriodMinutes }).expect(201);
    const expected = new Date(Date.parse(input.dueAt) + gracePeriodMinutes * 60_000).toISOString();
    expect(result.body).toMatchObject({ gracePeriodMinutes, submissionClosesAt: expected });
    expect(await prisma.milestone.findUniqueOrThrow({ where: { id: result.body.id } })).toMatchObject({ gracePeriodMinutes });
  }
  const count = await prisma.milestone.count();
  for (const gracePeriodMinutes of [-1, 1.5, 45, '30', null]) {
    await supervisor.post(endpoint).send({ ...input, gracePeriodMinutes }).expect(400);
  }
  expect(await prisma.milestone.count()).toBe(count);
});

it('TEST-98 guards against PATCH edits to grace and verifies scheduled due-date recalculation', async () => {
  const before = await setGrace();
  const supervisor = fx.as(await fx.login('supervisor1@example.test'));
  for (const body of [{ gracePeriodMinutes: 60 }, { gracePeriodMinutes: 60, title: 'No write' }]) {
    const result = await supervisor.patch(milestoneUrl).send(body).expect(400);
    expect(result.body.error.code).toBe('VALIDATION_ERROR');
  }
  expect(await prisma.milestone.findUniqueOrThrow({ where: { id: milestoneId } })).toEqual(before);
  const newDue = new Date(dueAt.getTime() + 60_000);
  const edit = await supervisor.patch(milestoneUrl).send({ dueAt: newDue.toISOString() }).expect(200);
  expect(edit.body).toMatchObject({ gracePeriodMinutes: 30, submissionClosesAt: new Date(cutoff.getTime() + 60_000).toISOString() });
});

it('TEST-100 defaults synthetic seed rows to zero and rejects an invalid database value', async () => {
  expect(await prisma.milestone.count({ where: { gracePeriodMinutes: { not: 0 } } })).toBe(0);
  await expect(prisma.milestone.update({
    where: { id: milestoneId }, data: { gracePeriodMinutes: 45 },
  })).rejects.toThrow(/Milestone_gracePeriodMinutes_check/);
  expect(await prisma.submission.count()).toBeGreaterThan(0);
});

it('TEST-99 search uses the same cutoff and keeps out-of-scope milestones out', async () => {
  await setGrace();
  await prisma.milestone.create({
    data: {
      id: id(240), teamId: id(102), createdById: id(1), title: 'Prototype demo foreign',
      dueAt, gracePeriodMinutes: 30,
    },
  });
  const student = fx.as(await fx.login('student.a1@example.test'));
  const query = (status: string) => student.get('/api/search').query({ q: 'Prototype demo', status });
  fx.clock.advance(cutoff.getTime() - dueAt.getTime());
  const atCutoff = await query('NOT_SUBMITTED').expect(200);
  expect(atCutoff.body).toMatchObject({ total: 1, items: [{ id: milestoneId, status: 'NOT_SUBMITTED' }] });
  expect((await query('OVERDUE').expect(200)).body.total).toBe(0);
  fx.clock.advance(1);
  expect((await query('NOT_SUBMITTED').expect(200)).body.total).toBe(0);
  const expired = await query('OVERDUE').expect(200);
  expect(expired.body).toMatchObject({ total: 1, items: [{ id: milestoneId, status: 'OVERDUE' }] });
});
