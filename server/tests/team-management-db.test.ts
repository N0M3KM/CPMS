import request from 'supertest';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { prismaAuthStore } from '../src/auth/store.js';
import { createApp } from '../src/platform/app.js';
import { fixedClock } from '../src/platform/clock.js';
import { mountFeatureRoutes } from '../src/routes.js';
import { prismaTeamAccess } from '../src/security/team-access.js';
import { seedDatabase } from '../src/seed/seed.js';
import { createTestPrisma, resetDb } from './helpers/db.js';

const prisma = createTestPrisma();
const clock = fixedClock(new Date('2026-12-09T12:00:00Z'));
const password = 'synthetic-team-test-password';
const origin = 'http://localhost:5173';
const id = (n: number) => '00000000-0000-4000-8000-' + String(n).padStart(12, '0');
const team = (n: number) => '/api/teams/' + id(n);
const api = request(createApp({
  checkDb: async () => {},
  auth: { store: prismaAuthStore(prisma), clock, ttlHours: 1, secure: false, allowedOrigin: origin },
  requestLimitPerMinute: 5000,
  teamAccess: prismaTeamAccess(prisma),
  mountRoutes: (app, security) => mountFeatureRoutes(app, security, prisma, clock),
}));
beforeAll(async () => {
  await resetDb(prisma);
  await seedDatabase(prisma, {
    studentPassword: password, supervisorPassword: password, clock, logger: { log() {} },
  });
});
afterAll(() => prisma.$disconnect());

async function login(email: string) {
  const response = await api.post('/api/auth/login').set('Origin', origin).send({ email, password }).expect(200);
  const sessionCookie = response.headers['set-cookie']?.[0]?.split(';')[0];
  if (!sessionCookie) throw new Error('Expected a session cookie after sign-in');
  return sessionCookie;
}
const read = (path: string, cookie: string) => api.get(path).set('Cookie', cookie);

const rename = (n: number, cookie: string, name: string) =>
  api.patch(team(n)).set('Origin', origin).set('Cookie', cookie).send({ name });
const add = (n: number, cookie: string, studentId: string) =>
  api.post(team(n) + '/members').set('Origin', origin).set('Cookie', cookie).send({ studentId });
const remove = (n: number, cookie: string, studentId: string) =>
  api.delete(team(n) + '/members/' + studentId).set('Origin', origin).set('Cookie', cookie);

it('TEST-111 renames a supervised team and rejects invalid or duplicate names', async () => {
  const supervisor = await login('supervisor1@example.test');
  await rename(101, supervisor, '  Team A Updated  ').expect(204);
  expect((await read(team(101), supervisor).expect(200)).body.name).toBe('Team A Updated');
  await rename(101, supervisor, ' ').expect(400);
  await rename(101, supervisor, 'Team B').expect(409);
  expect((await read(team(101), supervisor).expect(200)).body.name).toBe('Team A Updated');
});

it('TEST-112 and TEST-113 remove access, preserve work and admit an unassigned student only once', async () => {
  const supervisor = await login('supervisor1@example.test');
  const otherSupervisor = await login('supervisor2@example.test');
  const student = await login('student.a1@example.test');
  const gradeData = { submissionId: id(301), supervisorId: id(1), score: 85, createdAt: clock.now() };
  await prisma.grade.upsert({ where: { submissionId: id(301) }, create: gradeData, update: {} });
  await add(101, supervisor, id(11)).expect(409);
  await add(101, supervisor, id(2)).expect(404);

  await remove(101, supervisor, id(11)).expect(204);
  await seedDatabase(prisma, {
    studentPassword: password, supervisorPassword: password, clock, logger: { log() {} },
  });
  await read(team(101), student).expect(404);
  await read('/api/milestones/' + id(201), student).expect(404);
  expect((await read('/api/teams', student).expect(200)).body.teams).toEqual([]);
  expect((await read(team(101) + '/member-candidates?q=Student%20A1', supervisor).expect(200)).body.students)
    .toEqual([{ id: id(11), name: 'Student A1' }]);
  const work = await read('/api/milestones/' + id(201), supervisor).expect(200);
  expect(work.body.revisions[0]).toMatchObject({ feedback: { id: id(401) }, grade: { score: 85 } });

  const outcomes = await Promise.all([add(101, supervisor, id(11)), add(103, otherSupervisor, id(11))]);
  expect(outcomes.map(({ status }) => status).sort()).toEqual([201, 409]);
  const winningTeam = outcomes[0].status === 201 ? 101 : 103;
  await read(team(winningTeam), student).expect(200);
  expect(await prisma.teamMember.count({ where: { studentId: id(11) } })).toBe(1);
  const winningSupervisor = winningTeam === 101 ? supervisor : otherSupervisor;
  expect((await read(team(winningTeam) + '/member-candidates?q=Student%20A1', winningSupervisor).expect(200))
    .body.students).toEqual([]);
  if (winningTeam === 103) {
    await remove(103, otherSupervisor, id(11)).expect(204);
    await add(101, supervisor, id(11)).expect(201);
  }
});

it('TEST-114 applies role and team scope to every team management route', async () => {
  const supervisor = await login('supervisor1@example.test');
  const student = await login('student.a1@example.test');
  const validRequests = (n: number, cookie: string) => [
    () => rename(n, cookie, 'New name'), () => add(n, cookie, id(11)), () => remove(n, cookie, id(11)),
    () => read(team(n) + '/member-candidates?q=Student', cookie),
  ];
  for (const req of validRequests(101, '')) await req().expect(401);
  for (const req of validRequests(101, student)) await req().expect(403);
  const absent = (await read(team(999), supervisor).expect(404)).body;
  for (const req of validRequests(103, supervisor)) expect((await req().expect(404)).body).toEqual(absent);
});
