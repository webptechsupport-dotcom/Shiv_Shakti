import { NestFactory } from "@nestjs/core";
import type { IncomingMessage, ServerResponse } from "http";
import { AppModule } from "./app.module";
import { configureApp } from "./app.setup";

type RequestHandler = (req: IncomingMessage, res: ServerResponse) => unknown;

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
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
) {
  try {
    const expressHandler = await getHandler();
    await new Promise<void>((resolve, reject) => {
      const done = () => {
        res.off("finish", done);
        res.off("close", done);
        res.off("error", onErr);
        resolve();
      };
      const onErr = (err: Error) => {
        res.off("finish", done);
        res.off("close", done);
        res.off("error", onErr);
        reject(err);
      };
      res.once("finish", done);
      res.once("close", done);
      res.once("error", onErr);
      try {
        expressHandler(req, res);
      } catch (err) {
        onErr(err instanceof Error ? err : new Error(String(err)));
      }
    });
  } catch (err) {
    if (!res.headersSent) {
      const message =
        err instanceof Error ? err.message : "API initialization failed";
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json");
      res.end(
        JSON.stringify({
          success: false,
          error: {
            code: "API_INIT_FAILED",
            message,
          },
        })
      );
    }
  }
}
