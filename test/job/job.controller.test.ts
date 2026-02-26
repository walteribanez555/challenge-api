import { JobController } from '../../src/modules/job/job.controller';
import { JobService } from '../../src/modules/job/job.service';
import { MockProcessingService } from '../../src/services/mockProcessingService';

describe('JobController', () => {
  let controller: JobController;
  let jobService: JobService;

  beforeAll(() => {
    jobService = new JobService(new MockProcessingService());
    controller = new JobController();
  });

  it('should format queued job response', () => {
    const job = {
      id: 'job1',
      status: 'QUEUED',
      createdAt: new Date(),
    };
    const result = (controller as any).formatJobResponse(job);
    expect(result.status).toBe('queued');
    expect(result.jobId).toBe('job1');
  });

  it('should format completed job response', () => {
    const job = {
      id: 'job2',
      status: 'COMPLETED',
      resultUrl: 'url',
      updatedAt: new Date(),
    };
    const result = (controller as any).formatJobResponse(job);
    expect(result.status).toBe('completed');
    expect(result.resultUrl).toBe('url');
  });

  it('should format failed job response', () => {
    const job = {
      id: 'job3',
      status: 'FAILED',
      updatedAt: new Date(),
    };
    const result = (controller as any).formatJobResponse(job);
    expect(result.status).toBe('failed');
    expect(result.error.code).toBe('PROCESSING_FAILED');
  });
});
