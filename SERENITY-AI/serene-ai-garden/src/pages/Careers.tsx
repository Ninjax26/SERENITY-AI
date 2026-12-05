import GuideHeading from "@/components/GuideHeading";
import { ArrowRight, HeartHandshake, Mail } from "lucide-react";

const Careers = () => (
  <div className="guide-reading">
    <GuideHeading label="Careers" title="Help us make digital wellbeing feel more human." description="Serenity AI is a student project and is not currently hiring. If you build tools for wellbeing, we would still like to hear from you." />
    <div className="mt-12 grid gap-5 md:grid-cols-2">
      <div className="rounded-[1.75rem] bg-[#dff0e8] p-7 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-50">
        <HeartHandshake className="h-7 w-7" /><h2 className="mt-8 font-serif text-2xl font-bold">What we value</h2><p className="mt-3 leading-7 opacity-75">Empathy in the details, honest communication, responsible AI, and the patience to build things well.</p>
      </div>
      <div className="rounded-[1.75rem] bg-white p-7 shadow-sm dark:bg-slate-900">
        <Mail className="h-7 w-7 text-emerald-700" /><h2 className="mt-8 font-serif text-2xl font-bold">Introduce yourself</h2><p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">Share what you care about and the kind of problems you enjoy working on.</p><a href="/contact" className="mt-6 inline-flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-300">Contact the team <ArrowRight className="h-4 w-4" /></a>
      </div>
    </div>
  </div>
);

export default Careers;
