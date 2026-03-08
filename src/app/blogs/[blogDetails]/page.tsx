"use client";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import whyBlood from "../../../assets/whyBlood.jpg";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Copy, Calendar, User, ArrowLeft, Share2, PenTool } from "lucide-react";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { Loader, MessageSquare } from "lucide-react";
import parser from "html-react-parser";
import { format } from "date-fns";

const BlogDetailsPage = () => {
  const qs = useParams();
  const [blogId, setBlogId] = useState<any>(qs.blogDetails);
  const [loder, setLoder] = useState(false);
  const [blogData, setBlogData] = useState<any>({});
  const [currentUrl, setCurrentUrl] = useState("");

  useEffect(() => {
    const getBlogData = async () => {
      try {
        setLoder(true);
        const responseData = await axios.get(`/api/blogs?blogId=${blogId}`);
        setBlogData(responseData.data.data);
      } catch (err) {
        console.log(err);
      } finally {
        setLoder(false);
      }
    };
    getBlogData();
    setCurrentUrl(window.location.href);
  }, []);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(currentUrl);
    alert("Link copied to clipboard!");
  };

  if (loder) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-gray-50">
        <Loader className="w-12 h-12 text-primary animate-spin mb-4" />
        <p className="text-gray-500 font-medium animate-pulse">Loading article...</p>
      </div>
    );
  }

  if (!blogData || Object.keys(blogData).length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-gray-50 px-4 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Article Not Found</h2>
        <p className="text-gray-500 mb-6 max-w-md">The blog article you are looking for might have been removed or is temporarily unavailable.</p>
        <Link href="/blogs">
          <Button className="rounded-full bg-primary hover:bg-red-700">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Blogs
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 pb-20 relative overflow-hidden">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-grid-pattern z-0 pointer-events-none opacity-40"></div>
      <div className="absolute top-0 right-0 -mr-40 -mt-20 w-80 h-80 rounded-full bg-red-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>

      {/* Hero Banner Section */}
      <div className="relative w-full h-[40vh] md:h-[50vh] bg-black">
        <Image
          src={blogData.image || whyBlood}
          alt={blogData.title || "Blog Image"}
          fill
          className="object-cover opacity-60"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent"></div>

        <div className="absolute top-6 left-6 z-20">
          <Link href="/blogs">
            <Button variant="secondary" size="sm" className="rounded-full bg-white/20 hover:bg-white/40 text-white border-none backdrop-blur-md">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
          </Link>
        </div>

        <div className="absolute bottom-0 left-0 right-0 w-full max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 pb-10 z-10">
          <div className="flex items-center gap-3 mb-4">
            <span className="bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1.5">
              <PenTool className="w-3 h-3" /> Blog Post
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-4 drop-shadow-lg">
            {blogData.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-gray-200 text-sm md:text-base font-medium">
            {blogData.createdAt && (
              <div className="flex items-center gap-1.5 bg-black/30 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10">
                <Calendar className="w-4 h-4 text-red-400" />
                {format(new Date(blogData.createdAt), "MMMM dd, yyyy")}
              </div>
            )}
            {blogData.author && (
              <div className="flex items-center gap-1.5 bg-black/30 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10">
                <User className="w-4 h-4 text-blue-400" />
                By {blogData.author}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="w-full max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-10 mb-8 flex flex-col md:flex-row gap-8">

          {/* Left Column: Description */}
          <div className="flex-1">
            <div className="prose prose-lg prose-red max-w-none text-gray-700 leading-relaxed font-serif">
              {blogData.description ? parser(blogData.description) : <p>No content available for this blog post.</p>}
            </div>
          </div>

          {/* Right Column: Actions Sidebar */}
          <div className="w-full md:w-72 shrink-0">
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-100 sticky top-24">

              <h3 className="font-bold text-gray-900 text-sm mb-3">Share this Article</h3>
              <div className="flex flex-col gap-3">
                <Link
                  href={`whatsapp://send?text=Read this insightful blog post: ${currentUrl}`}
                  className="w-full bg-[#25D366] hover:bg-[#20b958] text-white flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all shadow-lg shadow-green-200 hover:-translate-y-0.5"
                >
                  <Share2 className="w-4 h-4" /> Share on WhatsApp
                </Link>

                <button
                  onClick={handleCopyLink}
                  className="w-full bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium transition-colors shadow-sm"
                >
                  <Copy className="w-4 h-4" /> Copy Link
                </button>
              </div>

              {blogData.author && (
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-2">Author Details</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {blogData.author.charAt(0).toUpperCase()}
                    </div>
                    <p className="font-medium text-gray-900">{blogData.author}</p>
                  </div>
                </div>
              )}

            </div>
          </div>

        </div>
      </div>

    </main>
  );
};

export default BlogDetailsPage;
