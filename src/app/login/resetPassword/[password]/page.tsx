"use client";
import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useParams } from "next/navigation";
import axios from "axios";
import { toast } from "@/components/ui/use-toast";
// import Loader from "@/components/costom/loader";
import { ShieldAlert } from "lucide-react";
import CustomLoader from "@/components/costom/loader";


const ResetPass = () => {
  const [password, setPassword] = useState("");
  const [comPassword, SetComPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [tokanLoding, setTokanLoding] = useState(true);
  const [error, setError] = useState("");
  const [tokanStatus, setTokanDStatus] = useState("");

  const qs = useParams();
  const tokanId = qs.password;

  const deleteTokan = async () => {
    try {
      const updateTokan = await axios.put(`/api/user/delete_tokan`, {
        passResToken: tokanId,
        emptyTokan: "",
      });
    } catch (err) {
      toast({ description: "Error", variant: "destructive" });
      console.log(err);
    }
  };

  const resetPassword = async () => {
    setError("");
    if (password && comPassword) {
      if (tokanId) {
        setLoading(true);
        try {
          const updateTokan = await axios.put(`/api/user/upadete_password`, {
            passResToken: tokanId,
            password: password,
          });
          toast({
            description: "✅ password reset succesfully",
            variant: "default",
          });
          await deleteTokan();
          setPassword("");
          SetComPassword("");
        } catch (err) {
          toast({ description: "Something wrong", variant: "destructive" });
          console.log(err);
        } finally {
          setLoading(false);
        }
      }
    } else {
      setError("please Enter password");
    }
  };

  useEffect(() => {
    const tokanId = qs.password;
    const loginUser = async () => {
      setTokanLoding(true);
      try {
        const response = await axios.post("/api/user/reset_tokan", {
          tokanId,
        });
        setError(response.data.message);
        console.log("Registration response:", response.data);
        setTokanDStatus(response.data.status);
        setPassword("")
        SetComPassword("")
      } catch (err) {
        console.log(err);
      } finally {
        setTokanLoding(false);
      }
    };
    loginUser();
  }, []);

  return (
    <main className="min-h-[80vh] md:min-h-[89vh] flex justify-center items-center ">
      {tokanLoding ? (
        <div className="h-full flex items-center justify-center py-20">
          <CustomLoader size={64} text="Verifying Token..." />
        </div>
      ) : (
        <>
          {tokanStatus === "expired" ? (
            <div className=" p-10 rounded-sm w-fit h-fit box_shadow">
              <div className="w-full text-center flex justify-center ">
                {" "}
                <ShieldAlert className="text-red-600 size-10" />
              </div>
              <h1 className="text-xl items-center w-full text-center mt-5">
                Your password reset token has expired.
              </h1>
              <div className="mt-10 flex flex-col gap-5">
                <p className="text-center">
                  The link you followed may be broken, or the page may have been
                  removed. <br />{" "}
                  <Link
                    href={"http://bloodjunction.vercel.app/login/resetPassword"}
                    className="text-blue-600"
                  >
                    Resend reset token.
                  </Link>
                </p>
              </div>
            </div>
          ) : (
            <div className=" p-10 rounded-sm w-fit h-fit box_shadow">
              <h1 className=" text-xl items-center w-full text-center">
                Reset your password
              </h1>
              <div className="mt-10 flex flex-col gap-5">
                <div className="grid w-full  items-center gap-1.5">
                  <Label htmlFor="email">Password</Label>
                  <Input
                    type="password"
                    placeholder="Enter password"
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full min-w-[300px] box_shadow"
                  />
                </div>
                <div className="grid w-full items-center gap-1.5">
                  <Label htmlFor="email">Conform Password</Label>
                  <Input
                    type="password"
                    placeholder="Enter conform password"
                    onChange={(e) => SetComPassword(e.target.value)}
                    required
                    className="w-full min-w-[300px] box_shadow"
                  />
                </div>
                <Button
                  disabled={password != comPassword}
                  type="submit"
                  onClick={resetPassword}
                >
                  {loading ? <CustomLoader size={20} className="text-white" /> : "Reset Password"}
                </Button>
                <div className="text-center">
                  {password != comPassword ? (
                    <p className="text-sm text-red-500 ">
                      password not match
                    </p>
                  ) : (
                    <p className="text-sm text-red-500 ">
                      {password === comPassword ? (
                        ""
                      ) : (
                        <p className="text-sm text-red-500 ">
                          {error}
                        </p>
                      )}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </main>
  );
};

export default ResetPass;
