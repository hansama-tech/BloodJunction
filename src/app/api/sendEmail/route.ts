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

        const info = await transporter.sendMail({
          from: '"Blood Junction 👻" <codevarsha2024@gmail.com>', 
          to: email, 
          subject: "Hello ✔",
          text:'Hi there! Click the link below to visit our website:\n\nhttps://www.example.com',
          html:`<b>Dear User,</b><br><br>You recently requested a password reset for your account.<br><br> To create a new password, click on the link below:\n\n${message}`, // html body
          
        });


    return NextResponse.json({ success:true,info });
  } catch (err) {
    return NextResponse.json({ success: false, data: err });
  }

}