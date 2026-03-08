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

const ManageContact = () => {
  const [contactData, setContactData] = useState<any>();

  const getContactData = async () => {
    try {
      const data = await axios.get("/api/contact");
      setContactData(data.data.contactData.reverse());
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    getContactData();
  }, []);

  return (
    <main>
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="item-1">
          <AccordionTrigger className="text-yellow-500">show</AccordionTrigger>
          <AccordionContent>
            <div className="mt-2">
              {contactData?.map((e: any) => (
                <div
                  key={e.id}
                  className="border relative mb-3 flex flex-col gap-2 box_shadow rounded-sm p-1"
                >
                  <h2 className="text-lg">Massager: {e.name}</h2>
                  <h3 className="text-md">
                    Email:{" "}
                    <Link className="text-blue-500" href={`mailto:${e.email}`}>
                      {" "}
                      {e.email}
                    </Link>
                  </h3>
                  <h3 className="text-md">Subject: {e.subject}</h3>
                  <h2 className="">
                    Donation Add Date:{" "}
                    {format(new Date(e.createdAt), "dd-MM-yyyy")}
                  </h2>
                  <div className="absolute right-0 p-2 top-0">
                    <Dialog>
                      <DialogTrigger>👁️👁️</DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          {/* <DialogTitle>Are you absolutely sure?</DialogTitle> */}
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
                                <h1 className="text-xl  text-red-600 font-bold">
                                  {e.name}
                                </h1>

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

                                <h2 className="text-lg">
                                  Subject: {e.subject}
                                </h2>
                                <p className="text-lg">Massage: {e.message}</p>
                                <h2 className="text-lg">
                                  Donation Add Date:{" "}
                                  {format(new Date(e.createdAt), "dd-MM-yyyy")}
                                </h2>
                              </div>
                            </div>
                            <div className="py-5 flex justify-end">
                              <Button
                                variant={"destructive"}
                                // onClick={() => {
                                //   blogReject(e.id);
                                // }}
                              >
                                Delete
                              </Button>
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

export default ManageContact;
