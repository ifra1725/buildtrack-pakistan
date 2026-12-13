/**
 * ============================================================
 * AppModule — Root NestJS Module
 * LAB 09: Middleware registration using NestModule.configure()
 * LAB 10: TypeORM connection with PostgreSQL
 * LAB 08: Global ValidationPipe (registered in main.ts)
 * ============================================================
 * TypeORM forRoot() connects to PostgreSQL.
 * If DB is not running, app falls back to In-Memory Demo Mode.
 * synchronize: true → TypeORM auto-creates tables from entities.
 * ============================================================
 */

import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataModule } from './data/data.module';
import { AuthModule } from './auth/auth.module';
import { BuildTrackController } from './modules/buildtrack.controller';
import { LoggerMiddleware } from './middleware/logger.middleware';

@Module({
  imports: [
    /**
     * LAB 10: TypeORM — PostgreSQL Connection
     * Reads DB credentials from environment variables (.env file).
     * synchronize: true means TypeORM auto-creates/updates tables.
     * autoLoadEntities: true loads entities registered via forFeature().
     *
     * To use with PostgreSQL:
     * 1. Install: npm install @nestjs/typeorm typeorm pg
     * 2. Set .env: DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME
     * 3. Run: node dist/main.js
     *
     * If PostgreSQL is not running, DataService falls back to Demo Mode.
     */
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5432,
      username: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'buildtrack123',
      database: process.env.DB_NAME || 'buildtrack_pk',
      entities: [],           // Add entity classes here when you create them
      synchronize: true,      // Auto-create tables (use false in production)
      autoLoadEntities: true,
      retryAttempts: 1,       // Try once, then fall back to demo mode
      retryDelay: 1000,
    }),
    DataModule,
    AuthModule,
  ],
  controllers: [BuildTrackController],
})
export class AppModule implements NestModule {
  /**
   * LAB 09: Middleware configuration
   * configure() is called before any request is handled.
   * We apply LoggerMiddleware to ALL routes ('*').
   */
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware)
      .forRoutes('*');
  }
}
