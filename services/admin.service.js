// FILE: admin.service.ts
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import nodemailer from 'nodemailer';

const prisma = new PrismaClient();

function generatePassword(length = 10) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let password = '';
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

export const AdminService = {
  async getAll() {
    return prisma.admin.findMany({
      include: { drivingSchool: true }, // kept from your version
      orderBy: { id: 'desc' },
    });
  },

  async getOne(id) {
    if (!id || isNaN(id)) throw new Error('Invalid admin ID');

    const admin = await prisma.admin.findUnique({
      where: { id },
      include: { drivingSchool: true },
    });

    if (!admin) throw new Error('Admin not found');
    return admin;
  },

  async create(data) {
    if (!data.firstName || !data.lastName || !data.email || !data.drivingSchoolId) {
      throw new Error('Missing required fields');
    }

    const existing = await prisma.admin.findFirst({ where: { email: data.email } });
    if (existing) throw new Error('Email already exists');

    const plainPassword = generatePassword();
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    const admin = await prisma.admin.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone || null,
        password: hashedPassword,
        drivingSchoolId: data.drivingSchoolId,
      },
    });

    // Send welcome email (non-blocking)
    this.sendWelcomeEmail(data.email, plainPassword).catch(console.error);

    return admin.id;
  },

  async update(id, data) {
    if (!id || isNaN(id)) throw new Error('Invalid admin ID');

    // Fetch existing admin
    const currentAdmin = await prisma.admin.findUnique({ where: { id } });
    if (!currentAdmin) throw new Error('Admin not found');

    const updateData = { ...data };

    if (data.password) {
      // Her frontend sends password change with current_password + confirmation
      if (!data.current_password) {
        throw new Error('CURRENT_PASSWORD_REQUIRED');
      }

      const isMatch = await bcrypt.compare(data.current_password, currentAdmin.password);
      if (!isMatch) {
        throw new Error('INVALID_CURRENT_PASSWORD');
      }

      const confirmation = data.password_confirmation ?? data.passwordConfirmation;
      if (!confirmation || confirmation !== data.password) {
        throw new Error('PASSWORD_CONFIRMATION_MISMATCH');
      }

      updateData.password = await bcrypt.hash(data.password, 10);
    } else {
      // Your frontend doesn't send password at all — safely ignored
      delete updateData.password;
    }

    // Clean up non-DB fields
    delete updateData.current_password;
    delete updateData.password_confirmation;
    delete updateData.passwordConfirmation;

    await prisma.admin.update({
      where: { id },
      data: updateData,
    });

    return 1;
  },

  async delete(id) {
    if (!id || isNaN(id)) throw new Error('Invalid admin ID');

    await prisma.admin.delete({ where: { id } });
    return 1;
  },

  async sendWelcomeEmail(email, password) {
    if (!process.env.MAIL_USER || !process.env.MAIL_PASS) {
      console.warn('Mail config missing. Skipping email.');
      return;
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"Driving School" <${process.env.MAIL_USER}>`,
      to: email,
      subject: 'Your Admin Account',
      text: `Hello,\n\nYour admin account has been created.\n\nEmail: ${email}\nPassword: ${password}\n\nPlease login and change your password.`,
    });
  },
};