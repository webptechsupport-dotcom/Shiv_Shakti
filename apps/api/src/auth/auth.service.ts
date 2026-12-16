import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "crypto";
import type { AuthTokensResponse, AuthUser, RoleSlug } from "@shiv-shakti/types";
import { PrismaService } from "../database/prisma.service";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {}

  private hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }

  private async loadUserPayload(userId: string): Promise<AuthUser> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: { include: { permission: true } },
              },
            },
          },
        },
      },
    });

    if (!user || !user.isActive || user.deletedAt) {
      throw new UnauthorizedException("User account is inactive.");
    }

    const roles = user.userRoles.map((ur) => ur.role.slug as RoleSlug);
    const permSet = new Set<string>();
    user.userRoles.forEach((ur) =>
      ur.role.rolePermissions.forEach((rp) => permSet.add(rp.permission.code))
    );

    return {
      id: user.id,
      email: user.email,
      mobile: user.mobile,
      fullName: user.fullName,
      roles,
      permissions: Array.from(permSet),
      isEmailVerified: user.isEmailVerified,
      isMobileVerified: user.isMobileVerified,
    };
  }

  private async issueTokens(
    userPayload: AuthUser,
    userAgent?: string,
    ipAddress?: string
  ): Promise<AuthTokensResponse> {
    const expiresIn = (this.configService.get<string>("jwtAccessExpiresIn") ||
      "15m") as `${number}${"s" | "m" | "h" | "d"}`;
    const accessToken = await this.jwtService.signAsync(
      userPayload as unknown as Record<string, unknown>,
      {
        secret: this.configService.get<string>("jwtAccessSecret"),
        expiresIn,
      }
    );

    const rawRefresh = randomBytes(48).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await this.prisma.refreshToken.create({
      data: {
        userId: userPayload.id,
        tokenHash: this.hashToken(rawRefresh),
        userAgent,
        ipAddress,
        expiresAt,
      },
    });

    return {
      accessToken,
      refreshToken: rawRefresh,
      user: userPayload,
    };
  }

  async register(
    dto: { fullName: string; email: string; mobile: string; password: string },
    userAgent?: string,
    ipAddress?: string
  ): Promise<AuthTokensResponse> {
    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: dto.email.toLowerCase() }, { mobile: dto.mobile }],
      },
    });
    if (existing) {
      throw new ConflictException(
        "An account with this email or mobile already exists."
      );
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const customerRole = await this.prisma.role.upsert({
      where: { slug: "CUSTOMER" },
      update: {},
      create: { slug: "CUSTOMER", name: "Customer" },
    });

    const created = await this.prisma.user.create({
      data: {
        fullName: dto.fullName,
        email: dto.email.toLowerCase(),
        mobile: dto.mobile,
        passwordHash,
        customerProfile: { create: {} },
        userRoles: { create: { roleId: customerRole.id } },
      },
    });

    const payload = await this.loadUserPayload(created.id);
    return this.issueTokens(payload, userAgent, ipAddress);
  }

  async login(
    dto: { emailOrMobile: string; password: string },
    userAgent?: string,
    ipAddress?: string
  ): Promise<AuthTokensResponse> {
    const identifier = dto.emailOrMobile.trim();
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier.toLowerCase() },
          { mobile: identifier },
        ],
        deletedAt: null,
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException("Invalid credentials.");
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException("Invalid credentials.");
    }

    const payload = await this.loadUserPayload(user.id);
    return this.issueTokens(payload, userAgent, ipAddress);
  }

  async refresh(
    rawRefreshToken: string,
    userAgent?: string,
    ipAddress?: string
  ): Promise<AuthTokensResponse> {
    const tokenHash = this.hashToken(rawRefreshToken);
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
    });

    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      throw new UnauthorizedException("Refresh token expired or revoked.");
    }

    // Rotate refresh token: revoke old one immediately
    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    const payload = await this.loadUserPayload(stored.userId);
    return this.issueTokens(payload, userAgent, ipAddress);
  }

  async logout(rawRefreshToken?: string): Promise<{ loggedOut: boolean }> {
    if (rawRefreshToken) {
      await this.prisma.refreshToken.updateMany({
        where: { tokenHash: this.hashToken(rawRefreshToken), revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    return { loggedOut: true };
  }
}
