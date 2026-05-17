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
      include: { drivingSchool: true },
      orderBy: { id: 'desc' },
    });
  },

  async getOne(id) {
    if (!id || isNaN(id)) throw new Error('Invalid instructor ID');
    const instructor = await prisma.instructor.findUnique({
      where: { id },
      include: { drivingSchool: true },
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
    delete data.password;
    await prisma.instructor.update({
      where: { id },
      data,
    });
    return 1;
  },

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
  const transporter = nodemailer.createTransport({
    host: process.env.BREVO_SMTP_HOST,
    port: Number(process.env.BREVO_SMTP_PORT),
    secure: false,
    auth: {
      user: process.env.BREVO_SMTP_USER,
      pass: process.env.BREVO_SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: `"Driving School" <${process.env.BREVO_SMTP_USER}>`,
    to: email,
    subject: 'Your Instructor Account',
    html: `
      <h2>Hello,</h2>
      <p>Your instructor account has been created.</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Password:</strong> ${password}</p>
      <p>Please login and change your password.</p>
    `,
  });

  console.log('Instructor welcome email sent to:', email);
},
};