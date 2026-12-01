"use client";
import TranslatedText from "@/components/custom/TranslatedText";
import { usePublicText, usePublicFormMessages } from "@/lib/public-page-text";
import { useContentSubmission } from "@/lib/use-content-submission";
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import "react-quill/dist/quill.snow.css";
import dynamic from "next/dynamic";
import { Newspaper, Contact } from "lucide-react";
import { ContentImageUploadField } from "@/components/custom/ContentImageUploadField";

const DynamicReactQuill = dynamic(() => import('react-quill'), { ssr: false });

const AddNews = () => {
  const uiText = usePublicText();
  const validation = usePublicFormMessages();
  const [title, setTitle] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [desc, setDesc] = useState("");
  const [image, setImage] = useState("");
  const { submit, submitting } = useContentSubmission(true);

  const addNewsData = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !name.trim() || !email.trim() || !desc.replace(/<[^>]*>/g, "").trim()) {
      toast({ title: uiText("Complete all required fields"), variant: "destructive" });
      return;
    }

    await submit("/api/news", {
      title: title.trim(), author: name.trim(), email: email.trim(), description: desc, image,
    }, "news", ({ status }) => toast({ title: uiText(status === "APPROVED" ? "News published" : "News submitted for review") }));
  };

  return (
    <div className="bj-page">
      <main className="bj-container-narrow">

        {/* Page Header */}
        <div className="bj-page-heading flex-col">
          <h1 className="bj-title">{uiText("Publish News")}</h1>
          <p className="bj-description">
            {uiText("Share important updates, announcements, or success stories related to blood donation with our community.")}
          </p>
        </div>

        {/* Main Form Container */}
        <div className="bj-surface overflow-hidden">
          <form {...validation} onSubmit={addNewsData} className="bj-form">

            {/* 1. Article Details */}
            <div className="bj-form-section">
              <div className="bj-form-heading">
                <div className="rounded-md bg-slate-100 p-1.5 text-primary">
                  <Newspaper className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="bj-section-title">{uiText("Article Details")}</h2>
              </div>

              <div className="grid gap-3">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold" htmlFor="title">
                    {uiText("News Headline")} <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    className="bg-white"
                    type="text"
                    id="title"
                    placeholder={uiText("Enter an engaging headline...")}
                    required
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold">{uiText("News Content")} <span className="text-red-500">*</span></Label>
                  <div className="bg-gray-50 rounded-xl overflow-hidden shadow-sm border border-gray-200 focus-within:ring-2 focus-within:ring-primary/20 transition-all min-h-[180px]">
                    <DynamicReactQuill
                      theme="snow"
                      value={desc}
                      onChange={setDesc}
                      placeholder={uiText("Write your news article here...")}
                      className="border-0 prose-editor h-[155px]"
                    />
                  </div>
                </div>
              </div>
            </div>

            <hr className="border-slate-200" />

            {/* 2. Reporter & Media */}
            <div className="bj-form-section">
              <div className="bj-form-heading">
                <div className="flex items-center gap-3">
                  <div className="rounded-md bg-slate-100 p-1.5 text-primary">
                    <Contact className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h2 className="bj-section-title">{uiText("Reporter Data")}</h2>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">

                {/* Contact Controls */}
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold" htmlFor="name">
                      {uiText("Reporter Name")} <span className="text-red-500">*</span>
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
                      placeholder="reporter@example.com"
                      required
                      className="bg-white"
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <ContentImageUploadField
                  id="picture"
                  label={uiText("Cover Image")}
                  hint={uiText("Upload an image for the news cover")}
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
                {uiText("Publish News")}
              </Button>
            </div>

          </form>
        </div>
      </main>
    </div>
  );
};

export default AddNews;
