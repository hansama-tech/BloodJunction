import React from "react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle } from "lucide-react";

const faqData = [
    {
        question: "How do I become a blood donor?",
        answer: "Becoming a donor is simple! Sign up on our platform, complete your profile, and you'll be listed in our directory. You can also directly visit nearby blood donation events listed on our platform."
    },
    {
        question: "How often can I donate blood?",
        answer: "Generally, healthy adults can donate whole blood every 56 days. However, this may vary based on the type of donation (platelets, plasma, etc.) and your health status. Always consult with the medical staff at the donation site."
    },
    {
        question: "Is it safe to donate blood?",
        answer: "Yes, blood donation is extremely safe. All equipment used is sterile, used once, and then discarded. Our partner blood banks follow strict safety protocols to ensure both donor and recipient safety."
    },
    {
        question: "Who can receive blood?",
        answer: "Anyone in medical need can request blood. Our platform helps connect recipients with compatible donors quickly. If you need blood, you can submit a request specifying the blood type, location, and urgency."
    },
    {
        question: "What should I eat before donating?",
        answer: "It's best to have a healthy meal and stay well-hydrated. Avoid fatty foods before donation and ensure you've had enough iron-rich foods like spinach, beans, or lean meats."
    }
];

const FAQ = () => {
    return (
        <div className="w-full bg-white rounded-3xl soft-shadow border border-gray-100 p-4 sm:p-8 md:p-12 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-64 h-64 bg-red-50 rounded-full blur-3xl -mx-20 -my-20"></div>

            <div className="relative z-10">
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-red-50 text-primary mb-6">
                        <HelpCircle className="w-6 h-6" />
                    </div>
                    <h2 className="text-3xl font-extrabold text-gray-900 mb-4">Frequently Asked Questions</h2>
                    <p className="text-gray-600 text-lg font-light leading-relaxed">
                        Everything you need to know about the donation process and how BloodJunction works.
                    </p>
                </div>

                <Accordion type="single" collapsible className="w-full max-w-3xl mx-auto space-y-4">
                    {faqData.map((faq, index) => (
                        <AccordionItem
                            key={index}
                            value={`item-${index}`}
                            className="border border-gray-100 rounded-2xl px-4 md:px-6 bg-gray-50/50 hover:bg-white transition-all duration-300 overflow-hidden"
                        >
                            <AccordionTrigger className="text-left font-bold text-gray-900 hover:no-underline py-4 md:py-5 text-sm md:text-base">
                                {faq.question}
                            </AccordionTrigger>
                            <AccordionContent className="text-gray-600 leading-relaxed pb-4 md:pb-5 pt-0 text-sm md:text-base">
                                {faq.answer}
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </div>
        </div>
    );
};

export default FAQ;
