import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.BREVO_SMTP_HOST,
  port: Number(process.env.BREVO_SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.BREVO_SMTP_USER,
    pass: process.env.BREVO_SMTP_PASS,
  },
});

export const sendCandidatePasswordEmail = async (to, fullName, password) => {
  try {
    console.log("Sending email to:", to);
    const info = await transporter.sendMail({
      from: `"Driving School" <${process.env.BREVO_SMTP_USER}>`,
      to,
      subject: "Your candidate account has been created",
      html: `
        <h2>Hello ${fullName}</h2>
        <p>Your candidate account has been created successfully.</p>
        <p><strong>Temporary password:</strong> ${password}</p>
        <p>Please log in and change your password as soon as possible.</p>
      `,
    });
    console.log("Email sent:", info.response);
  } catch (error) {
    console.error("EMAIL ERROR =>", error);
    throw error;
  }
};