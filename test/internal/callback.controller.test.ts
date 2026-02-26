import { InternalCallbackController } from '../../src/modules/internal/callback.controller';

describe('InternalCallbackController', () => {
  it('should have postCallback method', () => {
    expect(typeof InternalCallbackController.postCallback).toBe('function');
  });
});
