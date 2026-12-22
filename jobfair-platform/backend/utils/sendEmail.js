import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendEmail = async (to, subject, message) => {
  try {
    await transporter.sendMail({
      from: `"JobFair Platform" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text: message,
    });

    console.log("Email sent successfully to:", to);
  } catch (error) {
    console.error("Email sending failed:", error.message);
    throw error;
  }
};