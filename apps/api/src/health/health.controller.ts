import { Controller, Get } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { PrismaService } from "../database/prisma.service";
import { RedisService } from "../redis/redis.service";

@ApiTags("Health")
@Controller("health")
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService
  ) {}

  @Get()
  async check() {
    let db = "ok";
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      db = "unavailable";
    }
    const redisOk = await this.redis.ping();
    const redis = redisOk ? "ok" : "unavailable (in-memory lock fallback)";
    return {
      status: db === "ok" ? "healthy" : "degraded",
      db,
      redis,
      timestamp: new Date().toISOString(),
    };
  }
}
