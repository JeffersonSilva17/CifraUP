import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('should return the standardized health payload', () => {
    const controller = new HealthController();

    expect(controller.getHealth()).toEqual({
      data: {
        status: 'ok',
      },
    });
  });
});
