"use client";
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import axios from "axios";
import { toast } from "@/components/ui/use-toast";
import crypto from "crypto";
import { Button } from "@/components/ui/button";
import { Loader } from "lucide-react";
// import Loader from "@/components/costom/loader";

const ResetPassword = () => {
  const [email, setEmail] = useState("montumali@2585");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [resetTokan, setResetTokan] = useState("");

  const sendMail = async () => {
    const response = await axios.post("/api/sendEmail", {
      email,
      message,
    })
    if (response.data.success) {
      toast({
        title: "✅ send email successfully",
        variant: "default",
      });
    } else {
      console.error("Failed to send email");
      console.log(response.data);
    }
  }

  const generateToken = async () => { 
   const resetTokan =crypto.randomBytes(20).toString("hex");
   setResetTokan(resetTokan);
   setMessage(`http://bloodjunction.vercel.app/login/resetPassword/${resetTokan}`);
  };
  const addTokan = async () => {
    try { 
      await generateToken();
      if (resetTokan) {
        const updateTokan = await axios.put(`/api/user/reset_tokan`, {
          passResToken: resetTokan,
          email: email,
        });
      } else {
        toast({ description: "Something Wrong. try again", variant: "destructive" });
      }
    } catch (err) {
      toast({ description: "Error", variant: "destructive" });
      console.log(err);
    }
  }
  
  const loginUser = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    if (!email) {
      setError("Please enter email!");
      setLoading(false);
    } else {
      try {
        const response = await axios.post("/api/user/reset_password", {
          email,
        });
        setError(response.data.message);
        if (response.data.success) {
          await addTokan();
          if (message) {
            await sendMail();
            toast({
              title: "✅ send email successfully",
              variant: "default",
            });
          }
        }


        console.log(response.data.data);
      } catch (err) {
        console.log(err);
        toast({
          title: "Something Wrong",
          description: "error",
          variant: "default",
        });
      } finally {
        setLoading(false);
      }
    }
  };

  console.log(message);
  return (
    <main className="min-h-[80vh] md:min-h-[89vh] flex justify-center items-center ">
      <div className=" p-10 rounded-sm w-fit h-fit box_shadow">
        <h1 className="items-center w-full text-center">
          Enter your email address and we&#39;ll send you a link to get back
          into
        </h1>
        your account.
        <div className="mt-5">
          <div className="grid w-full  items-center gap-1.5">
            {/* <Label htmlFor="email">Email</Label> */}
            <Input
              type="email"
              id="email"
              className="w-full"
              placeholder="Email"
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end">
            <Button onClick={loginUser} type="submit" className="mt-2">
              {loading ? <Loader className="animate-spin"/> : "Send Link"}
            </Button>
          </div>
          <div className="text-center mt-1">
            {" "}
            {error && <p className="text-sm text-red-500">{error}</p>}
          </div>
        </div>
      </div>
    </main>
  );
};

export default ResetPassword;
