import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from "@nestjs/common";
import type { ZodSchema } from "zod";

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodSchema) {}

  transform(value: unknown, metadata?: ArgumentMetadata) {
    // When @UsePipes is placed on a controller method, skip @CurrentUser, @Headers, @Req, @Res, etc.
    if (metadata && metadata.type !== "body") {
      return value;
    }

    const parsed = this.schema.safeParse(value);
    if (!parsed.success) {
      throw new BadRequestException({
        error: "VALIDATION_ERROR",
        message: parsed.error.errors[0]?.message || "Invalid input payload",
        details: parsed.error.flatten(),
      });
    }
    return parsed.data;
  }
}
