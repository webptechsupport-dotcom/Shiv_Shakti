import {
  MiddlewareConsumer,
  Module,
  NestModule,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from "@nestjs/core";
import { AdminModule } from "./admin/admin.module";
import { AuthModule } from "./auth/auth.module";
import { BookingsModule } from "./bookings/bookings.module";
import { CorrelationMiddleware } from "./common/correlation.middleware";
import { GlobalHttpExceptionFilter } from "./common/http-exception.filter";
import { ResponseInterceptor } from "./common/response.interceptor";
import { envConfig } from "./config/env.config";
import { CustomersModule } from "./customers/customers.module";
import { PrismaModule } from "./database/prisma.module";
import { HealthController } from "./health/health.controller";
import { NotificationsModule } from "./notifications/notifications.module";
import { PaymentsModule } from "./payments/payments.module";
import { RedisModule } from "./redis/redis.module";
import { SearchModule } from "./search/search.module";
import { SeatHoldsService } from "./seats/seat-holds.service";
import { SeatsModule } from "./seats/seats.module";
import { SupportModule } from "./support/support.module";
import { TicketsModule } from "./tickets/tickets.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env", "../../.env"],
      load: [envConfig],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 120,
      },
    ]),
    PrismaModule,
    RedisModule,
    AuthModule,
    CustomersModule,
    SearchModule,
    SeatsModule,
    BookingsModule,
    PaymentsModule,
    TicketsModule,
    NotificationsModule,
    SupportModule,
    AdminModule,
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
    { provide: APP_FILTER, useClass: GlobalHttpExceptionFilter },
  ],
})
export class AppModule implements NestModule, OnModuleInit, OnModuleDestroy {
  private holdSweepTimer?: NodeJS.Timeout;

  constructor(private readonly seatHoldsService: SeatHoldsService) {}

  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CorrelationMiddleware).forRoutes("*");
  }

  onModuleInit() {
    if (process.env.SKIP_DB_CONNECT === "true" || process.env.VERCEL === "1") {
      return;
    }
    // Periodically release expired seat holds (runs alongside Redis TTLs)
    this.holdSweepTimer = setInterval(() => {
      this.seatHoldsService.releaseExpiredHoldsBatch().catch(() => undefined);
    }, 30000);
  }

  onModuleDestroy() {
    if (this.holdSweepTimer) clearInterval(this.holdSweepTimer);
  }
}
