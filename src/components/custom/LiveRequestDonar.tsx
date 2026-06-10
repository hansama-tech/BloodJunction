import React, { Suspense, useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import LiveBloodRequired from "./LiveBloodRequired";
import LiveDonar from "./LiveDonar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSearchParams } from "next/navigation";

const LiveRequestDonarContent = () => {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState("Request");
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEndHandler = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe && activeTab === "Request") {
      setActiveTab("Donar");
    }
    if (isRightSwipe && activeTab === "Donar") {
      setActiveTab("Request");
    }
  };

  useEffect(() => {
    if (searchParams.get("requestId")) {
      setActiveTab("Request");
    }
  }, [searchParams]);

  return (
    <div
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEndHandler}
      className="w-full h-full"
    >
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full p-0 rounded-none m-0 h-fit flex">
          <TabsTrigger
            className="flex-1 py-3 bg-gray-100 text-gray-600 data-[state=active]:bg-primary rounded-tl-xl data-[state=active]:text-white font-semibold transition-all"
            value="Request"
          >
            Request
          </TabsTrigger>
          <TabsTrigger
            className="flex-1 py-3 bg-gray-100 text-gray-600 data-[state=active]:bg-primary rounded-tr-xl data-[state=active]:text-white font-semibold transition-all"
            value="Donar"
          >
            Donor
          </TabsTrigger>
        </TabsList>
        <div className="bg-white rounded-b-xl border border-t-0 border-gray-100 overflow-hidden shadow-sm">
          <TabsContent value="Request" className="mt-0 focus-visible:outline-none">
            <div className="p-4 bg-primary/5 border-b border-primary/10">
              <h2 className="text-primary font-bold text-lg flex items-center gap-2">
                Required Blood Patient
              </h2>
            </div>
            <div className="flex">
              <ScrollArea className="max-h-[60vh] lg:max-h-[80vh] w-full p-2 md:p-4">
                <Suspense fallback={<div className="p-4 text-center text-gray-500">Loading requests...</div>}>
                  <LiveBloodRequired />
                </Suspense>
              </ScrollArea>
            </div>
          </TabsContent>
          <TabsContent value="Donar" className="mt-0 focus-visible:outline-none">
            <div className="p-4 bg-primary/5 border-b border-primary/10">
              <h2 className="text-primary font-bold text-lg flex items-center gap-2">
                Recently joined Donors
              </h2>
            </div>
            <div className="flex">
              <ScrollArea className="max-h-[60vh] lg:max-h-[80vh] w-full p-2 md:p-4">
                <LiveDonar />
              </ScrollArea>
            </div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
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
