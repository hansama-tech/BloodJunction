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
import { ScrollArea } from "@/components/ui/scroll-area";

const ApproveBlog = () => {
  const [pendingBlogs, setPendingBlogs] = useState<any>();
  const [approveBlogs, setApproveBlogs] = useState<any>();
  const [rejectBlogs, setRejectBlogs] = useState<any>();

  const getEventData = async () => {
    try {
      const data = await axios.get("api/blogs/status");
      setPendingBlogs(data.data.PendingBlog.reverse());
      setApproveBlogs(data.data.ApproveBlog.reverse());
      setRejectBlogs(data.data.RejectedBlog.reverse());
    } catch (err) {
      console.log(err);
    }
  };

  const blogApprove = async (id: any) => {
    axios
      .put("/api/blogs/status", {
        id: id,
        status: "APPROVED",
      })
      .then((res) => {
        toast({
          description: "Blog Approve successfully",
          variant: "default",
        });
        window.location.reload();
      })
      .catch(() => {
        toast({ description: "Error", variant: "destructive" });
      });
    window.location.reload();
  };
  const blogReject = async (id: any) => {
    axios
      .put("/api/blogs/status", {
        id: id,
        status: "REJECTED",
      })
      .then((res) => {
        toast({
          description: "Blog Reject successfully",
          variant: "default",
        });
        window.location.reload();
      })
      .catch(() => {
        toast({ description: "Error", variant: "destructive" });
      });
    window.location.reload();
  };

  useEffect(() => {
    getEventData();
  }, []);

  return (
    <main>
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="item-1">
          <AccordionTrigger className="text-yellow-500">
            Pendding
          </AccordionTrigger>
          <AccordionContent>
            <div className="mt-2">
              {pendingBlogs?.map((e: any) => (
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
                                    {e.title}
                                  </h1>
                                  <h2 className="text-xl">
                                    Status:{" "}
                                    <span className="text-green-700">
                                      {e.status}
                                    </span>
                                  </h2>
                                  <h3 className="text-lg">{e.author}</h3>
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
                                    Blog Added Date:{" "}
                                    {format(
                                      new Date(e.createdAt),
                                      "yyyy-MM-dd"
                                    )}
                                  </h2>
                                  <p className="tetx-md">{e.description}</p>
                                </div>
                              </div>
                              <div className="py-5 flex justify-evenly">
                                <Button
                                  variant={"destructive"}
                                  onClick={() => {
                                    blogReject(e.id);
                                  }}
                                >
                                  Reject
                                </Button>
                                <Button
                                  className="bg-green-600 text-white hover:text-black"
                                  variant={"secondary"}
                                  onClick={() => {
                                    blogApprove(e.id);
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
              {approveBlogs?.map((e: any) => (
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
                                    {e.title}
                                  </h1>
                                  <h2 className="text-xl">
                                    Status:{" "}
                                    <span className="text-green-700">
                                      {e.status}
                                    </span>
                                  </h2>
                                  <h3 className="text-lg">{e.author}</h3>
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
                                    Blog Added Date:{" "}
                                    {format(
                                      new Date(e.createdAt),
                                      "dd-MM-yyyy"
                                    )}
                                  </h2>
                                  <p className="tetx-md">{e.description}</p>
                                </div>
                              </div>
                              <div className="py-5 flex justify-end">
                                <Button
                                  variant={"destructive"}
                                  onClick={() => {
                                    blogReject(e.id);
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
            {rejectBlogs ? (
              <div className="mt-2">
                {rejectBlogs?.map((e: any) => (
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
                                      {e.title}
                                    </h1>
                                    <h2 className="text-xl">
                                      Status:{" "}
                                      <span className="text-green-700">
                                        {e.status}
                                      </span>
                                    </h2>
                                    <h3 className="text-lg">{e.author}</h3>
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
                                      Blog Added Date:{" "}
                                      {format(
                                        new Date(e.createdAt),
                                        "dd-MM-yyyy"
                                      )}
                                    </h2>
                                    <p className="tetx-md">{e.description}</p>
                                  </div>
                                </div>
                                <div className="py-5 flex justify-end">
                                  <Button
                                    className="bg-green-600 text-white hover:text-black"
                                    variant={"secondary"}
                                    onClick={() => {
                                      blogApprove(e.id);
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
                Not any Rejected event
              </div>
            )}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </main>
  );
};

export default ApproveBlog;
