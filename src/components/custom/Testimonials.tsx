import React from "react";
import { Quote, Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const testimonials = [
    {
        name: "Rajesh Kumar",
        role: "Regular Donor",
        content: "BloodJunction made it so easy for me to find donation camps near my office. The process was smooth and I feel great knowing I helped someone today.",
        rating: 5,
        initials: "RK"
    },
    {
        name: "Priya Sharma",
        role: "Blood Recipient",
        content: "During a medical emergency, we found a matching donor within an hour through this platform. It truly is a lifesaver for families in distress.",
        rating: 5,
        initials: "PS"
    },
    {
        name: "Ankit Patel",
        role: "Blood Bank Manager",
        content: "Integrating our bank with BloodJunction has improved our outreach significantly. We can now reach more donors when our stocks are low.",
        rating: 5,
        initials: "AP"
    }
];

const Testimonials = () => {
    return (
        <div className="w-full py-10 px-4">
            <div className="text-center max-w-2xl mx-auto mb-16">
                <h2 className="text-3xl font-extrabold text-gray-900 mb-4">Stories of Hope</h2>
                <p className="text-gray-600 text-lg font-light">
                    Hear from our community of donors, recipients, and medical partners.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                {testimonials.map((t, idx) => (
                    <div
                        key={idx}
                        className="bg-white p-6 md:p-8 rounded-[2.5rem] soft-shadow border border-gray-100 flex flex-col hover-lift relative group overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 p-6 text-red-50 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Quote size={80} />
                        </div>

                        <div className="flex gap-1 mb-6">
                            {[...Array(t.rating)].map((_, i) => (
                                <Star key={i} size={16} className="fill-orange-400 text-orange-400" />
                            ))}
                        </div>

                        <p className="text-gray-600 italic leading-relaxed mb-8 relative z-10">
                            &quot;{t.content}&quot;
                        </p>

                        <div className="mt-auto flex items-center gap-4">
                            <Avatar className="h-12 w-12 border-2 border-primary/10">
                                <AvatarFallback className="bg-red-50 text-primary font-bold">
                                    {t.initials}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <h4 className="font-bold text-gray-900">{t.name}</h4>
                                <p className="text-xs font-medium text-gray-400 uppercase tracking-widest">
                                    {t.role}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Testimonials;
