import { InternalCallbackController } from '../../src/modules/internal/callback.controller';
import { CallbackService } from '../../src/modules/internal/callback.service';

describe('Internal Module', () => {
  it('should expose InternalCallbackController', () => {
    expect(typeof InternalCallbackController).toBe('function');
    expect(typeof InternalCallbackController.postCallback).toBe('function');
  });

  it('should expose CallbackService', () => {
    const service = new CallbackService();
    expect(typeof service.updateJobStatus).toBe('function');
    expect(typeof service.sendWebhook).toBe('function');
  });
});
