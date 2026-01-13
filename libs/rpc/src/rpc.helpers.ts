import { RpcException } from '@nestjs/microservices';
import { RpcErrorPayload } from './rpc.types';

export function rpcBadRequest(message = 'Bad Request', details?: any): never {
  const payload: RpcErrorPayload = {
    status: 400,
    code: 'BAD_REQUEST',
    message,
    details,
  };
  throw new RpcException(payload);
}

export function rpcValidationRequestError(
  message = 'Validation Error',
  details?: any,
): never {
  const payload: RpcErrorPayload = {
    status: 422,
    code: 'VALIDATION_ERROR',
    message,
    details,
  };
  throw new RpcException(payload);
}

export function rpcNotFoundRequest(
  message = 'Not Found',
  details?: any,
): never {
  const payload: RpcErrorPayload = {
    status: 404,
    code: 'NOT_FOUND',
    message,
    details,
  };
  throw new RpcException(payload);
}

export function rpcUnauthorizedRequest(
  message = 'Unauthorized',
  details?: any,
): never {
  const payload: RpcErrorPayload = {
    status: 401,
    code: 'UNAUTHORIZED_ERROR',
    message,
    details,
  };
  throw new RpcException(payload);
}

export function rpcForbiddenRequest(
  message = 'Forbidden',
  details?: any,
): never {
  const payload: RpcErrorPayload = {
    status: 403,
    code: 'FORBIDDEN_ERROR',
    message,
    details,
  };
  throw new RpcException(payload);
}

export function rpcInternalServerError(
  message = 'Internal Server Error',
  details?: any,
): never {
  const payload: RpcErrorPayload = {
    status: 500,
    code: 'INTERNAL_SERVER_ERROR',
    message,
    details,
  };
  throw new RpcException(payload);
}
