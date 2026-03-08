"use client";
import React, { useState } from "react";
import Link from "next/link";
import axios from "axios";
import { Mail, Phone, MapPin, Send, Globe, MessageSquare } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";

const Contact = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const addContact = async (e: any) => {
    e.preventDefault();
    if (!name || !email || !subject || !message) {
      toast({
        title: "Please fill all fields",
        variant: "destructive",
      });
      return;
    }

    try {
      await axios.post("/api/contact", {
        name,
        email,
        subject,
        message,
      });
      toast({
        title: "Message Sent Successfully ✅",
        description: "We'll get back to you shortly.",
        variant: "default",
      });
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      toast({
        title: "Something went wrong",
        description: "Please try again later.",
        variant: "destructive",
      });
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-hidden pb-20">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-grid-pattern z-0 pointer-events-none opacity-50"></div>
      <div className="absolute top-0 right-0 -mr-40 -mt-40 w-96 h-96 rounded-full bg-red-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
      <div className="absolute bottom-0 left-0 -ml-40 -mb-40 w-96 h-96 rounded-full bg-rose-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 z-10">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 text-primary mb-6 shadow-inner">
            <MessageSquare className="w-8 h-8 fill-current" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 mb-6">
            Get in <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-400">Touch</span>
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Have questions or feedback? We&apos;re here to help. Reach out to the BloodJunction team through any of the channels below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Info Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-3xl p-8 shadow-xl shadow-gray-200/50 border border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 mb-8 flex items-center gap-2">
                <span className="w-1.5 h-6 bg-primary rounded-full"></span>
                Contact Information
              </h3>

              <div className="space-y-8">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center text-primary shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Email Us</p>
                    <Link href="mailto:support@bloodjunction.com" className="text-gray-900 font-bold hover:text-primary transition-colors">
                      support@bloodjunction.com
                    </Link>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Call Us</p>
                    <Link href="tel:+919876543210" className="text-gray-900 font-bold hover:text-blue-600 transition-colors">
                      +91 9023632585
                    </Link>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600 shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Our Location</p>
                    <p className="text-gray-900 font-bold">
                      vav-tharad, Gujarat, India
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-12 pt-8 border-t border-gray-50">
                <p className="font-bold text-gray-900 mb-4">Follow Us</p>
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-primary hover:text-white transition-all cursor-pointer">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-primary hover:text-white transition-all cursor-pointer">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-red-500/5 border border-gray-100 overflow-hidden relative">
              <div className="absolute top-0 right-0 w-40 h-40 bg-red-50/50 rounded-bl-[10rem] -z-0"></div>

              <div className="p-8 md:p-12 relative z-10">
                <form onSubmit={addContact} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-gray-900 font-bold ml-1">Full Name</Label>
                      <Input
                        id="name"
                        placeholder="John Doe"
                        className="bg-gray-50 border-gray-200 focus:bg-white rounded-2xl h-14 px-6 transition-all"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-gray-900 font-bold ml-1">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="john@example.com"
                        className="bg-gray-50 border-gray-200 focus:bg-white rounded-2xl h-14 px-6 transition-all"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject" className="text-gray-900 font-bold ml-1">Subject</Label>
                    <Input
                      id="subject"
                      placeholder="How can we help you?"
                      className="bg-gray-50 border-gray-200 focus:bg-white rounded-2xl h-14 px-6 transition-all"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message" className="text-gray-900 font-bold ml-1">Message</Label>
                    <Textarea
                      id="message"
                      placeholder="Your thoughts, questions, or feedback..."
                      className="bg-gray-50 border-gray-200 focus:bg-white rounded-3xl min-h-[160px] p-6 transition-all resize-none"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                    />
                  </div>

                  <div className="flex justify-end pt-4">
                    <Button
                      type="submit"
                      className="h-14 px-10 rounded-2xl bg-primary hover:bg-red-700 text-white font-bold text-lg shadow-lg hover:shadow-red-500/20 hover:-translate-y-1 transition-all flex items-center gap-3"
                    >
                      <Send className="w-5 h-5" />
                      SEND MESSAGE
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Contact;

// main_Page
