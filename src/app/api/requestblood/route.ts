import { NextResponse } from "next/server";
import { db } from "../../../../db/connect";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const donerData =await db.bloodRequest.create({data:data});

    return NextResponse.json({ success: true, donerData });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Something Wrong!" });
  }
}

export async function GET(req:Request){
  try{
   const bloodRequestData = await db.bloodRequest.findMany() 
   return NextResponse.json({success:true,bloodRequestData})
  }catch(err){
    return NextResponse.json({success:false,message:err})
  }
}