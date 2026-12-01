"use client";
import { usePublicText } from "@/lib/public-page-text";

import React, { Suspense, useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import LiveBloodRequired from "./LiveBloodRequired";
import LiveDonar from "./LiveDonar";
import { useSearchParams } from "next/navigation";

const LiveRequestDonarContent = () => {
  const uiText = usePublicText();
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
      className="bj-card"
    >
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="bj-section-title">{activeTab === "Request" ? uiText("Open blood requests") : uiText("Recently joined donors")}</h2>
          <TabsList className="h-9" aria-label={uiText("Live directory")}>
            <TabsTrigger value="Request">{uiText("Requests")}</TabsTrigger>
            <TabsTrigger value="Donar">{uiText("Donors")}</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="Request" className="mt-2 max-h-[min(28rem,60dvh)] overflow-y-auto">
          <Suspense fallback={<p role="status" className="text-sm text-slate-600">{uiText("Loading requests…")}</p>}>
            <LiveBloodRequired />
          </Suspense>
        </TabsContent>
        <TabsContent value="Donar" className="mt-2 max-h-[min(28rem,60dvh)] overflow-y-auto">
          <LiveDonar />
        </TabsContent>
      </Tabs>
    </div>
  );
};

const LiveRequestDonar = () => {
  const uiText = usePublicText();
  return (
    <Suspense fallback={<p role="status" className="bj-card text-sm text-slate-600">{uiText("Loading blood requests…")}</p>}>
      <LiveRequestDonarContent />
    </Suspense>
  );
};

export default LiveRequestDonar;
