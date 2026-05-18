import React, { Suspense } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Login from "@/components/custom/Login";
import Register from "@/components/custom/Register";

const LoginAuth = () => {
  return (
    <main className="min-h-[80vh] md:min-h-[89vh] mb-10 md:mb-20 px-4">
      <div className="flex items-center justify-center">
        <Tabs defaultValue="login" className="w-full max-w-[400px] mt-10 md:mt-20">
          <TabsList className="flex justify-center">
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="register">Register</TabsTrigger>
          </TabsList>
          <TabsContent value="login" className="rounded-lg">
            <Suspense fallback={null}>
              <Login />
            </Suspense>
          </TabsContent>
          <TabsContent value="register" className=" rounded-lg">
            <Register />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
};

export default LoginAuth;
