import { Module, Scope } from "@nestjs/common";
import { APP_FILTER, APP_GUARD } from "@nestjs/core";
import { ConfigModule } from "@nestjs/config";
import { CacheModule } from "@nestjs/cache-manager";
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { createKeyv } from "@keyv/redis";
import configuration from "./config";
import { HttpExceptionFilter } from "@neoway/shared";
import { PrismaModule } from "@modules/prisma/prisma.module";
import { HealthModule } from "@modules/health/health.module";
import { DocumentsModule } from "@modules/documents/documents.module";
import { AppController } from "./app.controller";
import { GlobalExceptionFilter } from "./filters/global-exception.filter";
import { PrismaExceptionFilter } from "./filters/prisma-exception.filter";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: "../../.env",
    }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 150 }]),
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: async () => ({
        stores: [
          createKeyv(
            `redis://${process.env.REDIS_HOST ?? "localhost"}:${process.env.REDIS_PORT ?? 6379}`,
          ),
        ],
      }),
    }),
    EventEmitterModule.forRoot(),
    PrismaModule,
    HealthModule,
    DocumentsModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_FILTER,
      scope: Scope.REQUEST,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_FILTER,
      scope: Scope.REQUEST,
      useClass: PrismaExceptionFilter,
    },
    {
      provide: APP_FILTER,
      scope: Scope.REQUEST,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
