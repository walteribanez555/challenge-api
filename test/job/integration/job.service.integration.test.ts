jest.mock('axios');
import { JobService } from '../../../src/modules/job/job.service';
import { MockProcessingService } from '../../../src/services/mockProcessingService';
import { prisma } from '../../../src/config/database.config';

describe('JobService Integration', () => {
  jest.mock('axios');
  let jobService: JobService;
  let subscriptionId: string;
  let userId: string;
  let planId: string;

  beforeAll(async () => {
    await prisma.$connect();
    jobService = new JobService(new MockProcessingService());
    // Create a test user and plan
    userId = require('crypto').randomUUID();
    planId = require('crypto').randomUUID();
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
    // Create a test subscription and wallet
    subscriptionId = require('crypto').randomUUID();
    await prisma.subscription.create({
      data: {
        id: subscriptionId,
        userId,
        planId,
        hash: require('crypto').randomUUID(),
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
    // Clean up test data
    await prisma.jobLog.deleteMany({});
    await prisma.job.deleteMany({ where: { subscriptionId } });
    await prisma.wallet.deleteMany({ where: { subscriptionId } });
    await prisma.subscription.deleteMany({ where: { id: subscriptionId } });
    await prisma.plan.deleteMany({ where: { id: planId } });
    await prisma.user.deleteMany({ where: { id: userId } });
    await prisma.$disconnect();
  });

  it('should create a job and queue it', async () => {
    const jobData = {
      webhookUrl: 'https://example.com/webhook',
      options: { tag: 'test' },
      subscriptionId,
    };
    const job = await jobService.create(jobData);
    expect(job.status).toBe('queued');
    expect(job.jobId).toBeDefined();
  });

  it('should find jobs for subscription', async () => {
    const result = await jobService.findMany(subscriptionId);
    expect(Array.isArray(result.data)).toBe(true);
    expect(result.total).toBeGreaterThanOrEqual(1);
  });
});
