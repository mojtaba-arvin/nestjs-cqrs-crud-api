import { DynamicModule, Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppLogger } from './logger.service';

@Global()
@Module({})
export class LoggerModule {
  static forRoot(): DynamicModule {
    return {
      module: LoggerModule,
      imports: [ConfigModule],
      providers: [
        {
          provide: AppLogger,
          useFactory: (configService: ConfigService) =>
            new AppLogger(configService),
          inject: [ConfigService],
        },
        {
          provide: 'ILogger',
          useClass: AppLogger,
        },
      ],
      exports: [AppLogger, 'ILogger'],
    };
  }
}
