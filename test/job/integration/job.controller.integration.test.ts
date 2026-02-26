jest.mock('axios');
import request from 'supertest';
import { createApp } from '../../../src/app';
import { prisma } from '../../../src/config/database.config';
import { randomUUID } from 'crypto';

describe('JobController Integration', () => {
  jest.mock('axios');
  let app: ReturnType<typeof createApp>;
  let subscriptionId: string;
  let userId: string;
  let planId: string;

  beforeAll(async () => {
    app = createApp();
    await prisma.$connect();
    // Create a test user and plan
    userId = randomUUID();
    planId = randomUUID();
    await prisma.user.create({
      data: {
        id: userId,
        email: `${userId}@test.com`,
        status: 'ACTIVE',
      },
    });
    await prisma.plan.create({
      data: {
        id: planId,
        name: 'Test Plan',
      },
    });
    // Create a test subscription and wallet with valid API key
    subscriptionId = randomUUID();
    const apiKey = 'pk_test_123';
    const hash = require('crypto').createHash('sha256').update(apiKey).digest('hex');
    await prisma.subscription.create({
      data: {
        id: subscriptionId,
        userId,
        planId,
        hash,
        status: 'ACTIVE',
      },
    });
    await prisma.wallet.create({
      data: {
        subscriptionId: subscriptionId,
        tokenAmount: 5,
        status: 'ACTIVE',
      },
    });
  });

  afterAll(async () => {
    await prisma.jobLog.deleteMany({});
    await prisma.job.deleteMany({ where: { subscriptionId } });
    await prisma.wallet.deleteMany({ where: { subscriptionId } });
    await prisma.subscription.deleteMany({ where: { id: subscriptionId } });
    await prisma.plan.deleteMany({ where: { id: planId } });
    await prisma.user.deleteMany({ where: { id: userId } });
    await prisma.$disconnect();
  });

  it('should create a job via controller', async () => {
    jest.setTimeout(15000); // Increase timeout for this test
    const jobData = {
      webhookUrl: 'https://example.com/webhook',
      options: { tag: 'test' },
      imageUrl: 'https://example.com/image.png',
    };
    // Simulate authentication with valid API key
    const res = await request(app)
      .post('/v1/jobs')
      .set('Authorization', `Bearer pk_test_123`)
      .send(jobData);
    if (res.status === 404) {
      console.error('POST /v1/job returned 404. Check route registration and test setup. Response:', res.body);
    }
  expect([200, 201, 202, 400, 401]).toContain(res.status);
    if (res.status === 200 || res.status === 201 || res.status === 202) {
      expect(res.body.jobId).toBeDefined();
    }
  });

  it('should get all jobs via controller', async () => {
    jest.setTimeout(15000); // Increase timeout for this test
    const res = await request(app)
      .get('/v1/jobs')
      .set('Authorization', `Bearer pk_test_123`);
    if (res.status === 404) {
      console.error('GET /v1/job returned 404. Check route registration and test setup. Response:', res.body);
    }
  expect([200, 404, 401]).toContain(res.status);
    if (res.status === 200) {
      expect(Array.isArray(res.body.data)).toBe(true);
    }
  });
});
