import { Injectable, NestMiddleware } from "@nestjs/common";
import { randomUUID } from "crypto";
import type { NextFunction, Request, Response } from "express";

export interface CorrelatedRequest extends Request {
  correlationId?: string;
}

@Injectable()
export class CorrelationMiddleware implements NestMiddleware {
  use(req: CorrelatedRequest, res: Response, next: NextFunction) {
    const id =
      (req.headers["x-correlation-id"] as string | undefined) || randomUUID();
    req.correlationId = id;
    res.setHeader("x-correlation-id", id);
    next();
  }
}
