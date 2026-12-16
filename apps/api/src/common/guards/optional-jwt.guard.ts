import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import type { Request } from "express";
import type { AuthUser } from "@shiv-shakti/types";

@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : (req.cookies?.sst_access_token as string | undefined);

    if (!token) return true;

    try {
      req.user = await this.jwtService.verifyAsync<AuthUser>(token, {
        secret: this.configService.get<string>("jwtAccessSecret"),
      });
    } catch {
      req.user = undefined;
    }
    return true;
  }
}
