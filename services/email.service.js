import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendCandidatePasswordEmail = async (to, fullName, password) => {
  try {
    console.log("Sending email to:", to);
    const { data, error } = await resend.emails.send({
      from: 'Driving School <onboarding@resend.dev>',
      to,
      subject: 'Your candidate account has been created',
      html: `
        <h2>Hello ${fullName}</h2>
        <p>Your candidate account has been created successfully.</p>
        <p><strong>Temporary password:</strong> ${password}</p>
        <p>Please log in and change your password as soon as possible.</p>
      `,
    });
    if (error) throw error;
    console.log("Email sent:", data);
  } catch (error) {
    console.error("EMAIL ERROR =>", error);
    throw error;
  }
};