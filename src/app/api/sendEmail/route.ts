import nodemailer from "nodemailer";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
          const {email,message} = await req.json();


      const transporter = nodemailer.createTransport({
          service:"gmail",
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
          },
        });

        const mailOptions = {
          from: '"BloodJunction Support" <codevarsha2024@gmail.com>', 
          to: email, 
          subject: "Reset Your BloodJunction Password",
          text: `You recently requested to reset your password. Please copy and paste the following link into your browser to reset it: ${message}`,
          html: `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f9fafb; padding: 40px 20px;">
              <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
                <div style="background-color: #ef4444; padding: 30px; text-align: center;">
                  <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: bold; letter-spacing: 1px;">BloodJunction</h1>
                </div>
                <div style="padding: 40px 30px;">
                  <h2 style="color: #111827; margin-top: 0; font-size: 22px;">Password Reset Request</h2>
                  <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
                    Hello,<br><br>
                    We received a request to reset the password for your BloodJunction account.
                  </p>
                  <div style="text-align: center; margin: 35px 0;">
                    <a href="${message}" style="background-color: #ef4444; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-size: 16px; font-weight: bold; display: inline-block;">Reset Password</a>
                  </div>
                  <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
                    If the button doesn't work, copy and paste this link into your web browser:<br>
                    <a href="${message}" style="color: #ef4444; word-break: break-all; font-size: 14px;">${message}</a>
                  </p>
                  <p style="color: #6b7280; font-size: 14px; margin-top: 40px; border-top: 1px solid #e5e7eb; padding-top: 20px;">
                    If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
                  </p>
                </div>
              </div>
              <div style="text-align: center; margin-top: 20px; color: #9ca3af; font-size: 12px;">
                &copy; ${new Date().getFullYear()} BloodJunction. All rights reserved.
              </div>
            </div>
          `
        };

        const info = await transporter.sendMail(mailOptions);


    return NextResponse.json({ success:true,info });
  } catch (err: any) {
    console.error("Email send failed:", err);
    return NextResponse.json({ success: false, data: err.message || err });
  }

}