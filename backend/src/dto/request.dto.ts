/**
 * LAB 08 — DTOs: Purchase Request, Progress Report, Task Update
 */

import {
  ArrayNotEmpty,
  IsArray,
  IsEmail,
  IsEnum,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum PurchaseStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export class CreatePurchaseRequestDto {
  @IsString()
  @IsNotEmpty()
  materialName!: string;

  @IsString()
  @IsNotEmpty()
  unit!: string;

  @Type(() => Number)
  @IsNumber()
  @Min(1, { message: 'Quantity must be at least 1' })
  @Max(1000000, { message: 'Quantity exceeds single-request limit' })
  quantityNeeded!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  estimatedCostPKR!: number;

  @IsString()
  @IsNotEmpty()
  projectId!: string;

  @IsString()
  @IsNotEmpty()
  projectName!: string;

  @IsString()
  @IsOptional()
  requestedById?: string;

  @IsString()
  @IsOptional()
  requestedByName?: string;

  @IsString()
  @IsOptional()
  requestedByRole?: string;

  /** The Project Manager ID who should receive the notification */
  @IsString()
  @IsOptional()
  targetManagerId?: string;

  @IsString()
  @IsOptional()
  justification?: string;
}

export class UpdatePurchaseRequestDto {
  @IsEnum(PurchaseStatus)
  status!: PurchaseStatus;

  @IsString()
  @IsOptional()
  approverComment?: string;
}

export class CreateProgressReportDto {
  @IsString()
  @IsNotEmpty()
  projectId!: string;

  @IsString()
  @IsNotEmpty()
  projectName!: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0, { message: 'Completion percentage cannot be negative' })
  @Max(100, { message: 'Completion percentage cannot exceed 100%' })
  completionPct!: number;

  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsString()
  @IsOptional()
  submittedById?: string;

  @IsString()
  @IsOptional()
  submittedByName?: string;

  @IsString()
  @IsOptional()
  submittedByRole?: string;

  /** Manager ID to notify */
  @IsString()
  @IsOptional()
  targetManagerId?: string;

  @IsString()
  @IsOptional()
  imageUrl?: string;
}

export class UpdateTaskStatusDto {
  @IsString()
  @IsNotEmpty()
  status!: string;

  @IsString()
  @IsOptional()
  updatedByName?: string;

  @IsString()
  @IsOptional()
  updatedById?: string;

  /** Manager ID to notify of task completion */
  @IsString()
  @IsOptional()
  targetManagerId?: string;
}

export class ContactMessageDto {
  @IsString()
  @IsNotEmpty({ message: 'Full name is required' })
  @MinLength(3, { message: 'Full name must be at least 3 characters' })
  name!: string;

  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty({ message: 'Email address is required' })
  email!: string;

  @IsString()
  @IsNotEmpty({ message: 'Pakistani phone number is required' })
  @Matches(/^(?:\+?92|0)[\d\s\-()]{9,15}$/, {
    message: 'Enter a valid Pakistani phone number (e.g. +92-300-1234567 or 03001234567)',
  })
  phone!: string;

  @IsString()
  @IsNotEmpty({ message: 'Subject is required' })
  @MinLength(3, { message: 'Subject must be at least 3 characters' })
  subject!: string;

  @IsString()
  @IsNotEmpty({ message: 'Message is required' })
  @MinLength(10, { message: 'Message must be at least 10 characters' })
  message!: string;
}

export class BulkAttendanceItemDto {
  @IsString()
  @IsNotEmpty()
  subjectId!: string;

  @IsIn(['EMPLOYEE', 'CONTRACTOR'])
  subjectType!: 'EMPLOYEE' | 'CONTRACTOR';

  @IsString()
  @IsNotEmpty()
  subjectName!: string;

  @IsString()
  @IsNotEmpty()
  projectId!: string;

  @IsString()
  @IsNotEmpty()
  projectName!: string;

  @IsIn(['PRESENT', 'ABSENT', 'LEAVE'])
  status!: 'PRESENT' | 'ABSENT' | 'LEAVE';

  @IsString()
  @IsOptional()
  remarks?: string;
}

export class BulkAttendanceDto {
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'attendanceDate must be YYYY-MM-DD format' })
  attendanceDate!: string;

  @IsArray()
  @ArrayNotEmpty({ message: 'At least one attendance record must be provided' })
  @ValidateNested({ each: true })
  @Type(() => BulkAttendanceItemDto)
  records!: BulkAttendanceItemDto[];
}
