import { CallbackService } from '../../../src/modules/internal/callback.service';
import { prisma } from '../../../src/config/database.config';
import { randomUUID } from 'crypto';

describe('CallbackService Integration', () => {
  let callbackService: CallbackService;
  let jobId: string;
  let subscriptionId: string;
  let userId: string;
  let planId: string;

  beforeAll(async () => {
    await prisma.$connect();
    callbackService = new CallbackService();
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

  it('should update job status to completed', async () => {
    const job = await callbackService.updateJobStatus(jobId, 'completed', 'https://example.com/result');
  expect(job).not.toBeNull();
  expect((job as any).status).toBe('COMPLETED');
  expect((job as any).resultUrl).toBe('https://example.com/result');
  });

  it('should update job status to failed', async () => {
    const job = await callbackService.updateJobStatus(jobId, 'failed');
  expect(job).not.toBeNull();
  expect((job as any).status).toBe('FAILED');
  });
});
