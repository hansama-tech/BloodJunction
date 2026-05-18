"use client";
import React, { useEffect, useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import whyBlood from "../../assets/whyBlood.jpg";
import axios from "axios";
import Image from "next/image";
import { Button } from "../ui/button";
import Link from "next/link";
import { toast } from "../ui/use-toast";
import { format } from "date-fns";

const ManageBloodRequest = () => {
  const [bloodRequest, setBloodRequest] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);

  const getBloodRequestData = async () => {
    setLoading(true);
    try {
      const data = await axios.get("/api/admin/bloodrequest?scope=open");
      setBloodRequest((data.data.bloodRequestData || []).reverse());
    } catch (err: unknown) {
      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      toast({
        description:
          status === 401
            ? "Admin login required. Open /admin and sign in again."
            : "Could not load blood requests",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const runAction = async (id: string, action: "FULFILL" | "CANCEL") => {
    setActionId(id);
    try {
      await axios.patch("/api/admin/bloodrequest", { id, action });
      toast({
        description: action === "FULFILL" ? "Request marked fulfilled" : "Request cancelled",
      });
      await getBloodRequestData();
    } catch (err: unknown) {
      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      toast({
        description: status === 401 ? "Admin login required" : "Update failed",
        variant: "destructive",
      });
    } finally {
      setActionId(null);
    }
  };

  useEffect(() => {
    getBloodRequestData();
  }, []);

  return (
    <main>
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="item-1">
          <AccordionTrigger className="text-yellow-500">
            Open requests ({bloodRequest.length})
            {loading ? " — loading…" : ""}
          </AccordionTrigger>
          <AccordionContent>
            <div className="mt-2">
              {bloodRequest.length === 0 && !loading ? (
                <p className="text-sm text-gray-500 py-4 text-center">No open urgent requests.</p>
              ) : null}
              {bloodRequest.map((e: any) => (
                <div key={e.id} className="border relative mb-3 flex flex-col gap-2 box_shadow rounded-sm p-1">
                  <h2 className="text-lg">Patient: {e.patientName}</h2>
                  <h3 className="text-md">Blood group: {e.bloodGroup}</h3>
                  <h3 className="text-md">Doctor: {e.DoctorName}</h3>
                  <h3 className="text-md">Created: {format(new Date(e.createdAt), "dd-MM-yyyy")}</h3>
                  <div className="absolute right-0 p-2 top-0">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>{e.patientName}</DialogTitle>
                          <DialogDescription asChild>
                            <div>
                            <div className="border gap-5 p-4 box_shadow">
                              <div className="w-full flex justify-center min-w-1/4 h-full">
                                <Image className="w-[100%] h-full" src={whyBlood} alt="" />
                              </div>
                              <div className="flex flex-col gap-3">
                                <h2 className="text-lg">Doctor: {e.DoctorName}</h2>
                                <h2 className="text-lg">Quantity: {e.bloodQuantity}</h2>
                                <h3 className="text-lg">📍{e.hospitalAddress}</h3>
                                <div className="text-lg">
                                  {e.city}, {e.district}, {e.state} {e.pincode}
                                </div>
                                <div className="text-lg">
                                  ☎️ {e.mobileNo}
                                  {e.email && (
                                    <Link className="text-blue-500 ml-2" href={`mailto:${e.email}`}>
                                      {e.email}
                                    </Link>
                                  )}
                                </div>
                                <h2 className="text-lg">Need date: {e.needDate}</h2>
                                <h2 className="text-lg">Priority: {e.priorityType}</h2>
                                {e.message && <p className="text-lg">Message: {e.message}</p>}
                              </div>
                            </div>
                            <div className="py-5 flex justify-end gap-2">
                              <Button
                                variant="destructive"
                                disabled={actionId === e.id}
                                onClick={() => runAction(e.id, "CANCEL")}
                              >
                                Cancel request
                              </Button>
                              <Button
                                className="bg-green-600 text-white hover:bg-green-700"
                                disabled={actionId === e.id}
                                onClick={() => runAction(e.id, "FULFILL")}
                              >
                                Mark fulfilled
                              </Button>
                            </div>
                            </div>
                          </DialogDescription>
                        </DialogHeader>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </main>
  );
};

export default ManageBloodRequest;
