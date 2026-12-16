import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import { Observable, map } from "rxjs";
import type { CorrelatedRequest } from "./correlation.middleware";

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, unknown> {
  intercept(context: ExecutionContext, next: CallHandler<T>): Observable<unknown> {
    const req = context.switchToHttp().getRequest<CorrelatedRequest>();
    return next.handle().pipe(
      map((payload) => {
        if (
          payload &&
          typeof payload === "object" &&
          "success" in (payload as Record<string, unknown>)
        ) {
          return {
            ...(payload as Record<string, unknown>),
            correlationId: req.correlationId,
          };
        }
        return {
          success: true,
          data: payload,
          correlationId: req.correlationId,
        };
      })
    );
  }
}
