import request from 'supertest';
import { createApp } from '../../../src/app';
import { prisma } from '../../../src/config/database.config';
import { randomUUID } from 'crypto';

describe('InternalCallbackController Integration', () => {
  jest.mock('axios');
  let app: ReturnType<typeof createApp>;
  let jobId: string;
  let subscriptionId: string;
  let userId: string;
  let planId: string;

  beforeAll(() => {
    jest.setTimeout(20000); // Set higher timeout for all tests in this suite
  });

  beforeAll(async () => {
    app = createApp();
    await prisma.$connect();
    // Create required entities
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
        name: 'Internal Plan',
      },
    });
    subscriptionId = randomUUID();
    await prisma.subscription.create({
      data: {
        id: subscriptionId,
        userId,
        planId,
        hash: randomUUID(),
        status: 'ACTIVE',
      },
    });
    await prisma.wallet.create({
      data: {
        subscriptionId,
        tokenAmount: 5,
        status: 'ACTIVE',
      },
    });
    jobId = randomUUID();
    await prisma.job.create({
      data: {
        id: jobId,
        webhook: 'https://example.com/webhook',
        status: 'QUEUED',
        subscriptionId,
        options: { tag: 'internal' },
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

  it('should handle callback and update job to completed', async () => {
    // Use a unique jobId for this test
    const completedJobId = randomUUID();
    await prisma.job.create({
      data: {
        id: completedJobId,
        webhook: 'https://example.com/webhook',
        status: 'QUEUED',
        subscriptionId,
        options: { tag: 'internal' },
      },
    });
    const res = await request(app)
      .post('/v1/internal/callback')
      .send({ jobId: completedJobId, status: 'completed', resultUrl: 'https://example.com/result' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const job = await prisma.job.findUnique({ where: { id: completedJobId } });
    expect(job).not.toBeNull();
    expect(job?.status).toBe('COMPLETED');
    expect(job?.resultUrl).toBe('https://example.com/result');
  });

  it('should handle callback and update job to failed', async () => {
    // Use a unique jobId for this test
    const failedJobId = randomUUID();
    await prisma.job.create({
      data: {
        id: failedJobId,
        webhook: 'https://example.com/webhook',
        status: 'QUEUED',
        subscriptionId,
        options: { tag: 'internal' },
      },
    });
    const res = await request(app)
      .post('/v1/internal/callback')
      .send({ jobId: failedJobId, status: 'failed' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const job = await prisma.job.findUnique({ where: { id: failedJobId } });
    expect(job).not.toBeNull();
    expect(job?.status).toBe('FAILED');
  });
});
