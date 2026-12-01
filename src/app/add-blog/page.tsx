"use client";
import TranslatedText from "@/components/custom/TranslatedText";
import { usePublicText, usePublicFormMessages } from "@/lib/public-page-text";
import { useContentSubmission } from "@/lib/use-content-submission";
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import "react-quill/dist/quill.snow.css";
import dynamic from "next/dynamic";
import { BookOpen, Contact } from "lucide-react";
import { ContentImageUploadField } from "@/components/custom/ContentImageUploadField";

const DynamicReactQuill = dynamic(() => import('react-quill'), { ssr: false });

const AddBlog = () => {
  const uiText = usePublicText();
  const validation = usePublicFormMessages();
  const [title, setTitle] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [desc, setDesc] = useState("");
  const [image, setImage] = useState("");
  const { submit, submitting } = useContentSubmission(true);

  const addBlogData = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !name.trim() || !email.trim() || !desc.replace(/<[^>]*>/g, "").trim()) {
      toast({ title: uiText("Complete all required fields"), variant: "destructive" });
      return;
    }

    await submit("/api/blogs", {
      title: title.trim(), author: name.trim(), email: email.trim(), description: desc, image,
    }, "blogs", ({ status }) => toast({ title: uiText(status === "APPROVED" ? "Blog published" : "Blog submitted for review") }));
  };

  return (
    <div className="bj-page">
      <main className="bj-container-narrow">

        {/* Page Header */}
        <div className="bj-page-heading flex-col">
          <h1 className="bj-title">{uiText("Write a Health Blog")}</h1>
          <p className="bj-description">
            {uiText("Share your experiences, medical facts, or stories about blood donation to inspire others to save lives.")}
          </p>
        </div>

        {/* Main Form Container */}
        <div className="bj-surface overflow-hidden">
          <form {...validation} onSubmit={addBlogData} className="bj-form">

            {/* 1. Article Details */}
            <div className="bj-form-section">
              <div className="bj-form-heading">
                <div className="rounded-md bg-slate-100 p-1.5 text-primary">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="bj-section-title">{uiText("Article Details")}</h2>
              </div>

              <div className="grid gap-3">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold" htmlFor="title">
                    {uiText("Blog Title")} <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    className="bg-white"
                    type="text"
                    id="title"
                    placeholder={uiText("Enter an engaging title...")}
                    required
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold">{uiText("Blog Content")} <span className="text-red-500">*</span></Label>
                  <div className="bg-gray-50 rounded-xl overflow-hidden shadow-sm border border-gray-200 focus-within:ring-2 focus-within:ring-primary/20 transition-all min-h-[180px]">
                    <DynamicReactQuill
                      theme="snow"
                      value={desc}
                      onChange={setDesc}
                      placeholder={uiText("Write your article here...")}
                      className="border-0 prose-editor h-[155px]"
                    />
                  </div>
                </div>
              </div>
            </div>

            <hr className="border-slate-200" />

            {/* 2. Author & Media */}
            <div className="bj-form-section">
              <div className="bj-form-heading">
                <div className="flex items-center gap-3">
                  <div className="rounded-md bg-slate-100 p-1.5 text-primary">
                    <Contact className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h2 className="bj-section-title">{uiText("Author Data")}</h2>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">

                {/* Contact Controls */}
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold" htmlFor="name">
                      {uiText("Author Name")} <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="text"
                      id="name"
                      placeholder={uiText("Your full name")}
                      required
                      className="bg-white"
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold" htmlFor="email">
                      {uiText("Contact Email")} <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="email"
                      id="email"
                      placeholder="author@example.com"
                      required
                      className="bg-white"
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <ContentImageUploadField
                  id="picture"
                  label={uiText("Cover Image")}
                  hint={uiText("Upload an image for the article cover")}
                  imageUrl={image}
                  onImageUrlChange={setImage}
                  buttonLabel={uiText("Upload cover image")}
                />

              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-end border-t border-slate-200 pt-3">
              <Button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto"
              >
                {uiText("Publish Blog Post")}
              </Button>
            </div>

          </form>
        </div>
      </main>
    </div>
  );
};

export default AddBlog;
