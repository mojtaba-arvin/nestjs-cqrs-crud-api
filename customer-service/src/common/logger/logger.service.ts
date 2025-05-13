import { Injectable, Logger, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IAppLogger, LogLevel } from './logger.interface';

export type LocalLogLevel = 'error' | 'warn' | 'log' | 'debug' | 'verbose';

@Injectable()
export class AppLogger implements IAppLogger {
  private context?: string;
  private nestLogger: Logger;
  private activeLevels: Set<LocalLogLevel>;

  constructor(@Optional() private readonly configService?: ConfigService) {
    this.nestLogger = new Logger();
    this.activeLevels = new Set(
      this.configService?.get<LocalLogLevel[]>('LOG_LEVELS', [
        'error',
        'warn',
        'log',
      ]),
    ) ?? ['error', 'warn', 'log'];
  }

  setContext(context: string) {
    this.context = context;
    this.nestLogger = new Logger(context);
  }

  error(message: string, trace?: string, context?: string) {
    if (!this.isLevelEnabled(LogLevel.ERROR)) return;
    this.nestLogger.error(message, trace, context || this.context);
  }

  warn(message: string, context?: string) {
    if (!this.isLevelEnabled(LogLevel.WARN)) return;
    this.nestLogger.warn(message, context || this.context);
  }

  log(message: string, context?: string) {
    if (!this.isLevelEnabled(LogLevel.LOG)) return;
    this.nestLogger.log(message, context || this.context);
  }

  debug(message: string, context?: string) {
    if (!this.isLevelEnabled(LogLevel.DEBUG)) return;
    if (this.nestLogger.debug) {
      this.nestLogger.debug(message, context || this.context);
    } else {
      console.debug(`[DEBUG] ${context || this.context} ${message}`);
    }
  }

  verbose(message: string, context?: string) {
    if (!this.isLevelEnabled(LogLevel.VERBOSE)) return;
    if (this.nestLogger.verbose) {
      this.nestLogger.verbose(message, context || this.context);
    } else {
      console.log(`[VERBOSE] ${context || this.context} ${message}`);
    }
  }

  private isLevelEnabled(level: LocalLogLevel): boolean {
    return this.activeLevels.has(level);
  }
}
