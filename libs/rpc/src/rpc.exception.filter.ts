import { ArgumentsHost, Catch } from '@nestjs/common';
import { BaseRpcExceptionFilter, RpcException } from '@nestjs/microservices';
import { Observable } from 'rxjs';
import { RpcErrorPayload } from './rpc.types';

// this filter runs inside the microservices process
// our payload structure will be uniform
@Catch()
export class RpcAllExceptionFilters extends BaseRpcExceptionFilter {
  catch(exception: any, host: ArgumentsHost): Observable<any> {
    if (exception instanceof RpcException) {
      return super.catch(exception, host);
    }

    const status = exception?.getStatus?.() || 500;
    const response = exception?.getResponse?.();

    if (status === 400) {
      const validationErrors =
        typeof response === 'object' &&
        response !== null &&
        'message' in response
          ? (response as any).message
          : response;

      const payload: RpcErrorPayload = {
        status: 400,
        code: 'BAD_REQUEST',
        message: 'Bad Request',
        details: validationErrors,
      };

      return super.catch(new RpcException(payload), host);
    }

    const payload: RpcErrorPayload = {
      status: 500,
      code: 'INTERNAL_SERVER_ERROR',
      message: exception?.message || 'Internal server error',
      details: response,
    };

    return super.catch(new RpcException(payload), host);
  }
}
