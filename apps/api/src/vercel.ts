import { NestFactory } from "@nestjs/core";
import type { Request, Response } from "express";
import { AppModule } from "./app.module";
import { configureApp } from "./app.setup";

type RequestHandler = (req: Request, res: Response) => unknown;

let cachedHandler: RequestHandler | null = null;
let initPromise: Promise<RequestHandler> | null = null;

async function getHandler(): Promise<RequestHandler> {
  if (cachedHandler) return cachedHandler;
  if (!initPromise) {
    initPromise = (async () => {
      const app = await NestFactory.create(AppModule, {
        rawBody: true,
      });
      configureApp(app);
      await app.init();
      const instance = app.getHttpAdapter().getInstance() as RequestHandler;
      cachedHandler = instance;
      return instance;
    })();
  }
  return initPromise;
}

export default async function handler(req: Request, res: Response) {
  const expressHandler = await getHandler();
  return expressHandler(req, res);
}
