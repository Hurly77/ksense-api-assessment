type LogLevel = 'debug' | 'info' | 'warn' | 'error';

class Logger {
  level: LogLevel = 'info';

  setLevel(level: LogLevel) {
    this.level = level;
  }

  debug(message: string, ...args: unknown[]) {
    console.log(`\x1b[34m[DEBUG]\x1b[0m ${message}`, ...args);
  }

  info(message: string, ...args: unknown[]) {
    console.log(`\x1b[32m[INFO]\x1b[0m ${message}`, ...args);
  }

  warn(message: string, ...args: unknown[]) {
    console.warn(`\x1b[33m[WARN]\x1b[0m ${message}`, ...args);
  }

  error(message: string, ...args: unknown[]) {
    console.error(`\x1b[31m[ERROR]\x1b[0m ${message}`, ...args);
  }
}

export const logger = new Logger();
