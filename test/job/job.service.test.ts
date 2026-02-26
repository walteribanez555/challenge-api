import { JobService } from '../../src/modules/job/job.service';
import { MockProcessingService } from '../../src/services/mockProcessingService';

describe('JobService', () => {
  let jobService: JobService;

  beforeAll(() => {
    jobService = new JobService(new MockProcessingService());
  });

  it('should have create method', () => {
    expect(typeof jobService.create).toBe('function');
  });

  it('should have findMany method', () => {
    expect(typeof jobService.findMany).toBe('function');
  });

  it('should have findById method', () => {
    expect(typeof jobService.findById).toBe('function');
  });
});
