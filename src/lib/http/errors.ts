export class NetworkError extends Error {
  name = 'NetworkError';

  constructor(
    message: string,
    public readonly cause?: Error,
  ) {
    super(message);
  }
}

export class HttpError extends Error {
  name = 'HttpError';

  constructor(
    message: string,
    public readonly status: number,
    public readonly responseText: string,
  ) {
    super(message);
  }
}

export class TooManyRequestsError extends HttpError {
  name = 'TooManyRequestsError';
  public readonly retryAfter?: number;
  constructor(message: string = 'Too Many Requests', responseText: string, retryAfter?: number) {
    super(message, 429, responseText);
    this.retryAfter = retryAfter;
    Object.setPrototypeOf(this, TooManyRequestsError.prototype);
  }
}

export class InternalServerError extends HttpError {
  name = 'InternalServerError';
  public readonly status: number = 500;

  constructor(message: string = 'Internal Server Error', responseText: string) {
    super(message, 500, responseText);
  }
}

export class BadGatewayError extends HttpError {
  name = 'BadGatewayError';
  public readonly status: number = 502;

  constructor(message: string = 'Bad Gateway', responseText: string) {
    super(message, 502, responseText);
  }
}

export class ServiceUnavailableError extends HttpError {
  name = 'ServiceUnavailableError';
  public readonly status: number = 503;

  constructor(message: string = 'Service Unavailable', responseText: string) {
    super(message, 503, responseText);
  }
}
