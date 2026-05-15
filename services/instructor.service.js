// FILE: instructor.service.ts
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

export const InstructorService = {
  async getAll() {
    return prisma.instructor.findMany({
      include: { drivingSchool: true }, // kept from your version
      orderBy: { id: 'desc' },
    });
  },

  async getOne(id) {
    if (!id || isNaN(id)) throw new Error('Invalid instructor ID');

    const instructor = await prisma.instructor.findUnique({
      where: { id },
      include: { drivingSchool: true }, // kept from your version
    });

    if (!instructor) throw new Error('Instructor not found');
    return instructor;
  },

  async create(data) {
    if (!data.firstName || !data.lastName || !data.email || !data.drivingSchoolId) {
      throw new Error('Missing required fields');
    }

    const existing = await prisma.instructor.findFirst({ where: { email: data.email } });
    if (existing) throw new Error('Email already exists');

    const plainPassword = generatePassword();
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    const instructor = await prisma.instructor.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone || null,
        password: hashedPassword,
        drivingSchoolId: data.drivingSchoolId,
      },
    });

    this.sendWelcomeEmail(data.email, plainPassword).catch(console.error);
    return instructor.id;
  },

  async update(id, data) {
    if (!id || isNaN(id)) throw new Error('Invalid instructor ID');

    delete data.password; // never allow password overwrite via general update

    await prisma.instructor.update({
      where: { id },
      data,
    });

    return 1;
  },

  // your feature — dedicated secure password update
  async updatePassword(id, { currentPassword, newPassword }) {
    if (!id) throw new Error('Invalid ID');

    const instructor = await prisma.instructor.findUnique({ where: { id } });
    if (!instructor) throw new Error('Instructor not found');

    const isValid = await bcrypt.compare(currentPassword, instructor.password);
    if (!isValid) throw new Error('Wrong current password');

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.instructor.update({
      where: { id },
      data: { password: hashedPassword },
    });

    return 1;
  },

  async delete(id) {
    if (!id || isNaN(id)) throw new Error('Invalid instructor ID');

    await prisma.instructor.delete({ where: { id } });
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
      subject: 'Your Instructor Account',
      text: `Hello,\n\nYour instructor account has been created.\n\nEmail: ${email}\nPassword: ${password}\n\nPlease login and change your password.`,
    });
  },
};