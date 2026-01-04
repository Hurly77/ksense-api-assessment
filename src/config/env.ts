import { logger } from '@/lib/logging/logger';
import dotenv from 'dotenv';

export interface EnvConfig {
  apiBaseUrl: string;
  apiKey: string;
  maxRetries: number;
  retryDelayMs: number;
  pageSize: number;
  logLevel: string;
}

let config: EnvConfig | null = null;

export function loadEnv(): EnvConfig {
  dotenv.config();
  logger.debug('Environment variables loaded');

  config = {
    apiBaseUrl: process.env.API_BASE_URL || 'https://api.example.com',
    apiKey: process.env.API_KEY || '',
    maxRetries: parseInt(process.env.MAX_RETRIES || '3', 10),
    retryDelayMs: parseInt(process.env.RETRY_DELAY_MS || '1000', 10),
    pageSize: parseInt(process.env.PAGE_SIZE || '100', 10),
    logLevel: process.env.LOG_LEVEL || 'info',
  };

  return config;
}

export function getEnv(): EnvConfig {
  if (!config) return loadEnv();

  return config;
}
