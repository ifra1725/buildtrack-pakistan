/**
 * ============================================================
 * LAB 08 — DTOs with class-validator & class-transformer
 * Topic: Dependency Injection, DTOs, ValidationPipe
 * Air University, Islamabad — Full-Stack Development Course
 * ============================================================
 * DTOs (Data Transfer Objects) define the shape of incoming data.
 * class-validator decorators run when ValidationPipe is active.
 * class-transformer handles type conversion (e.g. string → number).
 * ValidationPipe in main.ts: whitelist:true strips unknown fields.
 * ============================================================
 */

import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, Matches, MinLength, ValidateIf } from 'class-validator';

export enum UserRole {
  ADMIN = 'ADMIN',
  PROJECT_MANAGER = 'PROJECT_MANAGER',
  CONTRACTOR = 'CONTRACTOR',
}

export class LoginDto {
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email!: string;

  @IsString()
  @IsNotEmpty({ message: 'Password is required' })
  password!: string;

  @IsOptional()
  @IsEnum(UserRole, { message: 'Role must be ADMIN, PROJECT_MANAGER, or CONTRACTOR' })
  role?: UserRole;
}

export class RegisterDto {
  @IsString()
  @IsNotEmpty({ message: 'Full name is required' })
  @MinLength(3, { message: 'Name must be at least 3 characters' })
  name!: string;

  @IsEmail({}, { message: 'Please provide a valid email address' })
  email!: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  password!: string;

  @IsEnum(UserRole, { message: 'Please select a valid role' })
  role!: UserRole;

  @ValidateIf((o) => o.phone !== undefined && String(o.phone).trim() !== '')
  @IsString()
  @Matches(/^(?:\+?92|0)[\d\s\-()]{9,15}$/, {
    message: 'Enter a valid Pakistani phone number (e.g. +92-300-1234567 or 03001234567)',
  })
  phone?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  designation?: string;
}

export class ForgotPasswordDto {
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email!: string;
}
