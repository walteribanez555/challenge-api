import { CallbackService } from '../../src/modules/internal/callback.service';

describe('CallbackService', () => {
  let callbackService: CallbackService;

  beforeAll(() => {
    callbackService = new CallbackService();
  });

  it('should have updateJobStatus method', () => {
    expect(typeof callbackService.updateJobStatus).toBe('function');
  });

  it('should have sendWebhook method', () => {
    expect(typeof callbackService.sendWebhook).toBe('function');
  });
});
