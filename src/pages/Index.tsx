import { Link } from "react-router-dom";
import Navbar from "@/components/portfolio/Navbar";
import Hero from "@/components/portfolio/Hero";
import Projects from "@/components/portfolio/Projects";
import About from "@/components/portfolio/About";
import Skills from "@/components/portfolio/Skills";
import Experience from "@/components/portfolio/Experience";
import Education from "@/components/portfolio/Education";
import Contact from "@/components/portfolio/Contact";
import Footer from "@/components/portfolio/Footer";
import { usePortfolio } from "@/context/PortfolioContext";

const Index = () => {
  const { visibility } = usePortfolio();

  const hasVisibleSection =
    visibility.hero ||
    visibility.projects ||
    visibility.about ||
    visibility.skills ||
    visibility.experience ||
    visibility.education ||
    visibility.contact;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>
        {visibility.hero && <Hero />}
        {visibility.projects && <Projects />}
        {visibility.about && <About />}
        {visibility.skills && <Skills />}
        {visibility.experience && <Experience />}
        {visibility.education && <Education />}
        {visibility.contact && <Contact />}
        {!hasVisibleSection && (
          <section className="min-h-[75vh] flex items-center justify-center px-6 pt-24">
            <div className="max-w-md text-center space-y-4">
              <p className="editorial-kicker">Portfolio Configuration</p>
              <h1 className="text-4xl font-semibold tracking-[-0.03em]">All sections hidden.</h1>
              <p className="text-sm text-muted-foreground">
                Enable sections from the admin panel to publish content here.
              </p>
              <Link
                to="/admin"
                className="inline-flex items-center px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:opacity-85 transition-opacity"
              >
                Open Admin Panel
              </Link>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Index;
