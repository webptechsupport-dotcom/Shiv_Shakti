import { NestFactory } from "@nestjs/core";
import pino from "pino";
import { AppModule } from "./app.module";
import { configureApp } from "./app.setup";

const logger = pino({ level: process.env.LOG_LEVEL || "info" });

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    rawBody: true, // Required for payment webhook signature verification
  });

  configureApp(app);

  const port = parseInt(process.env.API_PORT || "4000", 10);
  await app.listen(port);
  logger.info(`Shiv Shakti Travels API listening on http://localhost:${port}/api/v1`);
}

bootstrap();
