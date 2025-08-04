import nodemailer from "nodemailer";

export const sendResetPasswordEmail = async (email, newPassword) => {
  const transporter = nodemailer.createTransport({
    service: "gmail", // or use your SMTP provider
    auth: {
      user: process.env.EMAIL_USERNAME, // your email address
      pass: process.env.EMAIL_PASSWORD, // app password or SMTP password
    },
  });

  const mailOptions = {
    from: `"Peakfolio" <${process.env.EMAIL_USERNAME}>`,
    to: email,
    subject: "Your Password Reset Request",
    html: `
      <h3>Password Reset</h3>
      <p>Your new password is: <strong>${newPassword}</strong></p>
      <p>Please log in and change your password immediately.</p>
    `,
  };

  await transporter.sendMail(mailOptions);
};
