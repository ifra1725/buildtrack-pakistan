/**
 * Auth Controller — Login, Register, Approve/Reject
 * LAB 07: REST API endpoints
 * LAB 09: Guards for protected routes
 */

import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './auth.guard';
import { DataService } from '../data/data.service';
import { ParseIdPipe } from '../pipes/parse-id.pipe';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly dataService: DataService,
  ) {}

  @Post('login')
  login(@Body() body: { email: string; password: string; role?: string }) {
    return this.authService.login(body);
  }

  /**
   * Register — Creates a PENDING request (NOT a user).
   * Returns success message telling user to wait for admin approval.
   */
  @Post('register')
  register(@Body() body: any) {
    return this.authService.register(body);
  }

  @Post('forgot-password')
  forgotPassword(@Body() body: { email: string }) {
    return this.authService.forgotPassword(body.email);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@Req() req: any) {
    return req.user;
  }

  /**
   * Get all registration requests (Admin only).
   * Shows PENDING, APPROVED, and REJECTED — all stay in DB.
   */
  @UseGuards(JwtAuthGuard)
  @Get('registration-requests')
  async getRegistrationRequests(@Req() req: any) {
    if (req.user?.role !== 'ADMIN') {
      return { error: 'Only Admin can view registration requests.' };
    }

    if (this.dataService.pool && this.dataService.dbConnected) {
      try {
        const res = await this.dataService.pool.query(
          'SELECT id, name, email, role, phone, designation, city, company_name as "companyName", pec_license as "pecLicense", status, admin_comment as "adminComment", reviewed_at as "reviewedAt", created_at as "createdAt" FROM registration_requests ORDER BY created_at DESC',
        );
        return res.rows;
      } catch (err: any) {
        console.error('Error fetching registration requests from DB:', err.message);
      }
    }

    const requests = this.dataService.store.registrationRequests || [];
    return requests.map((r: any) => {
      const { passwordHash, ...rest } = r;
      return rest;
    });
  }

  /**
   * Approve a registration request (Admin only).
   * Moves user to main users table — they can now login.
   */
  @UseGuards(JwtAuthGuard)
  @Patch('registration-requests/:id/approve')
  approveRegistration(
    @Param('id', ParseIdPipe) id: string,
    @Body() body: { comment?: string },
    @Req() req: any,
  ) {
    if (req.user?.role !== 'ADMIN') {
      return { error: 'Only Admin can approve registrations.' };
    }
    return this.authService.approveRegistration(id, body.comment);
  }

  /**
   * Reject a registration request (Admin only).
   * Record stays in DB with REJECTED status.
   */
  @UseGuards(JwtAuthGuard)
  @Patch('registration-requests/:id/reject')
  rejectRegistration(
    @Param('id', ParseIdPipe) id: string,
    @Body() body: { comment?: string },
    @Req() req: any,
  ) {
    if (req.user?.role !== 'ADMIN') {
      return { error: 'Only Admin can reject registrations.' };
    }
    return this.authService.rejectRegistration(id, body.comment);
  }
}
