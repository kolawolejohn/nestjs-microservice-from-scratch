import {
  BadRequestException,
  ForbiddenException,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

export function mapRpcErrorToHttp(error: any): never {
  const payload = error?.error ?? error;
  const code = (payload?.code as string) ?? undefined;
  const message = payload?.message ?? 'Request failed';

  if (code === 'BAD_REQUEST' || code === 'VALIDATION_ERROR') {
    throw new BadRequestException(
      payload.details ? { message: payload.details } : message,
    );
  }

  if (code === 'NOT_FOUND') {
    throw new NotFoundException(message);
  }

  if (code === 'UNAUTHORIZED_ERROR') {
    throw new UnauthorizedException(message);
  }

  if (code === 'FORBIDDEN_ERROR') {
    throw new ForbiddenException(message);
  }

  throw new InternalServerErrorException(message);
}
