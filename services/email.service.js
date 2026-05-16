import nodemailer from "nodemailer";

// ✅ Fixed: port 587 instead of service:'gmail' (port 465 blocked by Render)
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

export const sendCandidatePasswordEmail = async (to, fullName, password) => {
  try {
    console.log("Sending email to:", to);
    const info = await transporter.sendMail({
      from: process.env.MAIL_USER,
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