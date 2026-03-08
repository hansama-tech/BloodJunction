"use client";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import whyBlood from "../../assets/whyBlood.jpg";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus, Share2, Calendar, BookOpen, User, ChevronRight, Activity } from "lucide-react";
import axios from "axios";
import { Loader } from "lucide-react";
import { format } from "date-fns";
import parsers from "html-react-parser";


const News = () => {
  const qs = useParams();
  const [currentUrl, setCurrentUrl] = useState("")
  const [newsData, setNewsData] = useState<any>();
  const [loader, setLoader] = useState(false);

  const getNewsData = async () => {
    setLoader(true);
    try {
      const news = await axios.get("/api/news");
      setNewsData(news.data.data.reverse());
    } catch (err) {
      console.log(err);
    } finally {
      setLoader(false);
    }
  };
  useEffect(() => {
    getNewsData();
    setCurrentUrl(window.location.href);
  }, [])


  return (
    <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-hidden">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-grid-pattern z-0 pointer-events-none opacity-50"></div>
      <div className="absolute top-0 right-0 -mr-40 -mt-40 w-96 h-96 rounded-full bg-red-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 z-10">

        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center rounded-full px-3 py-1 text-sm font-medium bg-red-50 text-primary mb-4 border border-red-100">
              <Activity className="w-4 h-4 mr-2" /> Latest Updates
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 mb-2">
              Blood Care <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-400">News</span>
            </h1>
            <p className="text-gray-600 text-lg max-w-2xl">
              Stay informed with the latest updates, stories, and news from the blood donation community.
            </p>
          </div>
          <Link href="/add-news">
            <Button className="rounded-full shadow-md bg-primary hover:bg-red-700 h-12 px-6">
              <Plus className="w-5 h-5 mr-2" /> Publish News
            </Button>
          </Link>
        </div>

        {loader ? (
          <div className="min-h-[40vh] flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
              <Loader className="animate-spin text-primary w-10 h-10" />
              <p className="text-gray-500 font-medium animate-pulse">Loading latest news...</p>
            </div>
          </div>
        ) : newsData?.length === 0 ? (
          <div className="bg-white rounded-3xl soft-shadow border border-gray-100 p-12 text-center max-w-2xl mx-auto mt-10">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No News Published</h3>
            <p className="text-gray-500 mb-8 max-w-md mx-auto">There are currently no news articles available. Be the first to share an inspiring story!</p>
            <Link href="/add-news">
              <Button variant="outline" className="rounded-full border-gray-200">
                <Plus className="w-4 h-4 mr-2" /> Publish News
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {newsData?.map((e: any) => (
              <div
                key={e.id}
                className="group flex flex-col bg-white rounded-3xl soft-shadow border border-gray-100 overflow-hidden hover-lift"
              >
                {/* Image Section */}
                <div className="relative h-48 w-full overflow-hidden bg-gray-100">
                  <Image
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    src={whyBlood}
                    alt={e.title || "News Image"}
                    fill
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <h2 className="text-xl font-bold line-clamp-2 leading-tight">{e.title}</h2>
                  </div>
                </div>

                {/* Content Section */}
                <div className="flex-1 p-6 flex flex-col relative">

                  {/* Floating Read Badge */}
                  <div className="absolute -top-6 right-6 bg-white rounded-full shadow-lg border border-gray-100 p-3 z-10 text-primary">
                    <BookOpen className="w-6 h-6" />
                  </div>

                  <div className="flex flex-col gap-3 mt-2 text-sm text-gray-600">
                    <div className="flex items-start gap-2">
                      <Calendar className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                      <span>{format(new Date(e.createdAt), "MMMM dd, yyyy")}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <User className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                      <span>Written by <span className="font-semibold text-gray-900">{e.author || "Anonymous"}</span></span>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-50 pb-6 text-gray-500 text-sm line-clamp-3 prose prose-sm max-w-none">
                    {parsers(e.description || "")}
                  </div>

                  {/* Actions (Always at bottom) */}
                  <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-100">
                    <Link
                      href={`whatsapp://send?text=${currentUrl}/${e.id}`}
                      className="inline-flex items-center text-gray-500 hover:text-green-600 transition-colors"
                      title="Share on WhatsApp"
                    >
                      <Share2 className="w-5 h-5" />
                    </Link>

                    <Link href={`/news/${e.id}`}>
                      <Button variant="ghost" className="text-primary hover:text-red-700 hover:bg-red-50 rounded-full font-semibold">
                        Read Story <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default News;
