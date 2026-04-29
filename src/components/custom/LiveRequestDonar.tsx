import React, { Suspense, useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import LiveBloodRequired from "./LiveBloodRequired";
import LiveDonar from "./LiveDonar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSearchParams } from "next/navigation";

const LiveRequestDonarContent = () => {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState("Donar");

  useEffect(() => {
    if (searchParams.get("requestId")) {
      setActiveTab("Request");
    }
  }, [searchParams]);

  return (
    <>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full p-0 rounded-none m-0 h-fit">
          <TabsTrigger
            className="w-full py-2 bg-white text-red-600 data-[state=active]:bg-red-600 rounded-none data-[state=active]:text-white "
            value="Donar"
          >
            Donar
          </TabsTrigger>
          <TabsTrigger
            className="w-full rounded-none py-2 bg-white text-red-600 data-[state=active]:bg-red-600  data-[state=active]:text-white "
            value="Request"
          >
            Request
          </TabsTrigger>
        </TabsList>
        <TabsContent value="Request" className="mt-1">
          <div>
            <h1 className="bg-red-600 text-white font-bold px-4 py-2 mb-2 rounded-md">
              Required Blood Patient
            </h1>
            <div className="flex">
              <ScrollArea className="max-h-[80vh] w-full rounded-md border p-2 md:p-4">
                <Suspense fallback={<div className="p-4 text-center text-gray-500">Loading requests...</div>}>
                  <LiveBloodRequired />
                </Suspense>
              </ScrollArea>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="Donar" className="mt-1">
          <div>
            <h1 className="bg-red-600 text-white font-bold px-4 py-2 mb-2 rounded-md">
              Recently joined Donors
            </h1>
            <div className="flex">
              <ScrollArea className="max-h-[80vh] w-full rounded-md border p-2 md:p-4">
                <LiveDonar />
              </ScrollArea>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </>
  );
};

const LiveRequestDonar = () => {
  return (
    <Suspense fallback={<div className="p-4 text-center text-gray-500">Loading...</div>}>
      <LiveRequestDonarContent />
    </Suspense>
  );
};

export default LiveRequestDonar;
