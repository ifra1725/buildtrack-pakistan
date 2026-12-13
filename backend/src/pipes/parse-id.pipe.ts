/**
 * ============================================================
 * LAB 09 — Custom Pipes in NestJS
 * Topic: Middleware, Guards, Pipes (Mr. Obaidullah & Mr. M.Junaid Nazar)
 * Air University, Islamabad — Full-Stack Development Course
 * ============================================================
 * Pipes transform/validate data BEFORE it reaches the route handler.
 * Built-in pipes: ValidationPipe, ParseIntPipe, ParseUUIDPipe
 * Custom pipe: implement PipeTransform interface.
 * This pipe validates that an ID param is non-empty and safe.
 * Usage: @Param('id', ParseIdPipe) id: string
 * ============================================================
 */

import { PipeTransform, Injectable, ArgumentMetadata, BadRequestException } from '@nestjs/common';

@Injectable()
export class ParseIdPipe implements PipeTransform<string, string> {
  transform(value: string, metadata: ArgumentMetadata): string {
    if (!value || typeof value !== 'string' || value.trim().length === 0) {
      throw new BadRequestException(
        `Invalid ID parameter "${metadata.data}": must be a non-empty string.`,
      );
    }

    // Sanitize: only allow alphanumeric, dash, underscore (safe ID format)
    const sanitized = value.trim();
    if (!/^[a-zA-Z0-9_-]+$/.test(sanitized)) {
      throw new BadRequestException(
        `Invalid ID format "${sanitized}": only letters, numbers, dashes and underscores allowed.`,
      );
    }

    return sanitized;
  }
}
