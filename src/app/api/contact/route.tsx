import { NextResponse } from "next/server";
import { db } from "../../../../db/connect";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const contactData = await db.contact.create({ data });

    return NextResponse.json({ success: true, data: contactData });
  } catch (err) {
    return NextResponse.json({ success: false, message: "something wrong" });
  }
}

export async function GET(req:Request){
  try{
   const contactData = await db.contact.findMany() 
   return NextResponse.json({success:true,contactData})
  }catch(err){
    return NextResponse.json({success:false,message:err})
  }
}