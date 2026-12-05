import type { ReactNode } from "react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

const PublicPageFrame = ({ children }: { children: ReactNode }) => (
  <div className="public-page min-h-screen guide-canvas">
    <Navigation />
    <main className="min-h-[65vh]">{children}</main>
    <Footer />
  </div>
);

export default PublicPageFrame;
