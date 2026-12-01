"use client";
import TranslatedText from "@/components/custom/TranslatedText";
import { usePublicText, usePublicFormMessages } from "@/lib/public-page-text";
import React, { useRef, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { Mail, Phone, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";

const Contact = () => {
  const uiText = usePublicText();
  const validation = usePublicFormMessages();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const inFlight = useRef(false);

  const addContact = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (inFlight.current) return;
    setSent(false);
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      toast({
        title: uiText("Please fill all fields"),
        variant: "destructive",
      });
      return;
    }

    inFlight.current = true;
    setSubmitting(true);
    try {
      const { data } = await axios.post("/api/contact", {
        name,
        email,
        subject,
        message,
      });
      if (data?.success !== true) throw new Error();
      setSent(true);
      toast({
        title: uiText("Message Sent Successfully ✅"),
        description: uiText("We'll get back to you shortly."),
        variant: "default",
      });
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      toast({
        title: uiText("Something went wrong"),
        description: uiText("Please try again later."),
        variant: "destructive",
      });
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="bj-page">
      <main className="bj-container">
        <div className="bj-page-heading flex-col">
          <h1 className="bj-title">{uiText("Get in Touch")}</h1>
          <p className="bj-description">
            {uiText("Have questions or feedback? We're here to help. Reach out to the BloodJunction team through any of the channels below.")}
          </p>
        </div>

        <div className="grid gap-3">
            <section className="bj-card">
              <h2 className="bj-section-title mb-3">{uiText("Contact information")}</h2>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <div className="flex items-start gap-2">
                  <div className="h-8 w-8 rounded-md bg-red-50 flex items-center justify-center text-primary shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{uiText("Email Us")}</p>
                    <Link href={`mailto:${process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@bloodjunction.com"}`} className="break-all text-sm font-medium text-slate-950 hover:text-primary">
                      {process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@bloodjunction.com"}
                    </Link>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <div className="h-8 w-8 rounded-md bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{uiText("Call Us")}</p>
                    <Link href={`tel:${process.env.NEXT_PUBLIC_SUPPORT_PHONE?.replace(/\s+/g, '') || "+919023632585"}`} className="break-all text-sm font-medium text-slate-950 hover:text-blue-600">
                      {process.env.NEXT_PUBLIC_SUPPORT_PHONE || "+91 9023632585"}
                    </Link>
                  </div>
                </div>
                <Button asChild size="sm" variant="outline">
                  <a href="https://t.me/bloodjunctionalerts" target="_blank" rel="noopener noreferrer">
                    <Send className="mr-1.5 h-4 w-4" aria-hidden="true" />{uiText("Follow Telegram alerts")}
                  </a>
                </Button>
              </div>
            </section>

          {/* Contact Form */}
          <div className="bj-card">
            <form {...validation} onSubmit={addContact} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-slate-800">{uiText("Full Name")}</Label>
                  <Input
                    id="name"
                    placeholder={uiText("John Doe")}
                    className="bg-white"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-slate-800">{uiText("Email Address")}</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    className="bg-white"
                    value={email}
                    maxLength={254}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject" className="text-slate-800">{uiText("Subject")}</Label>
                <Input
                  id="subject"
                  placeholder={uiText("How can we help you?")}
                  className="bg-white"
                  value={subject}
                  maxLength={160}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message" className="text-slate-800">{uiText("Message")}</Label>
                <Textarea
                  id="message"
                  placeholder={uiText("Your thoughts, questions, or feedback...")}
                  className="min-h-24 bg-white"
                  value={message}
                  maxLength={3000}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />
              </div>

              {sent && <p role="status" className="text-sm font-medium text-emerald-800">{uiText("Your message has been received.")}</p>}
              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={submitting}
                  className="gap-2"
                >
                  <Send className="w-5 h-5" />
                  {submitting ? uiText("Sending…") : uiText("Send message")}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Contact;

// main_Page
