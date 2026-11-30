import Footer from "./components/Footer";
import Hero from "./components/Hero";
import HowItWorks from "./components/HowItWorks";
import Jobs from "./components/Jobs";
import Navbar from "./components/Navbar";
import WhyUs from "./components/WhyUs";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main>
        <Hero />
        <WhyUs />
        <Jobs />
        <HowItWorks />
      </main>
      <Footer />
    </div>
  );
}
