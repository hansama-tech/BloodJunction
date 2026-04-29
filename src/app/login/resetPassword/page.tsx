"use client";
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import axios from "axios";
import { toast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import CustomLoader from "@/components/custom/loader";
import { Mail, KeyRound, ArrowLeft } from "lucide-react";
import Link from "next/link";

const ResetPassword = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Generate a random token in the browser
  const generateHexToken = () => {
    const array = new Uint8Array(20);
    window.crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, "0")).join("");
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!email) {
      setError("Please enter your email address.");
      setLoading(false);
      return;
    }

    try {
      // 1. Verify user exists
      const response = await axios.post("/api/user/reset_password", { email });
      
      if (!response.data.success) {
        setError(response.data.message || "Failed to initiate reset.");
        setLoading(false);
        return;
      }

      // 2. Generate Token
      const token = generateHexToken();
      // Use the actual domain in production, or fallback to bloodjunction.vercel.app
      const resetLink = `${window.location.origin}/login/resetPassword/${token}`;

      // 3. Save token to Database
      await axios.put(`/api/user/reset_tokan`, {
        passResToken: token,
        email: email,
      });

      // 4. Send email
      const emailResponse = await axios.post("/api/sendEmail", {
        email: email,
        message: resetLink,
      });

      if (emailResponse.data.success) {
        setSuccess(true);
        toast({
          title: "✅ Reset link sent successfully!",
          description: "Please check your inbox for the password reset link.",
          variant: "default",
        });
      } else {
        throw new Error(emailResponse.data.data || "Failed to send email");
      }
      
    } catch (err: any) {
      console.error(err);
      const errorMessage = err.response?.data?.message || err.message || "Something went wrong. Please try again.";
      setError(errorMessage);
      toast({
        title: "Reset Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[80vh] flex items-center justify-center bg-gray-50/50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md bg-white rounded-[2rem] shadow-xl border border-gray-100 p-8 sm:p-10 transition-all hover:shadow-red-500/5">
        <Link href="/login" className="inline-flex items-center text-sm text-gray-500 hover:text-primary transition-colors mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Login
        </Link>
        
        <div className="text-center mb-8">
          <div className="mx-auto h-16 w-16 bg-red-50 rounded-full flex items-center justify-center mb-5">
            <KeyRound className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2 tracking-tight">Reset Password</h1>
          <p className="text-sm text-gray-500 px-2 leading-relaxed">
            Enter your email address and we&apos;ll send you a link to securely reset your password.
          </p>
        </div>

        {success ? (
          <div className="bg-green-50 rounded-xl p-6 text-center border border-green-100">
            <h2 className="text-green-800 font-semibold mb-2">Check your inbox</h2>
            <p className="text-green-600 text-sm mb-6">
              We have sent a password reset link to <strong>{email}</strong>
            </p>
            <Button
              type="button"
              onClick={() => setSuccess(false)}
              variant="outline"
              className="w-full bg-white hover:bg-green-50 text-green-700 border-green-200"
            >
              Try another email
            </Button>
          </div>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                Email Address
              </Label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 group-focus-within:text-primary transition-colors" />
                <Input
                  type="email"
                  id="email"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`pl-11 h-12 bg-gray-50 border-gray-200 rounded-xl focus:bg-white transition-all ${
                    error ? "border-red-500 focus:border-red-500 ring-red-100" : "focus:border-primary focus:ring-red-100"
                  }`}
                  required
                />
              </div>
              {error && <p className="text-sm text-red-500 mt-1">{error}</p>}
            </div>

            <div className="pt-2">
              <Button 
                type="submit" 
                className="w-full bg-primary hover:bg-red-700 text-white font-semibold h-12 rounded-xl shadow-md hover:shadow-lg transition-all"
                disabled={loading}
              >
                {loading ? <CustomLoader size={24} className="text-white animate-spin" /> : "Send Reset Link"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
};

export default ResetPassword;
