export enum LogLevel {
  ERROR = 'error',
  WARN = 'warn',
  LOG = 'log',
  DEBUG = 'debug',
  VERBOSE = 'verbose',
}

export interface IAppLogger {
  setContext(context: string): void;
  error(message: string, trace?: string, context?: string): void;
  warn(message: string, context?: string): void;
  log(message: string, context?: string): void;
  debug(message: string, context?: string): void;
  verbose(message: string, context?: string): void;
}
