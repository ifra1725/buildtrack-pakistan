/**
 * ============================================================
 * LAB 09 — Middleware in NestJS
 * Topic: Security & Middleware (Mr. Obaidullah & Mr. M.Junaid Nazar)
 * Air University, Islamabad — Full-Stack Development Course
 * ============================================================
 * Middleware runs BEFORE route handlers.
 * It can: log requests, validate tokens, modify req/res objects.
 * This LoggerMiddleware logs every incoming HTTP request.
 * Registered in AppModule using NestModule.configure().
 * ============================================================
 */

import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction): void {
    const { method, originalUrl, ip } = req;
    const userAgent = req.get('user-agent') || '';
    const startTime = Date.now();

    res.on('finish', () => {
      const { statusCode } = res;
      const duration = Date.now() - startTime;
      const logMsg = `${method} ${originalUrl} ${statusCode} — ${duration}ms — ${ip} — ${userAgent.substring(0, 50)}`;

      if (statusCode >= 500) {
        this.logger.error(logMsg);
      } else if (statusCode >= 400) {
        this.logger.warn(logMsg);
      } else {
        this.logger.log(`[BuildTrack PK] ${logMsg}`);
      }
    });

    next();
  }
}
