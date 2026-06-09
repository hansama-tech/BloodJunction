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
import { format } from "date-fns";
import { ScrollArea } from "@/components/ui/scroll-area";
import { putModerationStatus } from "@/lib/admin-moderation-client";

const ApproveBloodBank = () => {
  const [pendingBloodBank, setPendingBloodBank] = useState<any>();
  const [approveBloodBank, setApproveBloodBank] = useState<any>();
  const [rejectBloodBank, setRejectBloodBank] = useState<any>();

  const getEventData = async () => {
    try {
      const data = await axios.get("api/bloodbank/status");
      setPendingBloodBank(data.data.PendingBloodBank.reverse());
      setApproveBloodBank(data.data.ApproveBloodBank.reverse());
      setRejectBloodBank(data.data.RejectedBloodBank.reverse());
    } catch (err) {
    }
  };

  const bloodBankApprove = (id: string) =>
    putModerationStatus("/api/bloodbank/status", id, "APPROVED", getEventData, {
      success: "Blood bank approved",
    });

  const bloodBankReject = (id: string) =>
    putModerationStatus("/api/bloodbank/status", id, "REJECTED", getEventData, {
      success: "Blood bank rejected",
    });

  useEffect(() => {
    getEventData();
  }, []);

  return (
    <main>
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="item-1">
          <AccordionTrigger className="text-yellow-500">
            Pending ({pendingBloodBank?.length ?? 0})
          </AccordionTrigger>
          <AccordionContent>
            <div className="mt-2">
              {pendingBloodBank?.map((e: any) => (
                <div
                  key={e.id}
                  className="border relative mb-3 flex flex-col gap-2 box_shadow rounded-sm p-1"
                >
                  <h2 className="text-lg">Title: {e.organization}</h2>
                  {e.email && (
                    <h3 className="text-md">
                      Email: ✉️
                      <Link
                        className="text-blue-500"
                        href={`mailto:${e.email}`}
                      >
                        {" "}
                        {e.email}
                      </Link>
                    </h3>
                  )}
                  <h3 className="text-md">
                    CreateAt: {format(new Date(e.createdAt), "dd-MM-yyyy")}
                  </h3>
                  <div className="absolute right-0 p-2 top-0">
                    <Dialog>
                      <DialogTrigger>👁️👁️</DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <ScrollArea className="h-[80vh] rounded-md border ">
                            <DialogDescription>
                              <div className="border  gap-5 p-4 box_shadow ">
                                <div className="w-full flex justify-center min-w-1/4 h-full">
                                  <Image
                                    className="w-[100%] h-full"
                                    src={whyBlood}
                                    alt=""
                                  />
                                </div>
                                <div className="flex flex-col gap-3">
                                  <h1 className="text-2xl  text-red-600 font-bold">
                                    {e.organization}
                                  </h1>
                                  <h2 className="text-xl">
                                    Status:{" "}
                                    <span className="text-green-700">
                                      {e.status}
                                    </span>
                                  </h2>
                                  <h3 className="text-lg">📍{e.address}</h3>
                                  <div className="text-lg">
                                    <span className="ml-4">{e.city}</span>,{" "}
                                    <span>{e.district}</span>,{" "}
                                    <span>{e.state}</span>,{" "}
                                    <span>{e.pincode}</span>
                                  </div>
                                  <div className="text-lg">
                                    ☎️<span> {e.mobileNo}</span>
                                    {e.altMobileNo && (
                                      <span>, {e.altMobileNo}</span>
                                    )}
                                  </div>
                                  {e.email && (
                                    <h2 className="text-lg">
                                      ✉️
                                      <Link
                                        className="text-blue-500"
                                        href={`mailto:${e.email}`}
                                      >
                                        {" "}
                                        {e.email}
                                      </Link>
                                    </h2>
                                  )}

                                  {/* {e.website && (
                                    <Link
                                      href={"montu.bio"}
                                      className="text-blue-600"
                                    >
                                      🌐 {e.website}
                                    </Link>
                                  )} */}

                                  {e.serviceTime && (
                                    <h2 className="text-lg">
                                      ⌛️Service Time:{" "}
                                      <span>{e.serviceTime}</span>
                                    </h2>
                                  )}
                                  
                                  {e.licenseDocUrl && (
                                    <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                                      <h3 className="text-md font-bold mb-2">Registration License Document</h3>
                                      <Link
                                        href={e.licenseDocUrl}
                                        target="_blank"
                                        className="inline-block bg-primary text-white px-4 py-2 rounded-md hover:bg-red-700 font-semibold"
                                      >
                                        View License Document
                                      </Link>
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="py-5 flex justify-evenly">
                                <Button
                                  variant={"destructive"}
                                  onClick={() => {
                                    bloodBankReject(e.id);
                                  }}
                                >
                                  Reject
                                </Button>
                                <Button
                                  className="bg-green-600 text-white hover:text-black"
                                  variant={"secondary"}
                                  onClick={() => {
                                    bloodBankApprove(e.id);
                                  }}
                                >
                                  Approve
                                </Button>
                              </div>
                            </DialogDescription>
                          </ScrollArea>
                        </DialogHeader>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-2">
          <AccordionTrigger className="text-green-500">
            Approve
          </AccordionTrigger>
          <AccordionContent>
            <div className="mt-2">
              {approveBloodBank?.map((e: any) => (
                <div
                  key={e.id}
                  className="border relative mb-3 flex flex-col gap-2 box_shadow rounded-sm p-1"
                >
                  <h2 className="text-lg">Title: {e.title}</h2>
                  <h3 className="text-md">Auther: {e.author}</h3>
                  <h3 className="text-md">
                    CreateAt: {format(new Date(e.createdAt), "dd-MM-yyyy")}
                  </h3>
                  <div className="absolute right-0 p-2 top-0">
                    <Dialog>
                      <DialogTrigger>👁️👁️</DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <ScrollArea className="h-[80vh] rounded-md border ">
                            <DialogDescription>
                              <div className="border  gap-5 p-4 box_shadow ">
                                <div className="w-full flex justify-center min-w-1/4 h-full">
                                  <Image
                                    className="w-[100%] h-full"
                                    src={whyBlood}
                                    alt=""
                                  />
                                </div>
                                <div className="flex flex-col gap-3">
                                  <h1 className="text-2xl  text-red-600 font-bold">
                                    {e.organization}
                                  </h1>
                                  <h2 className="text-xl">
                                    Status:{" "}
                                    <span className="text-green-700">
                                      {e.status}
                                    </span>
                                  </h2>
                                  <h3 className="text-lg">📍{e.address}</h3>
                                  <div className="text-lg">
                                    <span className="ml-4">{e.city}</span>,{" "}
                                    <span>{e.district}</span>,{" "}
                                    <span>{e.state}</span>,{" "}
                                    <span>{e.pincode}</span>
                                  </div>
                                  <div className="text-lg">
                                    ☎️<span> {e.mobileNo}</span>
                                    {e.altMobileNo && (
                                      <span>, {e.altMobileNo}</span>
                                    )}
                                  </div>
                                  {e.email && (
                                    <h2 className="text-lg">
                                      ✉️
                                      <Link
                                        className="text-blue-500"
                                        href={`mailto:${e.email}`}
                                      >
                                        {" "}
                                        {e.email}
                                      </Link>
                                    </h2>
                                  )}

                                  {/* {e.website && (
                                    <Link
                                      href={"montu.bio"}
                                      className="text-blue-600"
                                    >
                                      🌐 {e.website}
                                    </Link>
                                  )} */}

                                  {e.serviceTime && (
                                    <h2 className="text-lg">
                                      ⌛️Service Time:{" "}
                                      <span>{e.serviceTime}</span>
                                    </h2>
                                  )}
                                  
                                  {e.licenseDocUrl && (
                                    <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                                      <h3 className="text-md font-bold mb-2">Registration License Document</h3>
                                      <Link
                                        href={e.licenseDocUrl}
                                        target="_blank"
                                        className="inline-block bg-primary text-white px-4 py-2 rounded-md hover:bg-red-700 font-semibold"
                                      >
                                        View License Document
                                      </Link>
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="py-5 flex justify-end">
                                <Button
                                  variant={"destructive"}
                                  onClick={() => {
                                    bloodBankReject(e.id);
                                  }}
                                >
                                  Reject
                                </Button>
                              </div>
                            </DialogDescription>
                          </ScrollArea>
                        </DialogHeader>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-3">
          <AccordionTrigger className="text-red-600">Rejected</AccordionTrigger>
          <AccordionContent>
            {rejectBloodBank ? (
              <div className="mt-2">
                {rejectBloodBank?.map((e: any) => (
                  <div
                    key={e.id}
                    className="border relative mb-3 flex flex-col gap-2 box_shadow rounded-sm p-1"
                  >
                    <h2 className="text-lg">Title: {e.title}</h2>
                    <h3 className="text-md">Auther: {e.author}</h3>
                    <h3 className="text-md">
                      CreateAt: {format(new Date(e.createdAt), "dd-MM-yyyy")}
                    </h3>
                    <div className="absolute right-0 p-2 top-0">
                      <Dialog>
                        <DialogTrigger>👁️👁️</DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <ScrollArea className="h-[80vh] rounded-md border ">
                              <DialogDescription>
                                <div className="border  gap-5 p-4 box_shadow ">
                                  <div className="w-full flex justify-center min-w-1/4 h-full">
                                    <Image
                                      className="w-[100%] h-full"
                                      src={whyBlood}
                                      alt=""
                                    />
                                  </div>
                                  <div className="flex flex-col gap-3">
                                    <h1 className="text-2xl text-red-600 font-bold">
                                      {e.organization}
                                    </h1>
                                    <h2 className="text-xl">
                                      Status:{" "}
                                      <span className="text-green-700">
                                        {e.status}
                                      </span>
                                    </h2>
                                    <h3 className="text-lg">📍{e.address}</h3>
                                    <div className="text-lg">
                                      <span className="ml-4">{e.city}</span>,{" "}
                                      <span>{e.district}</span>,{" "}
                                      <span>{e.state}</span>,{" "}
                                      <span>{e.pincode}</span>
                                    </div>
                                    <div className="text-lg">
                                      ☎️<span> {e.mobileNo}</span>
                                      {e.altMobileNo && (
                                        <span>, {e.altMobileNo}</span>
                                      )}
                                    </div>
                                    {e.email && (
                                      <h2 className="text-lg">
                                        ✉️
                                        <Link
                                          className="text-blue-500"
                                          href={`mailto:${e.email}`}
                                        >
                                          {" "}
                                          {e.email}
                                        </Link>
                                      </h2>
                                    )}

                                    {/* {e.website && (
                                      <Link
                                        href={"montu.bio"}
                                        className="text-blue-600"
                                      >
                                        🌐 {e.website}
                                      </Link>
                                    )} */}

                                    {e.serviceTime && (
                                      <h2 className="text-lg">
                                        ⌛️Service Time:{" "}
                                        <span>{e.serviceTime}</span>
                                      </h2>
                                    )}
                                  </div>
                                </div>
                                <div className="py-5 flex justify-end">
                                  <Button
                                    className="bg-green-600 text-white hover:text-black"
                                    variant={"secondary"}
                                    onClick={() => {
                                      bloodBankApprove(e.id);
                                    }}
                                  >
                                    Approve
                                  </Button>
                                </div>
                              </DialogDescription>
                            </ScrollArea>
                          </DialogHeader>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border box_shadow p-5 w-full text-center">
                Not any Rejected BloodBank
              </div>
            )}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </main>
  );
};

export default ApproveBloodBank;
