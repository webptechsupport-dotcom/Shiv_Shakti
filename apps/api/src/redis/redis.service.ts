import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import Redis from "ioredis";

@Injectable()
export class RedisService implements OnModuleDestroy {
  public readonly client: Redis;
  public readonly subscriber: Redis;
  private isRedisAvailable = false;
  private readonly memoryLocks = new Map<string, { token: string; expiresAt: number }>();

  constructor(configService: ConfigService) {
    const configuredUrl = process.env.REDIS_URL;
    const url = configService.get<string>("redisUrl") || "redis://localhost:6379";
    const skip =
      process.env.SKIP_DB_CONNECT === "true" ||
      (!configuredUrl &&
        (process.env.VERCEL === "1" || process.env.NODE_ENV === "production"));

    this.client = new Redis(url, {
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      lazyConnect: true,
      retryStrategy: (times) => (times > 2 ? null : 500),
    });

    this.subscriber = new Redis(url, {
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      lazyConnect: true,
      retryStrategy: (times) => (times > 2 ? null : 500),
    });

    this.client.on("ready", () => {
      this.isRedisAvailable = true;
    });
    this.client.on("error", () => {
      this.isRedisAvailable = false;
    });
    this.subscriber.on("error", () => {
      // Suppress noisy unhandled Redis error events when Redis is offline in local dev
    });

    if (!skip) {
      this.client.connect().catch(() => {
        this.isRedisAvailable = false;
      });
    }
  }

  private cleanupExpiredMemoryLocks() {
    const now = Date.now();
    for (const [k, v] of this.memoryLocks.entries()) {
      if (v.expiresAt <= now) {
        this.memoryLocks.delete(k);
      }
    }
  }

  async ping(): Promise<boolean> {
    if (!this.isRedisAvailable) return false;
    try {
      await this.client.ping();
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Atomically acquire locks for multiple trip seats using Redis SET NX EX
   * (or in-process lock map + PostgreSQL row locks when Redis is unavailable in local dev).
   */
  async acquireSeatLocks(
    tripId: string,
    seatIds: string[],
    holdToken: string,
    ttlSeconds: number
  ): Promise<boolean> {
    if (this.isRedisAvailable) {
      const acquiredKeys: string[] = [];
      for (const seatId of seatIds) {
        const key = `lock:trip:${tripId}:seat:${seatId}`;
        const res = await this.client.set(key, holdToken, "EX", ttlSeconds, "NX");
        if (res !== "OK") {
          if (acquiredKeys.length > 0) {
            await this.client.del(...acquiredKeys);
          }
          return false;
        }
        acquiredKeys.push(key);
      }
      return true;
    }

    // Local dev fallback when Redis isn't running (PostgreSQL transaction still enforces consistency)
    this.cleanupExpiredMemoryLocks();
    const expiresAt = Date.now() + ttlSeconds * 1000;
    const keys = seatIds.map((s) => `lock:trip:${tripId}:seat:${s}`);
    for (const k of keys) {
      if (this.memoryLocks.has(k)) return false;
    }
    for (const k of keys) {
      this.memoryLocks.set(k, { token: holdToken, expiresAt });
    }
    return true;
  }

  async releaseSeatLocks(
    tripId: string,
    seatIds: string[],
    holdToken?: string
  ): Promise<void> {
    if (this.isRedisAvailable) {
      for (const seatId of seatIds) {
        const key = `lock:trip:${tripId}:seat:${seatId}`;
        if (!holdToken) {
          await this.client.del(key);
        } else {
          const script = `
            if redis.call("get", KEYS[1]) == ARGV[1] then
              return redis.call("del", KEYS[1])
            else
              return 0
            end
          `;
          await this.client.eval(script, 1, key, holdToken);
        }
      }
      return;
    }

    for (const seatId of seatIds) {
      const key = `lock:trip:${tripId}:seat:${seatId}`;
      const existing = this.memoryLocks.get(key);
      if (!holdToken || existing?.token === holdToken) {
        this.memoryLocks.delete(key);
      }
    }
  }

  async verifySeatLockOwnership(
    tripId: string,
    seatIds: string[],
    holdToken: string
  ): Promise<boolean> {
    if (this.isRedisAvailable) {
      for (const seatId of seatIds) {
        const key = `lock:trip:${tripId}:seat:${seatId}`;
        const val = await this.client.get(key);
        if (val !== holdToken) return false;
      }
      return true;
    }

    // In local dev without Redis, if process restarted or memory map cleared, rely on DB SeatHold token check
    this.cleanupExpiredMemoryLocks();
    for (const seatId of seatIds) {
      const key = `lock:trip:${tripId}:seat:${seatId}`;
      const entry = this.memoryLocks.get(key);
      if (entry && entry.token !== holdToken) return false;
    }
    return true;
  }

  async publishTripSeatsChanged(tripId: string, payload: unknown): Promise<void> {
    if (!this.isRedisAvailable) return;
    await this.client
      .publish(`trip:seats:${tripId}`, JSON.stringify(payload))
      .catch(() => undefined);
  }

  async onModuleDestroy() {
    await this.client.quit().catch(() => undefined);
    await this.subscriber.quit().catch(() => undefined);
  }
}
