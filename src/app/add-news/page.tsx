"use client";
import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import axios from "axios";
import Cookies from 'js-cookie';
import { bearerAuthHeaders } from "@/lib/client-auth";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Newspaper, Contact, Image as ImageIcon } from "lucide-react";

const DynamicReactQuill = dynamic(() => import('react-quill'), { ssr: false });

const AddNews = () => {
  const [title, setTitle] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [desc, setDesc] = useState("");
  const [image, setImage] = useState("");
  const [tokanId, setTokanId] = useState<any>("")
  const router = useRouter();

  useEffect(() => {
    const tokanid = Cookies.get('userID');
    setTokanId(tokanid);
    if (!tokanid) {
      router.push('/login');
    }
  }, [])

  const addNewsData = async (e: any) => {
    // e.preventDefault();
    if (!title || !name || !email || !desc || !tokanId) {
      e.preventDefault();
      toast({
        title: "Please fill all  requir field",
        variant: "destructive",
      });
    } else {
      try {
        const headers = bearerAuthHeaders();
        if (!headers) {
          router.push("/login");
          return;
        }
        axios.post(
          "/api/news",
          {
            title: title,
            author: name,
            email: email,
            description: desc,
            image: image,
          },
          { headers }
        );
        toast({
          title: "News Add Successfully  ✅",
          variant: "default",
        });
        window.location.reload();
      } catch (err) {
        toast({
          title: "Something Wrong",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-hidden pb-12">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-grid-pattern z-0 pointer-events-none opacity-50"></div>
      <div className="absolute top-0 right-0 -mr-40 -mt-40 w-96 h-96 rounded-full bg-red-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
      <div className="absolute bottom-0 left-0 -ml-40 -mb-40 w-96 h-96 rounded-full bg-rose-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>

      <main className="flex-1 w-full max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 z-10">

        {/* Page Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 text-primary mb-6 shadow-inner">
            <Newspaper className="w-8 h-8 fill-current" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 mb-4">
            Publish <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-400">News</span>
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Share important updates, announcements, or success stories related to blood donation with our community.
          </p>
        </div>

        {/* Main Form Container */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">

          <div className="h-2 w-full bg-gradient-to-r from-red-600 via-rose-500 to-orange-400"></div>

          <form onSubmit={addNewsData} className="p-8 md:p-12">

            {/* 1. Article Details */}
            <div className="mb-12">
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-red-50 p-2 rounded-lg text-primary">
                  <Newspaper className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Article Details</h2>
              </div>

              <div className="grid gap-6">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold" htmlFor="title">
                    News Headline <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm text-lg font-medium"
                    type="text"
                    id="title"
                    placeholder="Enter an engaging headline..."
                    required
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold">News Content <span className="text-red-500">*</span></Label>
                  <div className="bg-gray-50 rounded-xl overflow-hidden shadow-sm border border-gray-200 focus-within:ring-2 focus-within:ring-primary/20 transition-all min-h-[300px]">
                    <DynamicReactQuill
                      theme="snow"
                      value={desc}
                      onChange={setDesc}
                      placeholder="Write your news article here..."
                      className="border-0 prose-editor h-[250px]"
                    />
                  </div>
                </div>
              </div>
            </div>

            <hr className="border-gray-100 my-10" />

            {/* 2. Reporter & Media */}
            <div className="mb-12">
              <div className="flex items-center gap-6 mb-8">
                <div className="flex items-center gap-3">
                  <div className="bg-green-50 p-2 rounded-lg text-green-600">
                    <Contact className="w-6 h-6" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Reporter Data</h2>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-8">

                {/* Contact Controls */}
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold" htmlFor="name">
                      Reporter Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="text"
                      id="name"
                      placeholder="Your full name"
                      required
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm"
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold" htmlFor="email">
                      Contact Email <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="email"
                      id="email"
                      placeholder="reporter@example.com"
                      required
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm"
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                {/* Cover Image Upload */}
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold block mb-2" htmlFor="picture">Cover Image (URL)</Label>
                  <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-2xl p-6 flex flex-col items-center justify-center text-center h-[175px] transition-colors hover:bg-gray-100 hover:border-gray-400">
                    <ImageIcon className="w-10 h-10 text-gray-400 mb-3" />
                    <p className="text-sm text-gray-500 font-medium mb-4">Paste an image URL for the news cover</p>
                    <Input
                      type="url"
                      id="picture"
                      placeholder="https://..."
                      className="w-full bg-white shadow-sm border-gray-200"
                      onChange={(e) => setImage(e.target.value)}
                    />
                  </div>
                </div>

              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-end pt-6 border-t border-gray-100">
              <Button
                type="submit"
                className="w-full md:w-auto h-14 px-12 rounded-xl bg-primary hover:bg-red-700 text-white font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all"
              >
                Publish News
              </Button>
            </div>

          </form>
        </div>
      </main>
    </div>
  );
};

export default AddNews;
