export type RpcErrorCode =
  | 'BAD_REQUEST'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'FORBIDDEN_ERROR'
  | 'UNAUTHORIZED_ERROR'
  | 'INTERNAL_SERVER_ERROR';

export type RpcErrorPayload = {
  status: number;
  code: RpcErrorCode;
  message: string;
  details?: any;
};
