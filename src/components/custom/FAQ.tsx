import TranslatedText from "@/components/custom/TranslatedText";
import Link from "next/link";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const source = "https://eraktkosh.mohfw.gov.in/BLDAHIMS/bloodbank/about.cnt?hmode=DOWNLOADDOCUMENTNHRM&type=20";
const questions = [
  { label: "How do I register as a donor?", answer: "Sign in, fill in the donor registration form and confirm consent to be listed. You can pause your directory availability from My Dashboard.", link: "/donate-blood", action: "Register as a donor" },
  { label: "How do I request blood?", answer: "Use the hospital’s blood group, number of units and needed date. Check your request’s progress or close it from My Dashboard.", link: "/request-blood", action: "Request blood" },
  { label: "How do I check a blood bank’s stock?", answer: "Search by location and blood group. Call the branch to confirm stock and service hours before travelling.", link: "/blood-bank", action: "Find a blood bank" },
  { label: "Who can donate and when can I donate again?", answer: "A blood centre assesses eligibility before donation. The appropriate interval depends on the type of donation and your screening results.", link: source, action: "Indian blood donor selection guidelines" },
  { label: "What if my blood request is urgent?", answer: "Contact your treating hospital or a blood centre directly while you use the directory. Posting a request does not reserve units or guarantee a response.", link: "/find-blood", action: "Find a donor" },
];

export default function FAQ({ standalone = false }: { standalone?: boolean }) {
  const Heading = standalone ? "h1" : "h2";
  return <section className="bj-card">
    <Heading className={standalone ? "bj-title mb-2" : "bj-section-title mb-2"}><TranslatedText text={"Frequently asked questions"} /></Heading>
    <Accordion type="single" collapsible>
      {questions.map(({ label, answer, link, action }) => <AccordionItem key={label} value={label}>
        <AccordionTrigger className="py-3 text-left font-semibold text-slate-900"><TranslatedText text={label} /></AccordionTrigger>
        <AccordionContent className="space-y-2 text-slate-600">
          <p><TranslatedText text={answer} /></p>
          <Link className="font-semibold text-primary hover:underline" href={link}><TranslatedText text={action} /></Link>
        </AccordionContent>
      </AccordionItem>)}
    </Accordion>
  </section>;
}
