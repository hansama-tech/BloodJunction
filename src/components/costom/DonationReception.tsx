"use client";
import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "../ui/button";
import DonationReceptionData from "../apis/bloodDonationReception";

const DonationReception = () => {
  const [bloodgroup, setBloodgroup] = useState("");
  const [donate, setDonate] = useState<any>(["- - -"]);
  const [reception, setReception] = useState<any>(["- - -"]);
  console.log(bloodgroup);

  const getFilterData = (Bloodgroup: any) => {
    const filtered = DonationReceptionData.filter(
      (e) => e.bloodgroup === bloodgroup
    );
    // setfilteredData(filtered);
    setDonate(filtered[0].donate);
    setReception(filtered[0].receive);
  };

  // console.log(filteredData[0].receive);

  return (
    <main>
      <Dialog>
        <DialogTrigger className="w-full">
          <div className="w-full box_shadow text-center bg-red-600 text-white p-2 rounded-lg text-xl mt-5 cursor-pointer">
            blood donation and reception
          </div>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>check blood donation and reception</DialogTitle>
            <DialogDescription>
              <div className="mt-4 grid gap-5">
                <div className=" flex gap-2 items-end">
                  <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Label htmlFor="email">BloodGroup</Label>
                    <Select
                      onValueChange={(value: any) => {
                        setBloodgroup(value);
                      }}
                    >
                      <SelectTrigger className=" outline-none focus:outline-none">
                        <SelectValue
                          placeholder="Select Blood Group"
                          className="outline-none focus:outline-none"
                        />
                      </SelectTrigger>
                      <SelectContent className="outline-none focus:outline-none">
                        {DonationReceptionData.map((e) => (
                          <SelectItem key={e.bloodgroup}  value={e.bloodgroup}>
                            {e.bloodgroup}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    className=""
                    onClick={() => getFilterData(bloodgroup)}
                  >
                    Search
                  </Button>
                </div>
                <div className="grid w-full  items-center gap-1.5">
                  <Label htmlFor="email">Donation BloodGroup</Label>
                  {donate !== null ? (
                    <div className="border rounded-md p-2  w-full space-x-3">
                      {donate.map((e: any) => (
                        <span key={e}  className="text-black font-bold">
                          {e}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="border rounded-md p-2  w-full">
                      <span className="text-black font-bold">- - -</span>
                    </div>
                  )}
                </div>

                <div className="grid w-full  items-center gap-1.5">
                  <Label htmlFor="email">Reception BloodGroup</Label>
                  <div className="border rounded-md p-2 space-x-3">
                    {reception?.map((e: any) => (
                      <span key={e} className="text-black font-bold">{e} </span>
                    ))}
                  </div>
                </div>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </main>
  );
};

export default DonationReception;
