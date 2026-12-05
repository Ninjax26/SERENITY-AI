import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import NotFound from "./pages/NotFound";
import EnvWarning from "./components/EnvWarning";
import About from "./pages/About";
import Careers from "./pages/Careers";
import Press from "./pages/Press";
import Blog from "./pages/Blog";
import HelpCenter from "./pages/HelpCenter";
import Contact from "./pages/Contact";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Terms from "./pages/Terms";
import CrisisResources from "./pages/CrisisResources";
import PublicPageFrame from "./components/PublicPageFrame";
import PracticeFrame from "./components/PracticeFrame";
import { paths } from "./lib/destinations";

const ChatInterface = lazy(() => import("./components/ChatInterface"));
const Discussion = lazy(() => import("./pages/Discussion"));
const Community = lazy(() => import("./pages/Community"));
const MoodTracker = lazy(() => import("./components/MoodTracker"));
const JournalInterface = lazy(() => import("./components/JournalInterface"));
const WellnessInsights = lazy(() => import("./pages/WellnessInsights"));
const Mindfulness = lazy(() => import("./components/Mindfulness"));
const Index = lazy(() => import("./pages/Index"));

// Page-shaped placeholder: stable layout that matches real pages without
// implying progress details or shifting content when the route arrives.
const PageLoader = () => (
  <>
    <div className="mx-auto w-full max-w-7xl motion-safe:animate-pulse px-4 py-10 sm:px-6" aria-hidden="true">
    <div className="h-8 w-56 rounded-lg bg-slate-200 dark:bg-slate-800" />
    <div className="mt-4 h-4 w-80 max-w-full rounded bg-slate-100 dark:bg-slate-800/60" />
    <div className="mt-10 grid gap-6 sm:grid-cols-2">
      <div className="h-44 rounded-2xl bg-slate-100 dark:bg-slate-800/60" />
      <div className="h-44 rounded-2xl bg-slate-100 dark:bg-slate-800/60" />
    </div>
    </div>
    <span className="sr-only" role="status">Loading…</span>
  </>
);

const App = () => (
  <TooltipProvider>
    <Toaster />
    <Sonner />
    <EnvWarning />
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/about" element={<PublicPageFrame><About /></PublicPageFrame>} />
          <Route path="/careers" element={<PublicPageFrame><Careers /></PublicPageFrame>} />
          <Route path="/press" element={<PublicPageFrame><Press /></PublicPageFrame>} />
          <Route path="/blog" element={<PublicPageFrame><Blog /></PublicPageFrame>} />
          <Route path="/community/:postId" element={<Discussion />} />
          <Route path="/community" element={<Community />} />
          <Route path="/helpcenter" element={<PublicPageFrame><HelpCenter /></PublicPageFrame>} />
          <Route path="/contact" element={<PublicPageFrame><Contact /></PublicPageFrame>} />
          <Route path="/privacypolicy" element={<PublicPageFrame><PrivacyPolicy /></PublicPageFrame>} />
          <Route path={paths.mood} element={<PracticeFrame plate="02" title="Mood tracker"><MoodTracker /></PracticeFrame>} />
          <Route path={paths.journal} element={<PracticeFrame plate="03" title="Journal"><JournalInterface /></PracticeFrame>} />
          <Route path="/wellnessinsights" element={<WellnessInsights />} />
          <Route path={paths.mindfulness} element={<PracticeFrame plate="04" title="Mindfulness"><Mindfulness /></PracticeFrame>} />
          <Route path="/terms" element={<PublicPageFrame><Terms /></PublicPageFrame>} />
          <Route path="/crisis-resources" element={<PublicPageFrame><CrisisResources /></PublicPageFrame>} />
          <Route path={paths.chat} element={<PracticeFrame plate="01" title="Companion"><ChatInterface /></PracticeFrame>} />
          <Route path="/" element={<Index />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  </TooltipProvider>
);

export default App;
