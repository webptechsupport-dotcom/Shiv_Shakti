import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UsePipes,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import type { Request, Response } from "express";
import { loginSchema, registerSchema } from "@shiv-shakti/validation";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";
import { AuthService } from "./auth.service";

@ApiTags("Auth")
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private getCookieOptions(maxAge?: number) {
    const isProd = process.env.NODE_ENV === "production";
    const sameSite =
      (process.env.COOKIE_SAME_SITE as "lax" | "strict" | "none" | undefined) ||
      (isProd ? "none" : "lax");
    return {
      httpOnly: true,
      sameSite,
      secure: isProd || sameSite === "none",
      ...(maxAge !== undefined ? { maxAge } : {}),
    };
  }

  private attachCookies(
    res: Response,
    accessToken: string,
    refreshToken?: string
  ) {
    res.cookie(
      "sst_access_token",
      accessToken,
      this.getCookieOptions(15 * 60 * 1000)
    );
    if (refreshToken) {
      res.cookie(
        "sst_refresh_token",
        refreshToken,
        this.getCookieOptions(7 * 24 * 60 * 60 * 1000)
      );
    }
  }

  @Post("register")
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @UsePipes(new ZodValidationPipe(registerSchema))
  async register(
    @Body()
    body: { fullName: string; email: string; mobile: string; password: string },
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.authService.register(
      body,
      req.headers["user-agent"],
      req.ip
    );
    this.attachCookies(res, result.accessToken, result.refreshToken);
    return result;
  }

  @Post("login")
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @UsePipes(new ZodValidationPipe(loginSchema))
  async login(
    @Body() body: { emailOrMobile: string; password: string },
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.authService.login(
      body,
      req.headers["user-agent"],
      req.ip
    );
    this.attachCookies(res, result.accessToken, result.refreshToken);
    return result;
  }

  @Post("refresh")
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Body() body: { refreshToken?: string },
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    const raw =
      body.refreshToken ||
      (req.cookies?.sst_refresh_token as string | undefined);
    if (!raw) {
      throw new UnauthorizedException("Refresh token missing.");
    }
    const result = await this.authService.refresh(
      raw,
      req.headers["user-agent"],
      req.ip
    );
    this.attachCookies(res, result.accessToken, result.refreshToken);
    return result;
  }

  @Post("logout")
  @HttpCode(HttpStatus.OK)
  async logout(
    @Body() body: { refreshToken?: string },
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    const raw =
      body.refreshToken ||
      (req.cookies?.sst_refresh_token as string | undefined);
    res.clearCookie("sst_access_token", this.getCookieOptions());
    res.clearCookie("sst_refresh_token", this.getCookieOptions());
    return this.authService.logout(raw);
  }
}
