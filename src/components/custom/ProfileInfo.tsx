import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "../ui/button";
import { toast } from "../ui/use-toast";
import axios from "axios";
import { bearerAuthHeaders } from "@/lib/client-auth";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader } from "lucide-react";

const ProfileInfo = (props: any) => {
  const bloodcat = ["A-", "A+", "AB-", "AB+", "B-", "B+", "O-", "O+"];
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState(props.fullName);
  const [propsData, setPropsData] = useState(props)
  const [username, setUsername] = useState(props.userName);
  const [email, setEmail] = useState("hello@montu.bio");
  const [bloodType, setBloodType] = useState(props.bloodType);

  useEffect(() => {
    setName(props.fullName);
    setUsername(props.userName);
    setEmail(props.email);
    setBloodType(props.bloodType);
  }, [props])

  const handleApprove = () => {
    if (!name || !username) {
      toast({
        description: "Select The Category",
        variant: "destructive",
      });
      return;
    }
    const headers = bearerAuthHeaders();
    if (!headers) {
      toast({ description: "Please sign in again", variant: "destructive" });
      return;
    }
    axios
      .put(
        "/api/user/register",
        {
          id: props.id,
          fullName: name,
          userName: username,
          bloodType: bloodType,
        },
        { headers }
      )
      .then((res) => {
        toast({ description: "update User information" });
        window.location.reload();
      })
      .catch(() => {
        toast({ description: "Error", variant: "destructive" });
      });
    window.location.reload();
  };

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Profile Information</h2>
        {!edit && (
          <Button
            variant="outline"
            className="text-primary border-primary/20 hover:bg-red-50 font-semibold"
            onClick={() => setEdit(true)}
          >
            Edit Profile
          </Button>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
        {/* Name Field */}
        <div className="bg-gray-50/50 rounded-2xl p-5 border border-gray-100">
          <Label htmlFor="name" className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
            Full Name
          </Label>
          {edit ? (
            <Input
              type="text"
              id="name"
              value={name}
              className="bg-white border-gray-200 mt-2 h-12 text-lg focus-visible:ring-primary shadow-sm"
              placeholder="Enter Name"
              onChange={(e) => setName(e.target.value)}
            />
          ) : (
            <div className="text-xl font-medium text-gray-900 mt-1">
              {!name ? <Loader className="animate-spin text-primary w-5 h-5" /> : name}
            </div>
          )}
        </div>

        {/* Username Field */}
        <div className="bg-gray-50/50 rounded-2xl p-5 border border-gray-100">
          <Label htmlFor="username" className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
            Username
          </Label>
          {edit ? (
            <Input
              type="text"
              id="username"
              value={username}
              className="bg-white border-gray-200 mt-2 h-12 text-lg focus-visible:ring-primary shadow-sm"
              placeholder="Username"
              onChange={(e) => setUsername(e.target.value)}
            />
          ) : (
            <div className="text-xl font-medium text-gray-900 mt-1">
              {!username ? <Loader className="animate-spin text-primary w-5 h-5" /> : `@${username}`}
            </div>
          )}
        </div>

        {/* Email Field */}
        <div className="bg-gray-50/50 rounded-2xl p-5 border border-gray-100">
          <Label htmlFor="email" className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
            Email Address
          </Label>
          <div className="text-xl font-medium text-gray-900 mt-1">
            {!email ? <Loader className="animate-spin text-primary w-5 h-5" /> : email}
          </div>
        </div>

        {/* Blood Type Field */}
        <div className="bg-gray-50/50 rounded-2xl p-5 border border-gray-100">
          <Label htmlFor="bloodType" className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
            Blood Type
          </Label>
          {edit ? (
            <div className="mt-2">
              <Select onValueChange={(value: any) => setBloodType(value)} defaultValue={bloodType}>
                <SelectTrigger className="w-full bg-white border-gray-200 h-12 text-lg focus:ring-primary shadow-sm">
                  <SelectValue placeholder="Select Blood Group" />
                </SelectTrigger>
                <SelectContent>
                  {bloodcat.map((x) => (
                    <SelectItem key={x} value={x}>
                      {x}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <div className="text-xl font-bold text-primary mt-1 flex items-center gap-2">
              {!bloodType ? <Loader className="animate-spin text-primary w-5 h-5" /> : (
                <span className="bg-red-100 px-3 py-1 rounded-lg">{bloodType}</span>
              )}
            </div>
          )}
        </div>
      </div>
      {edit && (
        <div className="mt-8 flex gap-4">
          <Button
            size="lg"
            className="rounded-full px-8 font-semibold shadow-md"
            onClick={handleApprove}
          >
            Save Changes
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="rounded-full px-8 font-semibold"
            onClick={() => setEdit(false)}
          >
            Cancel
          </Button>
        </div>
      )}
    </div>
  );
};

export default ProfileInfo;
