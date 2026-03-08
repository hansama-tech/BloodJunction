import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import LiveBloodRequired from "./LiveBloodRequired";
import LiveDonar from "./LiveDonar";
import { ScrollArea } from "@/components/ui/scroll-area";

const LiveRequestDonar = () => {
  return (
    <>
      <Tabs defaultValue="Donar" className="w-full">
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
            <h1 className="bg-red-600 text-white font-bold  p-1 mb-2">
              Required Blood Patient
            </h1>
            <div className="flex">
              <ScrollArea className="max-h-[80vh] w-full rounded-md border px-4 py-2 lg:px-0">
                <LiveBloodRequired />
              </ScrollArea>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="Donar" className="mt-1">
          <div>
            <h1 className="bg-red-600 text-white font-bold  p-1  mb-2">
              Recently join Donar
            </h1>
            <div className="flex">
              <ScrollArea className="max-h-[80vh] w-full rounded-md border px-4 py-2 lg:px-0">
                <LiveDonar />
              </ScrollArea>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </>
  );
};

export default LiveRequestDonar;
