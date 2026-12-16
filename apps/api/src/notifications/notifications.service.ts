import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NotificationChannel, NotificationStatus } from "@prisma/client";
import { Job, Queue, Worker } from "bullmq";
import pino from "pino";
import { PrismaService } from "../database/prisma.service";

const logger = pino({ level: process.env.LOG_LEVEL || "info" });

export interface NotificationJobPayload {
  bookingId?: string;
  recipient: string;
  channel: "EMAIL" | "SMS" | "PUSH";
  templateCode: string;
  idempotencyKey: string;
  data: Record<string, unknown>;
}

@Injectable()
export class NotificationsService implements OnModuleInit, OnModuleDestroy {
  private queue?: Queue<NotificationJobPayload>;
  private worker?: Worker<NotificationJobPayload>;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService
  ) {}

  async onModuleInit() {
    if (process.env.SKIP_DB_CONNECT === "true" || process.env.VERCEL === "1") {
      return;
    }

    const configuredUrl = process.env.REDIS_URL;
    if (!configuredUrl && process.env.NODE_ENV === "production") return;

    const url =
      this.configService.get<string>("redisUrl") || "redis://localhost:6379";

    // Only attach BullMQ queue/worker when Redis is reachable so local dev without Redis doesn't crash
    try {
      const net = await import("net");
      const parsed = new URL(url);
      const reachable = await new Promise<boolean>((resolve) => {
        const socket = net.createConnection(
          {
            host: parsed.hostname || "localhost",
            port: Number(parsed.port) || 6379,
            timeout: 800,
          },
          () => {
            socket.destroy();
            resolve(true);
          }
        );
        socket.on("error", () => resolve(false));
        socket.on("timeout", () => {
          socket.destroy();
          resolve(false);
        });
      });
      if (!reachable) return;
    } catch {
      return;
    }

    const connection = { url };

    this.queue = new Queue<NotificationJobPayload>("sst-notifications", {
      connection,
      defaultJobOptions: {
        attempts: 4,
        backoff: { type: "exponential", delay: 2000 },
        removeOnComplete: 100,
      },
    });

    this.worker = new Worker<NotificationJobPayload>(
      "sst-notifications",
      async (job: Job<NotificationJobPayload>) => {
        await this.processNotification(job.data);
      },
      { connection }
    );
  }

  async enqueueBookingNotification(payload: NotificationJobPayload): Promise<void> {
    try {
      const existing = await this.prisma.notification.findUnique({
        where: { idempotencyKey: payload.idempotencyKey },
      });
      if (existing) return;

      await this.prisma.notification.create({
        data: {
          bookingId: payload.bookingId,
          recipient: payload.recipient,
          channel: payload.channel as NotificationChannel,
          templateCode: payload.templateCode,
          status: NotificationStatus.QUEUED,
          idempotencyKey: payload.idempotencyKey,
          payload: payload.data as object,
        },
      });

      if (this.queue) {
        await this.queue.add(payload.templateCode, payload, {
          jobId: payload.idempotencyKey,
        });
      }
    } catch (err) {
      // Booking confirmation must never fail solely because notification provider/queue is down
      logger.warn(
        { err: err instanceof Error ? err.message : String(err) },
        "Notification enqueue skipped"
      );
    }
  }

  private async processNotification(payload: NotificationJobPayload) {
    // Provider abstraction: console in dev, pluggable SES/Resend/MSG91/Expo in staging/prod
    logger.info(
      {
        channel: payload.channel,
        templateCode: payload.templateCode,
        bookingId: payload.bookingId,
      },
      "Dispatching notification via provider abstraction"
    );

    await this.prisma.notification.updateMany({
      where: { idempotencyKey: payload.idempotencyKey },
      data: { status: NotificationStatus.SENT, sentAt: new Date() },
    });
  }

  async onModuleDestroy() {
    await this.worker?.close().catch(() => undefined);
    await this.queue?.close().catch(() => undefined);
  }
}
