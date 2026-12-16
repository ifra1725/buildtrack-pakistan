/**
 * ============================================================
 * Auth Service — Registration Approval System
 * LAB 09: Security (authentication, authorization)
 * LAB 08: DTOs with ValidationPipe
 * ============================================================
 * 
 * FLOW:
 * 1. Admin has a pre-set account (admin@buildtrack.pk)
 * 2. PM/Contractor registers → goes to registration_requests (status: PENDING)
 * 3. Admin sees pending requests in User Management module
 * 4. Admin APPROVES → user moves to main users table, can now login
 * 5. Admin REJECTS → stays in registration_requests (status: REJECTED)
 * 6. Both approved & rejected records stay in database permanently
 * ============================================================
 */

import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { DataService } from '../data/data.service';
import { isValidEmail, isValidPhone } from '../utils/validation';

@Injectable()
export class AuthService {
  constructor(
    private readonly dataService: DataService,
    private readonly jwtService: JwtService,
  ) {}

  private sanitizeUser(user: any) {
    const { passwordHash, password_hash, ...rest } = user;
    return rest;
  }

  /**
   * Login — Only APPROVED users in the main users table can login.
   * No demo login, no auto-registration.
   */
  async login(body: { email: string; password: string; role?: string }) {
    const email = (body.email || '').trim().toLowerCase();

    let user: any = null;
    if (this.dataService.pool && this.dataService.dbConnected) {
      try {
        const dbUser = await this.dataService.pool.query(
          'SELECT id, name, email, password_hash as "passwordHash", role, phone, designation, city, status, avatar_url as "avatarUrl" FROM users WHERE LOWER(email) = LOWER($1)',
          [email],
        );
        if (dbUser.rows.length > 0) {
          user = dbUser.rows[0];
        }
      } catch (err: any) {
        console.error('DB query error on login:', err.message);
      }
    }

    if (!user) {
      user = this.dataService.store.users.find(
        (u: any) => u.email.toLowerCase() === email,
      );
    }

    if (!user) {
      // Check if they have a pending or rejected registration
      let regReq: any = null;
      if (this.dataService.pool && this.dataService.dbConnected) {
        try {
          const dbReq = await this.dataService.pool.query(
            'SELECT status FROM registration_requests WHERE LOWER(email) = LOWER($1)',
            [email],
          );
          if (dbReq.rows.length > 0) {
            regReq = dbReq.rows[0];
          }
        } catch {}
      }

      if (!regReq) {
        regReq = this.dataService.store.registrationRequests?.find(
          (r: any) => r.email.toLowerCase() === email,
        );
      }

      if (regReq) {
        if (regReq.status === 'PENDING') {
          throw new UnauthorizedException(
            'Your registration request is still PENDING. Please wait for Admin approval.',
          );
        }
        if (regReq.status === 'REJECTED') {
          throw new UnauthorizedException(
            'Your registration request was REJECTED by the Admin. Please contact BuildTrack support.',
          );
        }
      }
      throw new UnauthorizedException('Invalid email or password');
    }

    const valid = await bcrypt.compare(body.password || '', user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid email or password');
    }
    if (user.status && user.status !== 'ACTIVE') {
      throw new UnauthorizedException(
        'Your account is currently INACTIVE. Please contact BuildTrack Admin to activate your access.',
      );
    }
    if (body.role && body.role !== user.role) {
      throw new UnauthorizedException(`Account is registered under ${user.role}, not ${body.role}`);
    }
    const payload = { sub: user.id, email: user.email, role: user.role, name: user.name };
    return {
      accessToken: this.jwtService.sign(payload),
      user: this.sanitizeUser(user),
    };
  }

  /**
   * Register — Creates a PENDING registration request (NOT a user yet).
   * Admin must approve it before the person can login.
   * Admin role cannot be registered — only via database.
   */
  async register(body: {
    name: string;
    email: string;
    password: string;
    role: 'PROJECT_MANAGER' | 'CONTRACTOR';
    phone?: string;
    city?: string;
    designation?: string;
    companyName?: string;
    pecLicense?: string;
  }) {
    const email = (body.email || '').trim().toLowerCase();
    const cleanName = (body.name || '').trim();
    const cleanPhone = (body.phone || '').trim();
    if (!email || !isValidEmail(email) || !body.password || cleanName.length < 3) {
      throw new BadRequestException('Valid full name (min 3 chars), email, and password are required');
    }
    if (cleanPhone && !isValidPhone(cleanPhone)) {
      throw new BadRequestException('Please enter a valid Pakistani phone number (e.g. +92-300-1234567 or 03001234567).');
    }
    if (body.password.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters long.');
    }

    if ((body.role as string) === 'ADMIN') {
      throw new BadRequestException('Admin accounts cannot be created through registration.');
    }

    // Check if already exists in PostgreSQL
    if (this.dataService.pool && this.dataService.dbConnected) {
      try {
        const uCheck = await this.dataService.pool.query(
          'SELECT id FROM users WHERE LOWER(email) = LOWER($1)',
          [email],
        );
        if (uCheck.rows.length > 0) {
          throw new BadRequestException('An account with this email already exists.');
        }

        const rCheck = await this.dataService.pool.query(
          'SELECT status FROM registration_requests WHERE LOWER(email) = LOWER($1)',
          [email],
        );
        if (rCheck.rows.length > 0) {
          if (rCheck.rows[0].status === 'PENDING') {
            throw new BadRequestException(
              'A registration request with this email is already PENDING. Please wait for Admin approval.',
            );
          }
          if (rCheck.rows[0].status === 'REJECTED') {
            throw new BadRequestException(
              'A previous request with this email was REJECTED. Please contact BuildTrack Admin.',
            );
          }
        }
      } catch (err: any) {
        if (err instanceof BadRequestException) throw err;
        console.error('DB check error during registration:', err.message);
      }
    }

    // Check if already exists in memory fallback
    const existsUser = this.dataService.store.users.some(
      (u: any) => u.email.toLowerCase() === email,
    );
    if (existsUser) {
      throw new BadRequestException('An account with this email already exists.');
    }

    const existsReq = this.dataService.store.registrationRequests?.find(
      (r: any) => r.email.toLowerCase() === email,
    );
    if (existsReq) {
      if (existsReq.status === 'PENDING') {
        throw new BadRequestException(
          'A registration request with this email is already PENDING. Please wait for Admin approval.',
        );
      }
      if (existsReq.status === 'REJECTED') {
        throw new BadRequestException(
          'A previous request with this email was REJECTED. Please contact BuildTrack Admin.',
        );
      }
    }

    const passwordHash = await bcrypt.hash(body.password, 10);
    const request = {
      id: await this.dataService.nextId('registration_requests', 'reg'),
      name: body.name,
      email,
      passwordHash,
      role: body.role || 'CONTRACTOR',
      phone: body.phone || '+92-300-0000000',
      designation: body.designation || '',
      city: body.city || 'Islamabad',
      companyName: body.companyName || '',
      pecLicense: body.pecLicense || '',
      status: 'PENDING',
      adminComment: null,
      reviewedAt: null,
      createdAt: new Date().toISOString(),
    };

    // Save directly to PostgreSQL database
    if (this.dataService.pool && this.dataService.dbConnected) {
      try {
        await this.dataService.pool.query(
          `INSERT INTO registration_requests (id, name, email, password_hash, role, phone, designation, city, company_name, pec_license, status, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'PENDING', NOW())`,
          [
            request.id,
            request.name,
            request.email,
            request.passwordHash,
            request.role,
            request.phone,
            request.designation,
            request.city,
            request.companyName,
            request.pecLicense,
          ],
        );
      } catch (err: any) {
        console.error('Error inserting into PostgreSQL registration_requests:', err.message);
      }
    }

    // Add to in-memory store as well
    if (!this.dataService.store.registrationRequests) {
      this.dataService.store.registrationRequests = [];
    }
    this.dataService.store.registrationRequests.unshift(request);

    // Send notification to Admin
    await this.dataService.insertNotification({
      id: await this.dataService.nextId('notifications', 'notif'),
      title: '👤 New Registration Request',
      message: `${body.name} (${body.role.replace('_', ' ')}) from ${body.city || 'Islamabad'} has requested to join BuildTrack. Email: ${email}. Please review and approve/reject.`,
      type: 'SYSTEM',
      priority: 'HIGH',
      recipientId: 'usr-admin-1',
      recipientRole: 'ADMIN',
      fromUserId: 'public',
      fromUserName: body.name,
      projectId: '',
      projectName: '',
      actionUrl: '/app/users',
      read: false,
      createdAt: new Date().toISOString(),
    });

    return {
      success: true,
      status: 'PENDING',
      message:
        'Your registration request has been submitted successfully! Admin will review and approve your account. You will be able to login after approval.',
    };
  }

  /**
   * Admin approves a registration request.
   * Moves the user from registrationRequests to main users table.
   */
  async approveRegistration(requestId: string, adminComment?: string) {
    const requests = this.dataService.store.registrationRequests || [];
    const req = requests.find((r: any) => r.id === requestId);
    if (!req) {
      throw new BadRequestException('Registration request not found.');
    }
    if (req.status !== 'PENDING') {
      throw new BadRequestException(`Request already ${req.status}.`);
    }

    // Update request status
    req.status = 'APPROVED';
    req.adminComment = adminComment || 'Approved by Admin';
    req.reviewedAt = new Date().toISOString();

    // Create the actual user in users table
    const newUser = {
      id: await this.dataService.nextId('users', 'usr'),
      name: req.name,
      email: req.email,
      passwordHash: req.passwordHash,
      role: req.role,
      phone: req.phone,
      designation: req.designation,
      city: req.city,
      status: 'ACTIVE',
    };
    this.dataService.store.users.push(newUser);

    // Update PostgreSQL database directly
    if (this.dataService.pool && this.dataService.dbConnected) {
      try {
        await this.dataService.pool.query(
          'UPDATE registration_requests SET status = $1, admin_comment = $2, reviewed_at = NOW() WHERE id = $3',
          ['APPROVED', adminComment || 'Approved by Admin', requestId],
        );
        await this.dataService.pool.query(
          `INSERT INTO users (id, name, email, password_hash, role, phone, designation, city, status, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'ACTIVE', NOW())
           ON CONFLICT (email) DO UPDATE SET status = 'ACTIVE'`,
          [
            newUser.id,
            newUser.name,
            newUser.email,
            newUser.passwordHash,
            newUser.role,
            newUser.phone,
            newUser.designation,
            newUser.city,
          ],
        );
        if (req.role === 'CONTRACTOR') {
          const companyName = req.companyName || `${req.name} Enterprises`;
          const pecLicense = req.pecLicense || `PEC-C2/${Math.floor(1000 + Math.random() * 8999)}`;
          const pmRes = await this.dataService.pool.query(
            `SELECT id FROM users WHERE role = 'PROJECT_MANAGER' AND status = 'ACTIVE' ORDER BY created_at DESC LIMIT 1`,
          );
          const primaryPmId = pmRes.rows[0]?.id || 'usr-pm-1';
          const conExist = await this.dataService.pool.query(
            'SELECT id FROM contractors WHERE LOWER(email) = LOWER($1)',
            [newUser.email],
          );
          if (conExist.rows.length === 0) {
            await this.dataService.pool.query(
              `INSERT INTO contractors (id, company_name, contact_person, pec_license, ntn, specialization, city, phone, email, subcontractors, active_projects, rating, on_time_rate, status, manager_id, user_id, project_id)
               VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,1,4.6,92,'ACTIVE',$11,$12,'prj-1')
               ON CONFLICT (id) DO NOTHING`,
              [
                await this.dataService.nextId('contractors', 'con'),
                companyName,
                newUser.name,
                pecLicense,
                `NTN-${Math.floor(1000000 + Math.random() * 8999999)}`,
                'General Civil & Building Works',
                newUser.city || 'Islamabad',
                newUser.phone || '+92-300-0000000',
                newUser.email,
                JSON.stringify(['Site Civil Crew']),
                primaryPmId,
                newUser.id,
              ],
            );
          } else {
            await this.dataService.pool.query(
              'UPDATE contractors SET user_id = $1, manager_id = COALESCE(manager_id, $2) WHERE id = $3',
              [newUser.id, primaryPmId, conExist.rows[0].id],
            );
          }
        }
      } catch (err: any) {
        console.error('Error updating PostgreSQL on approval:', err.message);
      }
    }

    // Notify the new user (they'll see this after first login)
    await this.dataService.insertNotification({
      id: await this.dataService.nextId('notifications', 'notif'),
      title: '✅ Account Approved!',
      message: `Welcome to BuildTrack Pakistan! Your ${req.role.replace('_', ' ')} account has been approved by Admin. You can now login with your registered email and password.`,
      type: 'SYSTEM',
      priority: 'HIGH',
      recipientId: newUser.id,
      recipientRole: req.role,
      fromUserId: 'usr-admin-1',
      fromUserName: 'Admin — BuildTrack Pakistan',
      projectId: '',
      projectName: '',
      actionUrl: '/app/dashboard',
      read: false,
      createdAt: new Date().toISOString(),
    });

    return {
      success: true,
      message: `${req.name} has been approved as ${req.role.replace('_', ' ')} and can now login.`,
      user: this.sanitizeUser(newUser),
    };
  }

  /**
   * Admin rejects a registration request.
   * Record stays in DB with status REJECTED.
   */
  async rejectRegistration(requestId: string, adminComment?: string) {
    const requests = this.dataService.store.registrationRequests || [];
    const req = requests.find((r: any) => r.id === requestId);
    if (!req) {
      throw new BadRequestException('Registration request not found.');
    }
    if (req.status !== 'PENDING') {
      throw new BadRequestException(`Request already ${req.status}.`);
    }

    req.status = 'REJECTED';
    req.adminComment = adminComment || 'Rejected by Admin';
    req.reviewedAt = new Date().toISOString();

    // Update PostgreSQL database directly
    if (this.dataService.pool && this.dataService.dbConnected) {
      try {
        await this.dataService.pool.query(
          'UPDATE registration_requests SET status = $1, admin_comment = $2, reviewed_at = NOW() WHERE id = $3',
          ['REJECTED', adminComment || 'Rejected by Admin', requestId],
        );
      } catch (err: any) {
        console.error('Error updating PostgreSQL on rejection:', err.message);
      }
    }

    return {
      success: true,
      message: `Registration request from ${req.name} has been rejected.`,
    };
  }

  async forgotPassword(email: string) {
    return {
      success: true,
      message: `If an account exists for ${email}, password reset instructions have been dispatched.`,
    };
  }
}
