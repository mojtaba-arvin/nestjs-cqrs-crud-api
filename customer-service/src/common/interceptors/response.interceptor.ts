import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    if (context.getHandler().toString().includes('@NoResponseWrap')) {
      return next.handle();
    }

    return next.handle().pipe(
      map((data) => {
        if (data?.success !== undefined || data?.pagination !== undefined) {
          return data;
        }

        return {
          success: true,
          message: this.getMessage(context),
          statusCode: context.switchToHttp().getResponse().statusCode,
          data: data || null,
        };
      }),
    );
  }

  private getMessage(context: ExecutionContext): string {
    const request = context.switchToHttp().getRequest();
    const method = request.method;
    const messages = {
      POST: 'Created successfully',
      GET: 'Retrieved successfully',
      PUT: 'Updated successfully',
      DELETE: 'Deleted successfully',
      PATCH: 'Updated successfully',
    };
    return messages[method] || 'Operation successful';
  }
}
