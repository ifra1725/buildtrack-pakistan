/**
 * LAB 08 — DTOs: Notification System
 * Role-based notification: Contractor → PM, PM → Admin.
 * Each notification targets a specific userId.
 */

import { IsBoolean, IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export enum NotificationPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum NotificationType {
  PURCHASE_REQUEST = 'PURCHASE_REQUEST',
  PROGRESS_REPORT = 'PROGRESS_REPORT',
  TASK_UPDATE = 'TASK_UPDATE',
  PROJECT_UPDATE = 'PROJECT_UPDATE',
  MATERIAL_REQUEST = 'MATERIAL_REQUEST',
  SYSTEM = 'SYSTEM',
  ALERT = 'ALERT',
}

export class CreateNotificationDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  message!: string;

  @IsEnum(NotificationType)
  type!: NotificationType;

  @IsEnum(NotificationPriority)
  @IsOptional()
  priority?: NotificationPriority;

  /** The userId of the recipient. Notifications are role-targeted. */
  @IsString()
  @IsNotEmpty()
  recipientId!: string;

  /** 'ADMIN' | 'PROJECT_MANAGER' | 'CONTRACTOR' — for broadcast filtering */
  @IsString()
  @IsOptional()
  recipientRole?: string;

  @IsString()
  @IsOptional()
  fromUserId?: string;

  @IsString()
  @IsOptional()
  fromUserName?: string;

  @IsString()
  @IsOptional()
  projectId?: string;

  @IsString()
  @IsOptional()
  projectName?: string;

  @IsString()
  @IsOptional()
  actionUrl?: string;
}

export class MarkReadDto {
  @IsBoolean()
  read!: boolean;
}
