/**
 * HTTP Client using native fetch (Node 18+)
 * Preferred over axios for this assessment to minimize dependencies
 * and demonstrate modern Node capabilities
 */

import { getEnv } from '../../config/env';
import { logger } from '../logging/logger';
import {
  BadGatewayError,
  HttpError,
  InternalServerError,
  NetworkError,
  ServiceUnavailableError,
  TooManyRequestsError,
} from './errors';

export interface RetryError {
  error: string;
  message: string;
  retry_after?: number;
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  headers?: Record<string, string>;
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined | null>;
  timeout?: number;
}

export class HttpClient {
  private baseUrl: string;
  private defaultHeaders: Record<string, string>;

  constructor(options: { baseUrl: string; defaultHeaders?: Record<string, string> }) {
    // const env = getEnv();
    console.log('BASE  URL: ', process.env.API_BASE_URL);
    this.baseUrl = options.baseUrl;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      ...options.defaultHeaders,
    };
  }

  async request<T = unknown>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    logger.debug(`HTTP ${options.method || 'GET'} ${endpoint}`);

    let response: Response;

    try {
      response = await fetch(this.__buildUrlWithParams(endpoint, options.params), {
        method: options.method || 'GET',
        headers: { ...this.defaultHeaders, ...options.headers },
        body: options.body ? JSON.stringify(options.body) : undefined,
      });
    } catch (error) {
      throw new NetworkError(`Failed to fetch ${endpoint}`, error instanceof Error ? error : undefined);
    }

    if (!response.ok) {
      let responseText = '';
      let responseJson = null;

      try {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          responseJson = await response.json();
          responseText = JSON.stringify(responseJson);
        } else {
          responseText = await response.text();
        }
      } catch {
        // If we can't read the response body, just use the status text
        responseText = response.statusText;
      }

      // Handles Specific HTTP errors, Particularly for retry logic
      // Custom errors Help with identifying transient errors
      // That way we can check specific instances like error instanceof TooManyRequestsError
      switch (response.status) {
        case 429:
          throw new TooManyRequestsError(
            `HTTP 429: Too Many Requests`,
            responseText,
            (responseJson as RetryError)?.retry_after,
          );
        case 500:
          throw new InternalServerError(`HTTP 500: Internal Server Error`, responseText);
        case 502:
          throw new BadGatewayError(`HTTP 502: Bad Gateway`, responseText);
        case 503:
          throw new ServiceUnavailableError(`HTTP 503: Service Unavailable`, responseText);
        default:
          // Default HttpError for other status codes not specifically handled
          throw new HttpError(`HTTP ${response.status}: ${response.statusText}`, response.status, responseText);
      }
    }

    try {
      return (await response.json()) as Promise<T>;
    } catch (error) {
      throw new NetworkError(
        `Failed to parse JSON response from ${endpoint}`,
        error instanceof Error ? error : undefined,
      );
    }
  }

  async get<T>(endpoint: string, requestOptions?: Omit<RequestOptions, 'method' | 'body'>): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET', ...requestOptions });
  }

  async post<T>(endpoint: string, requestOptions?: Omit<RequestOptions, 'method'>): Promise<T> {
    return this.request<T>(endpoint, { method: 'POST', ...requestOptions });
  }

  // Helper to transform params object into query string
  private __transformParams(params: RequestOptions['params']) {
    if (!params) return '';
    const queryParams = new URLSearchParams();

    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        queryParams.append(key, String(value));
      }
    }

    return queryParams.toString();
  }
  // Helper to build full URL with query parameters
  private __buildUrlWithParams(endpoint: string, params?: RequestOptions['params']) {
    const queryString = this.__transformParams(params);
    const url = new URL(`${this.baseUrl}${endpoint}`);
    url.search = queryString;
    return url.toString();
  }
}

// NOTE: Singleton instance for app-wide use
// Could be further abstracted in to a folder specifically for api infrastructure
export const httpClient = new HttpClient({
  baseUrl: getEnv().apiBaseUrl,
  defaultHeaders: { 'x-api-key': getEnv().apiKey },
});
