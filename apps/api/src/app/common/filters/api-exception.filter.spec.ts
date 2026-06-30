import {
  BadRequestException,
  NotFoundException,
  NotImplementedException,
} from '@nestjs/common';
import { ApiExceptionFilter } from './api-exception.filter';

describe('ApiExceptionFilter', () => {
  const filter = new ApiExceptionFilter();

  function createHost() {
    const send = jest.fn();
    const status = jest.fn(() => ({ send }));

    return {
      host: {
        switchToHttp: () => ({
          getResponse: () => ({ status }),
        }),
      } as never,
      send,
      status,
    };
  }

  it('should format HttpException responses using the API error envelope', () => {
    const { host, send, status } = createHost();

    filter.catch(new NotFoundException('Job not found'), host);

    expect(status).toHaveBeenCalledWith(404);
    expect(send).toHaveBeenCalledWith({
      error: {
        code: 'not_found',
        message: 'Job not found',
      },
    });
  });

  it('should map not implemented errors to the standardized code', () => {
    const { host, send } = createHost();

    filter.catch(
      new NotImplementedException('Generation job submission is not available yet'),
      host
    );

    expect(send).toHaveBeenCalledWith({
      error: {
        code: 'not_implemented',
        message: 'Generation job submission is not available yet',
      },
    });
  });

  it('should flatten validation messages into a single API error message', () => {
    const { host, send } = createHost();

    filter.catch(
      new BadRequestException({
        message: ['sourceUrl must be a valid URL'],
      }),
      host
    );

    expect(send).toHaveBeenCalledWith({
      error: {
        code: 'validation_error',
        message: 'sourceUrl must be a valid URL',
        details: ['sourceUrl must be a valid URL'],
      },
    });
  });

  it('should preserve explicit details from custom HttpException payloads', () => {
    const { host, send } = createHost();

    filter.catch(
      new BadRequestException({
        message: 'Invalid payload',
        details: { sourceUrl: 'must be a valid YouTube URL' },
      }),
      host
    );

    expect(send).toHaveBeenCalledWith({
      error: {
        code: 'validation_error',
        message: 'Invalid payload',
        details: { sourceUrl: 'must be a valid YouTube URL' },
      },
    });
  });
});