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

const project = { projectName: 'Team A project', projectDescription: 'A course project for tracking project milestones.' };
const save = (n: number, cookie: string, body: unknown = project) =>
  api.put(team(n) + '/project').set('Origin', origin).set('Cookie', cookie).send(body as object);

it('TEST-116 and TEST-117 share persistent project details across authorized team members and supervisor', async () => {
  const student = await login('student.a1@example.test');
  const otherMember = await login('student.a2@example.test');
  const supervisor = await login('supervisor1@example.test');
  const before = (await read(team(101), student).expect(200)).body;
  await save(101, student, { ...project, projectName: '  Team A project  ' }).expect(204);
  expect((await read(team(101), otherMember).expect(200)).body).toMatchObject(project);
  const updated = { ...project, projectName: 'Reviewed course project' };
  await save(101, supervisor, updated).expect(204);
  expect((await read(team(101), await login('student.a1@example.test')).expect(200)).body)
    .toMatchObject({ ...updated, name: before.name, milestones: before.milestones });
});

it('TEST-118 rejects missing, oversized and unexpected values without mutation', async () => {
  const student = await login('student.a1@example.test');
  const saved = (await read(team(101), student).expect(200)).body;
  await save(101, student, { ...project, projectName: '   ' }).expect(400);
  await save(101, student, { ...project, projectDescription: 'x'.repeat(1001) }).expect(400);
  await save(101, student, { ...project, supervisorId: id(2) }).expect(400);
  expect((await read(team(101), student).expect(200)).body).toEqual(saved);
});

it('TEST-119 rejects anonymous and out-of-scope callers without exposing project details', async () => {
  await save(101, '').expect(401);
  for (const email of ['student.c1@example.test', 'supervisor2@example.test']) {
    const cookie = await login(email);
    expect((await save(101, cookie).expect(404)).body).toEqual((await save(999, cookie).expect(404)).body);
    await read(team(101), cookie).expect(404);
  }
  const student = await login('student.a1@example.test');
  await api.put(team(101) + '/project').set('Cookie', student).set('Origin', 'https://other.example.test')
    .send(project).expect(403);
});

it('TEST-119 denies project access after a Supervisor removes a team member', async () => {
  const student = await login('student.a2@example.test');
  const supervisor = await login('supervisor1@example.test');
  const before = (await read(team(101), student).expect(200)).body;
  await api.delete(team(101) + '/members/' + id(12)).set('Origin', origin)
    .set('Cookie', supervisor).expect(204);

  const missing = (await read(team(999), student).expect(404)).body;
  expect((await read(team(101), student).expect(404)).body).toEqual(missing);
  expect((await save(101, student, { ...project, projectName: 'Rejected edit' }).expect(404)).body).toEqual(missing);
  expect((await read(team(101), supervisor).expect(200)).body).toMatchObject({
    projectName: before.projectName,
    projectDescription: before.projectDescription,
  });
});
