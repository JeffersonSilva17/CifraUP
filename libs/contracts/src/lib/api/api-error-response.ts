export type ApiErrorDetails = Record<string, unknown> | unknown[] | string | null;

export type ApiErrorBody = {
  code: string;
  message: string;
  details?: ApiErrorDetails;
};

export type ApiErrorResponse = {
  error: ApiErrorBody;
};