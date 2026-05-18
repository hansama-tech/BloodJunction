"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "../ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import axios from "axios";
import { toast } from "@/components/ui/use-toast";
import Loader from "./loader";
import Link from "next/link";
import {
  hasClientAuthSession,
  safeNextPath,
  setClientAuthSession,
} from "@/lib/client-auth";
import { Eye, EyeOff, Mail, Lock, Droplet } from "lucide-react";

const Login = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionToastShown = useRef(false);

  useEffect(() => {
    if (hasClientAuthSession()) {
      const next = safeNextPath(searchParams.get("next"));
      if (next) {
        window.location.replace(next);
        return;
      }
      if (searchParams.get("session") === "needed") {
        window.location.replace("/bloodbank-panel");
      }
      return;
    }
    if (sessionToastShown.current) return;
    if (searchParams.get("session") !== "needed") return;
    sessionToastShown.current = true;
    toast({
      title: "Session needed",
      description: "Sign in again to use the Blood Bank Panel (your browser had no auth token).",
      variant: "destructive",
    });
    const next = searchParams.get("next");
    const q = next ? `?next=${encodeURIComponent(next)}` : "";
    router.replace(`/login${q}`, { scroll: false });
  }, [router, searchParams]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setEmailError("Email is required");
      return false;
    }
    if (!emailRegex.test(email)) {
      setEmailError("Please enter a valid email address");
      return false;
    }
    setEmailError("");
    return true;
  };

  const validatePassword = (password: string) => {
    if (!password) {
      setPasswordError("Password is required");
      return false;
    }
    if (password.length < 6) {
      setPasswordError("Password must be at least 6 characters");
      return false;
    }
    setPasswordError("");
    return true;
  };

  const loginUser = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const isEmailValid = validateEmail(email);
    const isPasswordValid = validatePassword(password);

    if (!isEmailValid || !isPasswordValid) {
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post("/api/user/login", {
        email,
        password,
      });
      setError(response.data.message);
      if (response.data.success) {
        const { id, fullName, token } = response.data.data ?? {};
        if (!token) {
          toast({
            title: "Login incomplete",
            description: "No session token received. Check server JWT_SECRET and try again.",
            variant: "destructive",
          });
          setLoading(false);
          return;
        }
        setClientAuthSession(String(id), String(fullName ?? ""), token, rememberMe);
        toast({
          title: "Login Successful",
          description: "Welcome back!",
          variant: "default",
        });
        const next = safeNextPath(searchParams.get("next"));
        if (next) {
          window.location.replace(next);
          return;
        }
        try {
          const accessRes = await axios.get("/api/bloodbank/accessible", {
            headers: { Authorization: `Bearer ${token}` },
          });
          if ((accessRes.data?.data?.length ?? 0) > 0) {
            window.location.replace("/bloodbank-panel");
            return;
          }
        } catch {
          /* fall through to home */
        }
        window.location.replace("/");
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || "Login failed. Please try again.";
      setError(errorMessage);
      toast({
        title: "Login Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-[2rem] shadow-xl border border-gray-100 p-5 sm:p-10 transition-all hover:shadow-red-500/5 mt-4">
        <div className="text-center mb-8">
          <div className="mx-auto h-16 w-16 bg-red-50 rounded-full flex items-center justify-center mb-5">
            <Droplet className="h-8 w-8 text-primary" fill="currentColor" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2 tracking-tight">Welcome Back</h1>
          <p className="text-sm text-gray-500">Sign in to your BloodJunction account</p>
        </div>

        <form onSubmit={loginUser} className="space-y-3">
          {/* Email Field */}
          <div className="space-y-2">
            <Label
              htmlFor="email"
              className="text-sm font-medium text-gray-700"
            >
              Email
            </Label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 group-focus-within:text-primary transition-colors" />
              <Input
                type="email"
                id="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) validateEmail(e.target.value);
                }}
                onBlur={() => validateEmail(email)}
                className={`pl-11 h-12 bg-gray-50 border-gray-200 rounded-xl focus:bg-white transition-all ${emailError ? "border-red-500 focus:border-red-500 ring-red-100" : "focus:border-primary focus:ring-red-100"
                  }`}
                required
              />
            </div>
            {emailError && <p className="text-sm text-red-500">{emailError}</p>}
          </div>

          {/* Password Field */}
          <div className="space-y-2">
            <Label
              htmlFor="password"
              className="text-sm font-medium text-gray-700"
            >
              Password
            </Label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 group-focus-within:text-primary transition-colors" />
              <Input
                type={showPassword ? "text" : "password"}
                id="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError) validatePassword(e.target.value);
                }}
                onBlur={() => validatePassword(password)}
                className={`pl-11 pr-11 h-12 bg-gray-50 border-gray-200 rounded-xl focus:bg-white transition-all ${passwordError ? "border-red-500 focus:border-red-500 ring-red-100" : "focus:border-primary focus:ring-red-100"
                  }`}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {passwordError && (
              <p className="text-sm text-red-500">{passwordError}</p>
            )}
          </div>

          {/* Remember Me and Forgot Password */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="remember"
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                className="border-gray-300 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
              <Label
                htmlFor="remember"
                className="text-sm text-gray-600 cursor-pointer font-medium"
              >
                Remember me
              </Label>
            </div>
            <Link
              href="/login/resetPassword"
              className="text-sm text-primary hover:text-red-700 font-semibold transition-colors"
            >
              Forgot password?
            </Link>
          </div>

          {/* Error Message */}
          {error && (
            <div className="text-center">
              {error === "Login successful" ? (
                <p className="text-sm text-green-600 bg-green-50 p-3 rounded-lg">
                  {error}
                </p>
              ) : (
                <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                  {error}
                </p>
              )}
            </div>
          )}

          {/* Login Button */}
          <div className="pt-4">
            <Button
              type="submit"
              className="w-full bg-primary hover:bg-red-700 text-white font-semibold h-12 rounded-xl shadow-md hover:shadow-lg transition-all"
              disabled={loading}
            >
              {loading ? <Loader className="animate-spin" /> : "Sign In"}
            </Button>
          </div>
        </form>
      </div>
  );
};

export default Login;
